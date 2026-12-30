import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { afterWarden, afterWardens } from '../src/afterWardens.ts'
import { SPECIES } from '../src/bestiary.ts'
import { campaignFrom } from '../src/campaign.ts'
import { CombatSim } from '../src/combat.ts'
import { planDemise } from '../src/demise.ts'
import { ARECIBO, PHAROS, stations, type Station } from '../src/farStations.ts'
import { LivRig } from '../src/livRig.ts'
import { selectMeshyAction } from '../src/meshyAction.ts'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { MotionLibrary } from '../src/motion.ts'
import { KNOT_TIP, curve } from '../src/redKnot.ts'
import { wardenMotion } from '../src/ringHero.ts'
import { isVoyage } from '../src/voyage.ts'
import { WardenFinale } from '../src/wardenFinale.ts'
import { WardenView } from '../src/wardenView.ts'

const idle = { moveX: 0, moveY: 0, aimX: -1, aimY: 0, attack: false }
function fight(station: Station, hp: number, distance = 6) {
  const pages = Array.from({ length: station === PHAROS ? 4 : 8 },
    () => ({ signals: 3, kills: 200, level: 8, time: 600, trips: 1 }))
  const campaign = campaignFrom({ voyage: station === PHAROS ? 'soundings' : 'eclipse', log: { pages } }, 4)
  const sim = new CombatSim({ seed: 401, stage: 4, profileLevel: 9, campaign, station,
    expedition: true, route: true, wardenFinales: true })
  const keeper = afterWarden(station, 4)!
  assert.equal(sim.afterIndex, station)
  assert.equal(sim.eclipse, station === ARECIBO)
  assert.equal(sim.wardenName, keeper.name)
  for (const goal of sim.objectives) goal.complete = true
  const e = sim['beginDuel']('boss', distance)!
  sim.bossSpawned = true
  assert.ok(e.warden)
  assert.equal(e.guise, keeper.body)
  assert.ok(e.bulk)
  assert.equal(e.bulk * SPECIES[keeper.body].height, keeper.height)
  Object.assign(e, { attackTimer: 0, x: -distance, y: 0, health: e.maxHealth * hp })
  return { sim, e, keeper, warden: e.warden }
}

test('the fifth charts share no crew index, body or rite with the eight rescues', async () => {
  assert.equal(afterWardens.length, 8)
  for (const invalid of [-1, 8, 15, 16.5, 18, Infinity]) assert.equal(afterWarden(invalid), undefined)
  const all = [...afterWardens, ...stations.map(id => afterWarden(id)!)]
  for (const key of ['body', 'source', 'first', 'last'] as const) assert.equal(new Set(all.map(k => k[key])).size, 10)
  await MeshoptDecoder.ready
  const packed = (name: string) => new Uint8Array(readFileSync(new URL('../public/media/meshy/' + name + '.bin', import.meta.url))).buffer
  const library = new MotionLibrary(packed('reactions'))
  for (const id of stations) {
    assert.equal(isVoyage(id), false)
    for (const stage of [1, 2, 3]) assert.equal(afterWarden(id, stage), undefined)
    const { body, phrases } = afterWarden(id, 4)!
    assert.ok(SPECIES[body].armed)
    const bank = new MeshyMotionBank(body, library, packed(body))
    const clips = new Set<string>()
    for (const phase of phrases) for (const cast of [...phase.forward, ...(phase.reply?.forward ?? [])]) {
      const track = selectMeshyAction(bank.takes, { body, action: 'attack', move: cast.motion, strike: { clip: cast.motion } })
      assert.ok(track?.tags?.length && cast.windup >= .59 && cast.offsets.length <= 9)
      clips.add(track.clip)
    }
    assert.ok(clips.has('signature') && clips.size >= 3)
  }
  assert.deepEqual(afterWarden(ARECIBO)!.phrases[2].forward.map(c => c.offsets.length), [1, 9, 7, 4])
})

