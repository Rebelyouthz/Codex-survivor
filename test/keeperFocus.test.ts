import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Actors } from '../src/actors.ts'
import { SPECIES } from '../src/bestiary.ts'
import { campaignFrom } from '../src/campaign.ts'
import { CombatSim } from '../src/combat.ts'
import type { Creatures } from '../src/creatures.ts'
import { PHAROS } from '../src/farStations.ts'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { CORE_JOINTS, MotionLibrary, Skeleton } from '../src/motion.ts'

const packed = (name: string) => new Uint8Array(readFileSync('public/media/meshy/' + name + '.bin')).buffer

test('the finisher at rifle range keeps only its Keeper and its own remains on the close mesh', async t => {
  await MeshoptDecoder.ready
  const actors = new Actors(new T.Scene())
  t.after(() => actors.dispose())
  actors['scout'] = () => {}
  const view = actors.creatures
  view.prepare = breed => assert.fail('Unexpected model request: ' + breed)
  view.detail = 7
  const pages = Array.from({ length: 4 }, () => ({ signals: 3, kills: 200, level: 8, time: 600, trips: 1 }))
  const campaign = campaignFrom({ voyage: 'soundings', log: { pages } }, 4)
  const sim = new CombatSim({
    stage: 4, campaign, station: PHAROS, seed: 401, profileLevel: 9, expedition: true, route: true, wardenFinales: true,
  })
  for (const goal of sim.objectives) goal.complete = true
  const e = sim['beginDuel']('boss', 11)!
  sim.bossSpawned = true
  Object.assign(e, { x: -11, y: 0, health: e.maxHealth * .05 })
  const breed = e.guise!
  const species = SPECIES[breed]
  const body = readFileSync('public/media/' + breed + '.small.glb')
  const { joints, parents, tail, fragments } = JSON.parse(body.subarray(20, 20 + body.readUInt32LE(12)).toString()).scenes[0].extras
  const motion = new MeshyMotionBank(breed, new MotionLibrary(packed('reactions')), packed(breed))
  const bind = motion.joints.concat(joints.slice(CORE_JOINTS))
  // Observe the actual submission order: close, distant, close open, distant open.
  const batches = Array.from({ length: 4 }, () => ({ count: 0, push() { this.count++ }, flush() {} }))
  const rig = {
    breed, species, motion, skeleton: new Skeleton(bind, parents, bind), count: joints.length, tail,
    armed: !!species.armed, segments: fragments, tips: [new T.Vector3(), new T.Vector3()],
    skin: new Float32Array(9), influence: new Float32Array(8), batches, dispose() {},
  } as unknown as Parameters<Creatures['advance']>[1]
  view['rigs'].set(breed, rig)
  const counts = () => batches.map(b => b.count)
  view.begin(0, 0, 0)
  view.live(e, 0, 1 / 60)
  assert.deepEqual(counts(), [0, 1, 0, 0])
  sim['hit'](e, 1e6, 'rifle', 'physical', 1, 0, 'core', 'rifle')
  const f = sim.finale!
  // Field time will stand still for several camera seconds. A bolt that
  // would normally last one tick must not become a permanent cage of light.
  Object.assign(e, { statusTime:2.2, statusElement:'electric', statusPower:'lightning' })
  sim['spawnPickup'](-10.8, .2, 'coin', 17)
  sim['spawnPickup'](-10.9, .1, 'xp', 12)
  const loot = sim.pickups.filter(p => p.active)
  const pouch = loot.map(p => ({ ...p }))
  assert.equal(loot.length, 2)
  const fieldTime = sim.tick
  let drops = 0, arcs = 0
  actors['arcs'] = () => { arcs++ }
  const drop = actors['spoils'].drop.bind(actors['spoils'])
  actors['spoils'].drop = (item, t) => { drops++; return drop(item,t) }
  const step = () => sim.step({ moveX: 0, moveY: 0, aimX: -1, aimY: 0, attack: false, finishTap: f.waiting })
  actors.sync(sim, 0)
  assert.deepEqual(counts(), [1, 0, 0, 0])
  assert.equal(drops,0)
  assert.equal(arcs,0)
  assert.ok(actors['runes'].meshes.every(m => !m.count))
  assert.ok(!actors['rites'].root.visible && !actors['steel'].root.visible)
  step()
  assert.equal(f.phase, 1)
  for (let frame = 0; frame < Math.floor(f.approach / 2); frame++) step()
  actors.sync(sim, 0)
  assert.deepEqual(counts(), [1, 0, 0, 0])
  while (f.phase < 2 && f.clock < 240) step()
  assert.equal(f.phase, 2)
  actors.sync(sim, 1 / 60)
  assert.deepEqual(counts(), [1, 0, 0, 0])
  assert.equal(arcs,0)
  assert.equal(drops,0)
  assert.equal(view['movers'][e.id].shock,0)
  assert.equal(e.statusTime,2.2)
  assert.equal(sim.tick,fieldTime)
  assert.deepEqual(loot,pouch)
  assert.equal(view['heroX'], 0)
  assert.equal(view['heroZ'], 0)
  while (f.sinceHit < 0 && f.clock < 440) step()
  assert.equal(f.sinceHit, 0)
  actors.sync(sim, 0)
  assert.deepEqual(counts(), [0, 0, 1, 0])
  assert.equal(drops,0)
  const part = view['parts'][0]
  view['sever'](part, 2, .5, part.plan!)
  view.begin(0, 0, 0, e)
  view.live({ ...e, id: e.id + 1 }, 0, 0)
  view.finish(0)
  assert.deepEqual(counts(), [0, 1, 2, 0])
  // A different creature of the same species or a reused pool slot must never inherit the close-up.
  for (const focus of [
    undefined,
    { ...e, id: e.id + 1 },
    { ...e, generation: e.generation + 1 },
    { ...e, kind: 'grunt' as const },
  ]) {
    view.begin(0, 0, 0, focus)
    view.finish(0)
    assert.deepEqual(counts(), [0, 0, 0, 2])
  }
  // The next normal frame can draw the same two intact pickups.
  sim.finale = undefined
  actors.sync(sim,0)
  assert.ok(drops > 0)
  assert.ok(actors['runes'].meshes.some(m => m.count > 0))
  assert.ok(actors['rites'].root.visible && actors['steel'].root.visible)
  assert.deepEqual(loot,pouch)
})
