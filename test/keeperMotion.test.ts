import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Scene, Vector3 } from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { eyries } from '../src/aerie.ts'
import { afterWarden } from '../src/afterWardens.ts'
import { SPECIES, type Breed } from '../src/bestiary.ts'
import { Actors } from '../src/actors.ts'
import { campaignFrom } from '../src/campaign.ts'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { HEADER } from '../src/creatureShader.ts'
import { Creatures } from '../src/creatures.ts'
import { PHAROS, ARECIBO } from '../src/farStations.ts'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { CORE_JOINTS, MAX_JOINTS, MotionLibrary, Skeleton } from '../src/motion.ts'
import { WardenFinale } from '../src/wardenFinale.ts'
import { Warden } from '../src/wardens.ts'

const packed = (name: string) => new Uint8Array(readFileSync(`public/media/meshy/${name}.bin`)).buffer

// Use the shipping rig and strikes. Only GPU submission is stubbed.
function mount(view: Creatures, breed: Breed, library: MotionLibrary) {
  const body = readFileSync(`public/media/${breed}.small.glb`)
  const { joints, parents, tail, fragments } = JSON.parse(body.subarray(20, 20 + body.readUInt32LE(12)).toString()).scenes[0].extras
  const motion = new MeshyMotionBank(breed, library, packed(breed))
  const bind = motion.joints.concat(joints.slice(CORE_JOINTS)), skeleton = new Skeleton(bind, parents, bind)
  const species = SPECIES[breed]
  const rig = {
    breed, species, motion, skeleton, count: bind.length, tail, armed: !!species.armed,
    segments: fragments, tips: [new Vector3(), new Vector3()], skin: new Float32Array(9), influence: new Float32Array(8),
    batches: Array.from({ length: 4 }, () => ({ count: 0, push() {}, flush() {} })), dispose() {},
  } as unknown as Parameters<Creatures['advance']>[1]
  view['rigs'].set(breed, rig)
  return skeleton
}

// Recover the actual displayed joints from the shader palette, in body heights.
function landmarks(m: Creatures['movers'][number], rig: Skeleton) {
  const p = new Float32Array(CORE_JOINTS * 3), d = m.palette, r = rig.rest
  for (let i=0; i<p.length; i++) {
    const o = 4*(HEADER+i), j = i - i%3
    p[i] = (d[o]*r[j] + d[o+1]*r[j+1] + d[o+2]*r[j+2] + d[o+3]) / m.size
  }
  return p
}
function travel(a: Float32Array, b: Float32Array, first = 0, last = CORE_JOINTS-1) {
  let max = 0
  for (let i=first*3; i<=last*3; i+=3)
    max = Math.max(max, Math.hypot(a[i]-b[i], a[i+1]-b[i+1], a[i+2]-b[i+2]))
  return max
}