test('each of the six phases punishes standing still but leaves a walkable lane and a clean reply', () => {
  for (const id of stations) for (const [phase, hp] of [1, .49, .21].entries()) {
    // At 6 m, react after 200 ms. Walk into the space between the marked rays.
    // No dash, invulnerability, block, attack or alteration of Liv's coordinates.
    const bearing = id === PHAROS ? [-.55, .37, .475][phase] : [.55, .49, 1.08][phase]
    for (const move of [false, true]) {
      const { sim, e, keeper, warden } = fight(id, hp)
      const health = sim.player.health
      let frames = 0, volleys = 0, rays = 0
      for (let frame = 0; frame < 440; frame++) {
        const dx = 6 * Math.cos(bearing) - 6 - sim.player.x, dy = 6 * Math.sin(bearing) - sim.player.y
        const norm = Math.max(.56, Math.hypot(dx, dy))
        const cast = e.volley
        const axis = Math.atan2(e.chargeY!, e.chargeX!)
        if (cast?.aim !== undefined) assert.equal(warden.shoulder, Math.PI / 2 - axis - cast.aim)
        sim.step(move && frame >= 12 ? { ...idle, moveX: dx / norm, moveY: dy / norm } : idle)
        if (cast && !e.volley) {
          const wave = sim.projectiles.filter(b => b.active && b.bossVolley && b.bornTick === sim.tick)
          assert.equal(wave.length, cast.offsets.length)
          const speed = cast.inward ? -cast.speed : cast.speed
          for (const angle of cast.offsets) {
            assert.ok(wave.some(b => b.element === cast.element && b.emitter === keeper.body &&
              Math.hypot(b.vx - speed * Math.cos(axis + angle), b.vy - speed * Math.sin(axis + angle)) < 1e-6))
          }
          volleys++
          rays += wave.length
        }
        if (warden.opportunity(e)) {
          assert.equal(volleys, keeper.phrases[phase].forward.length)
          frames++
        }
        if (frames && e.volley) break
      }
      assert.equal(sim.player.health === health, move, keeper.name + ' · phase ' + phase)
      assert.ok(frames >= 24 && rays > 0)
    }
  }
})

test('both stations require two new actions at five percent, fit the live blade and count one kill', t => {
  const rig = new LivRig()
  t.after(() => rig.dispose())
  const view = new WardenView(new T.Scene())
  const boots = ['leftFoot', 'rightFoot'].map(name => rig.root.getObjectByName(name)!)
  const muzzle = new T.Vector3()
  for (const id of stations) {
    const { sim, e, keeper } = fight(id, .05, 11)
    sim['hit'](e, 1e6, 'katana', 'physical', 1, 0, 'core', 'katana')
    const f = sim.finale as WardenFinale
    assert.ok(f && f.afterIndex === id)
    for (let t = 0; t < 10; t++) sim.step({ ...idle, finish: true })
    assert.equal(Number(f.phase), 0)
    const camera = new T.PerspectiveCamera(54, 390 / 844, .1, 200)
    let kills = 0, height = 0
    const prompts: string[] = []
    let last: T.Vector3 | undefined
    let prints: T.Vector3[] = []
    while (sim.finale && f.clock < 460) {
      const p = f.pose()
      height = Math.max(height, p.height)
      rig.root.position.set(p.x, p.height, p.y)
      rig.root.rotation.set(0, p.yaw, 0)
      wardenMotion(f, p, rig, f.clock / 60)
      if (id === ARECIBO && f.phase === 2 && f.age === 3) {
        camera.aspect = 844 / 390
        camera.updateProjectionMatrix()
      }
      view.sync(sim, camera, false, false, muzzle)
      camera.updateMatrixWorld()
      const tip = rig.right.localToWorld(new T.Vector3(curve(1) + .022, 0, KNOT_TIP))
      if (last) assert.ok(last.distanceTo(tip) < .36)
      last = tip
      prints = boots.map((foot, i) => {
        const boot = foot.getWorldPosition(new T.Vector3()), old = prints[i]
        if (old && old.y <= .099001 && boot.y <= .099001) assert.ok(old.distanceTo(boot) < .005)
        return boot
      })
      const { x, y } = tip.clone().project(camera)
      assert.ok(Math.max(Math.abs(x), Math.abs(y)) < .76)
      if (f.waiting) assert.equal(p.height, 0)
      if (f.sinceHit === 0) {
        const hit = f.contact
        assert.ok(tip.distanceTo(new T.Vector3(hit.x, hit.z, hit.y)) < .001)
        assert.equal(view['batches'].length, 2)
        assert.equal(view['parts'].length, id === PHAROS ? 6 : 3)
      }
      const finish = f.waiting && f.age === 18
      if (finish) prompts.push(f.title)
      sim.step({ ...idle, finish })
      for (const event of sim.events) if (event.type === 'kill') {
        kills++
        assert.equal(f.sinceHit, 0)
        assert.equal(event.source, keeper.source)
        assert.equal(event.element, keeper.finisher.element)
        assert.equal(planDemise(event, SPECIES[keeper.body], 774, 1).name,
          id === PHAROS ? 'the brass seam' : 'the vanishing tone')
      }
    }
    assert.deepEqual(prompts, [keeper.first, keeper.last])
    assert.equal(camera.aspect, id === ARECIBO ? 844 / 390 : 390 / 844)
    assert.equal(height > 1, id === ARECIBO)
    assert.equal(kills, 1)
    assert.equal(sim.kills, 1)
    assert.equal(sim.onBoard, false)
    assert.equal(sim.status, 'victory')
  }
})