test('a cancelled wind-up carries into both prompts, a planted pivot and an uninterrupted fall on each expedition', async t => {
  await MeshoptDecoder.ready
  const view = new Creatures(), library = new MotionLibrary(packed('reactions'))
  t.after(() => view.dispose())
  const guards: Float32Array[] = []
  for (const index of [0,1,2,3,4,5,6,7,PHAROS,ARECIBO,...eyries]) {
    view.clear()
    const k = afterWarden(index)!, rig = mount(view, k.body, library)
    const volley = k.phrases[0].forward[0]
    const e = {
      id: 0, generation: 1, kind: 'boss', x: 0, y: 0, z: 0, knockX: 0, knockY: 0, radius: .9,
      attackTimer: 1, guise: k.body, bulk: k.height / SPECIES[k.body].height, statusTime: 0, health: 5, maxHealth: 100,
      volley, telegraph: .53 * volley.windup, warden: new Warden(k.stage,index),
    } as Enemy
    const m = view['movers'][0]
    view.begin(1/60,11,0)
    view.live(e, Math.PI/2, 1/60)
    let last = landmarks(m,rig)
    const f = new WardenFinale(k.stage, e, { x: 11, y: 0 }, {
      weapon: 'rifle', element: 'physical', dx: -1, dy: 0, zone: 'core', lethal: false,
    }, false, index)
    e.volley = undefined
    e.telegraph = 0
    view.effects = {
      slash() { assert.fail(k.body + ' released an interrupted attack') },
      spray() {}, stain() {}, drag() {}, smoke() {}, spark() {}, thud() {},
    }
    let plant: Float32Array | undefined, waiting: Float32Array | undefined
    const foot = k.swing > 0 ? 22 : 18
    while (!f.struck && f.clock < 720) {
      view.begin(1/60,11,0,e)
      view.live(e, f.pose().orbit, .24/60, true, f)
      const p = landmarks(m,rig)
      assert.ok(travel(last,p) < (f.clock ? .09 : .00001), `${k.body} snapped at ${f.clock}`)
      if (f.clock >= 33) {
        plant ??= p
        assert.ok(travel(plant,p,foot,foot+1) < .003, k.body + ' slid its supporting foot')
      }
      if (f.waiting && f.age === 40) waiting = p
      if (f.waiting && f.age === 114) {
        assert.ok(travel(waiting!,p,7,15) > .01, k.body + ' froze between taps')
        if (f.phase === 2) {
          for (const other of guards) assert.ok(travel(other,p,7,15) > .09, k.body + ' repeated a guard')
          guards.push(p)
        }
      }
      last = p
      // Intentionally miss both cues once. Resetting the input clock must not rewind the pose.
      f.tick(false, f.waiting && f.retrying && f.age === 6)
    }
    assert.equal(f.misses,2)
    assert.equal(f.sinceHit,0)
    view.effects = undefined
    view.fell({
      type: 'kill', x: 0, y: 0, z: 0, dx: -1, dy: 0, power: 100, ...k.finisher, source: k.source,
      targetId: e.id, targetGeneration: e.generation, guise: k.body, enemyKind: 'boss',
    }, 11, f)
    const part = view['parts'].find(p => p.active)!, first = new Float32Array(MAX_JOINTS*3)
    rig.solve(part.pose, new Float32Array(MAX_JOINTS*4), first)
    assert.ok(Math.abs(part.yaw) < .00001 && travel(last,first) < .014, k.body + ' snapped back at impact')
  }
  assert.equal(guards.length,13)
})

test('a level pulse cancelling an attack preserves the full prompt beyond the card choice', async t => {
  await MeshoptDecoder.ready
  const pages = Array.from({ length: 4 }, () => ({ signals: 3, kills: 200, level: 8, time: 600, trips: 1 }))
  const campaign = campaignFrom({ voyage: 'soundings', log: { pages } }, 4)
  const sim = new CombatSim({ seed: 401, stage: 4, profileLevel: 9, campaign, station: PHAROS,
    expedition: true, route: true, wardenFinales: true })
  for (const goal of sim.objectives) goal.complete = true
  const e = sim['beginDuel']('boss', 3)!
  sim.bossSpawned = true
  const cast = sim.keeper!.phrases[2].forward[0]
  Object.assign(e, { x: -3, y: 0, health: e.maxHealth * .05 + .1, volley: cast, telegraph: .67 * cast.windup })
  const actors = new Actors(new Scene()), view = actors.creatures
  t.after(() => actors.dispose())
  actors['scout'] = () => {}
  const rig = mount(view, e.guise!, new MotionLibrary(packed('reactions')))
  const points = () => landmarks(view['movers'][e.id],rig)
  view.effects!.slash = () => assert.fail('The pulse played an interrupted attack')
  const idle = { moveX: 0, moveY: 0, aimX: -1, aimY: 0, attack: false }
  sim.status = 'surge'
  sim.xp = sim.xpRequired
  const step = () => { sim.step(idle); actors.sync(sim,1/60) }
  for (let n=0; n<12; n++) step()
  const before = points()
  for (let n=12; n<54; n++) step()
  assert.equal(sim.status,'cards')
  const shown = () => sim.finale
  const held = sim.queuedKeeper
  assert.ok(held && held.foe === e)
  assert.equal(shown(),undefined)
  assert.equal(sim.chooseCard('not-in-hand'),false)
  assert.equal(sim.queuedKeeper,held)
  assert.equal(held.clock,0)
  assert.ok(travel(before,points()) < .00001)
  assert.ok(sim.chooseCard(sim.cardChoices[0].id))
  actors.sync(sim,1/60)
  assert.ok(travel(before,points()) < .00001)
  assert.equal(sim.queuedKeeper,undefined)
  assert.equal(shown(),held)
  assert.equal(held.remaining,1)
  sim.step({ ...idle, finish: true })
  assert.equal(held.phase,0)
  sim.step(idle)
  sim.step({ ...idle, finish: true })
  assert.equal(held.phase,1)
})
