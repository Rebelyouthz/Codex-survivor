import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Actors } from '../src/actors.ts'
import { DANAKIL, SOCOTRA, TIANMEN, eyries, type AerieIndex } from '../src/aerie.ts'
import { afterWarden, afterWardens } from '../src/afterWardens.ts'
import { SPECIES } from '../src/bestiary.ts'
import { campaignFrom } from '../src/campaign.ts'
import { CombatSim } from '../src/combat.ts'
import { planDemise } from '../src/demise.ts'
import { stations } from '../src/farStations.ts'
import { selectMeshyAction } from '../src/meshyAction.ts'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { MotionLibrary } from '../src/motion.ts'
import { KNOT_TIP, curve } from '../src/redKnot.ts'
import { wardenRite } from '../src/wardenFinale.ts'
import { WardenView } from '../src/wardenView.ts'

const idle = { moveX: 0, moveY: 0, aimX: -1, aimY: 0, attack: false }
function fight(id: AerieIndex, hp: number, distance = 6) {
  const aerie = Array.from({ length: id - SOCOTRA }, () => ({ time: 310, trips: 1, level: 12, kills: 100, signals: 3 }))
  const campaign = campaignFrom({ voyage: 'aerie', log: { pages: [], aerie } }, 4)
  const keeper = afterWarden(id)!
  const sim = new CombatSim({ seed: 401, stage: keeper.stage, profileLevel: 9, campaign,
    expedition: true, route: true, wardenFinales: true })
  assert.equal(sim.afterIndex, id)
  assert.equal(sim.wardenName, keeper.name)
  for (const goal of sim.objectives) goal.complete = true
  const e = sim['beginDuel']('boss', distance)!
  sim.bossSpawned = true
  assert.ok(e.warden)
  assert.equal(e.guise, keeper.body)
  assert.ok(e.bulk && Math.abs(e.bulk * SPECIES[keeper.body].height - keeper.height) < 1e-6)
  Object.assign(e, { attackTimer: 0, x: -distance, y: 0, health: e.maxHealth * hp })
  return { sim, e, keeper, warden: e.warden }
}

test('the three keepers have their own route, Meshy attacks, rites and finishing blows', async () => {
  const all = [...afterWardens, ...[...stations, ...eyries].map(id => afterWarden(id)!)]
  for (const key of ['body', 'source', 'name', 'first', 'last'] as const)
    assert.equal(new Set(all.map(k => k[key])).size, 13)
  for (const id of [-18, 8, 15, 17.5, 18.5, 19.5, 20.5, 21, 100, NaN, Infinity])
    assert.equal(afterWarden(id), undefined)

  await MeshoptDecoder.ready
  const packed = (name: string) => new Uint8Array(readFileSync('public/media/meshy/' + name + '.bin')).buffer
  const library = new MotionLibrary(packed('reactions'))
  for (const [i, id] of eyries.entries()) {
    const k = afterWarden(id)!
    assert.equal(k.stage, i + 1)
    for (const stage of [0, 1, 2, 3, 4, 5]) {
      assert.equal(afterWarden(id, stage), stage === k.stage ? k : undefined)
      assert.equal(wardenRite(stage, id), stage === k.stage ? k : wardenRite(stage))
    }
    const bank = new MeshyMotionBank(k.body, library, packed(k.body))
    const clips = new Set<string>()
    for (const p of k.phrases) {
      assert.equal(p.forward.length, p.reply?.forward.length)
      for (const variant of [p, p.reply!]) {
        let last: string | undefined
        for (const [j, cast] of variant.forward.entries()) {
          const track = selectMeshyAction(bank.takes, {
            body: k.body, action: 'attack', move: cast.motion, strike: { clip: cast.motion },
          })
          assert.ok(track?.tags?.length && cast.windup >= .7 && cast.offsets.length <= 12)
          assert.deepEqual(variant.reverse[j].offsets, cast.offsets.map(n => -n))
          assert.equal(variant.reverse[j].flank, cast.flank ? -cast.flank : undefined)
          assert.notEqual(track.clip, last, cast.cue)
          last = track.clip
          clips.add(track.clip)
        }
      }
    }
    assert.ok(clips.has('signature') && clips.size >= 3)
  }
})

// Radians from the first marked axis, on a six-metre radius. Each phase
// has two variants. Try a real 200 ms reaction time without dash or block.
const lanes = {
  [SOCOTRA]: [[-.65, .4], [.6, -.7], [.93, -.6]],
  [DANAKIL]: [[.55, .4], [.4, .9], [-.8, .7]],
  [TIANMEN]: [[.37, -.4], [.5, -.43], [-.4, -.5]],
}

test('all eighteen phrases punish standing still and have a walkable response followed by a counter', () => {
  for (const id of eyries) for (const [phase, hp] of [1, .49, .21].entries())
    for (const [repeat, bearing] of lanes[id][phase].entries()) for (const move of [false, true]) {
      const { sim, e, keeper, warden } = fight(id, hp)
      const health = sim.player.health
      const length = keeper.phrases[phase].forward.length
      e.secondPhase = phase > 0
      warden.lastStand = phase === 2
      e.volleyIndex = repeat * length
      let attacks = 0, open = 0
      const tag = [keeper.name, phase, repeat, move].join(' · ')
      for (let frame = 0; frame < 440; frame++) {
        const dx = 6 * Math.cos(bearing) - 6 - sim.player.x, dy = 6 * Math.sin(bearing) - sim.player.y
        const norm = Math.max(.56, Math.hypot(dx, dy))
        const cast = e.volley, axis = Math.atan2(e.chargeY!, e.chargeX!)
        sim.step(move && frame >= 12 ? { ...idle, moveX: dx / norm, moveY: dy / norm } : idle)
        if (cast && !e.volley) {
          attacks++
          const wave = sim.projectiles.filter(b => b.active && b.bossVolley && b.bornTick === sim.tick)
          assert.equal(wave.length, cast.offsets.length, tag)
          const speed = cast.inward ? -cast.speed : cast.speed
          for (const angle of cast.offsets) assert.ok(wave.some(b =>
            b.element === cast.element && b.emitter === keeper.body && Math.hypot(
              b.vx - speed * Math.cos(axis + angle), b.vy - speed * Math.sin(axis + angle)) < 1e-6), tag)
        }
        if (warden.opportunity(e)) {
          assert.equal(attacks, length)
          open++
        }
        if (open && e.volley) break
      }
      assert.equal(sim.player.health === health, move, tag)
      assert.ok(open >= 30 && attacks === length, tag)
    }
})

test('each opening threatens both sword and rifle distances while leaving time to counter', () => {
  for (const id of eyries) for (const distance of [1.71, 12.85]) {
    const { sim, e, keeper, warden } = fight(id, 1, distance)
    let attacks = 0, open = 0
    const health = sim.player.health
    for (let frame = 0; frame < 440; frame++) {
      const cast = e.volley
      sim.step(idle)
      if (cast && !e.volley) attacks++
      if (warden.opportunity(e)) open++
      if (e.volley && attacks === keeper.phrases[0].forward.length) break
    }
    assert.ok(sim.player.health < health && open >= 24, keeper.name + ' · ' + distance)
  }
})

test('rotate during the prompt, face the captor, strike the mark and resolve one kill from two taps', t => {
  const actors = new Actors(new T.Scene())
  t.after(() => actors.dispose())
  const view = new WardenView(new T.Scene())
  const rig = actors['hero'].rig
  const feet = ['leftFoot', 'rightFoot'].map(name => rig.root.getObjectByName(name)!)
  for (const [i, id] of eyries.entries()) {
    const { sim, e, keeper } = fight(id, .05, 11)
    sim['hit'](e, 1e6, 'katana', 'physical', 1, 0, 'core', 'katana')
    const f = sim.finale!
    assert.ok(f && f.afterIndex === id)
    for (let tick = 0; tick < 10; tick++) sim.step({ ...idle, finish: true })
    assert.equal(Number(f.phase), 0)
    const camera = new T.PerspectiveCamera(54, 390 / 844, .1, 200)
    const contact = new T.Vector3(f.contact.x, f.contact.z, f.contact.y)
    let old: T.Vector3 | undefined, kills = 0
    let boots: T.Vector3[] = []
    const prompts: string[] = []
    while (sim.finale && f.clock < 460) {
      const p = f.pose()
      if (f.phase === 2 && f.age === 3) camera.aspect = 844 / 390
      if (f.phase === 2 && f.age === 10) camera.aspect = 390 / 844
      camera.updateProjectionMatrix()
      actors['wardenPose'](f, 1 / 60)
      view.sync(sim, camera, false, false, actors.shotOrigin)
      camera.updateMatrixWorld()
      const aim = contact.clone().sub(rig.root.position)
      aim.y = 0
      assert.ok(rig.root.getWorldDirection(new T.Vector3()).dot(aim.normalize()) > .9999)
      const tip = p.finish ? actors.shotOrigin.clone() :
        rig.right.localToWorld(new T.Vector3(curve(1) + .022, 0, KNOT_TIP))
      if (old) assert.ok(old.distanceTo(tip) < .36, keeper.name + ' ' + f.clock + ' · jumped ' + old.distanceTo(tip))
      old = tip
      boots = feet.map((foot, j) => {
        const boot = foot.getWorldPosition(new T.Vector3()), last = boots[j]
        if (last && last.y <= .099001 && boot.y <= .099001)
          assert.ok(last.distanceTo(boot) < .005, keeper.name + ' ' + f.clock + ' · boot slid')
        return boot
      })
      for (const sample of [tip, contact, rig.root.position]) {
        const { x, y, z } = sample.clone().project(camera)
        assert.ok(Math.max(Math.abs(x), Math.abs(y)) < .76 && Math.abs(z) < 1)
      }
      if (f.waiting) assert.equal(p.height, 0)
      if (f.sinceHit === 0) {
        assert.equal(view['batches'].length, 2)
        assert.equal(view['parts'].length, [6, 5, 8][i])
        if (p.finish) {
          const prism = new T.Vector3(f.prism.x, f.prism.z, f.prism.y)
          const axis = rig.right.getWorldDirection(new T.Vector3()), ray = prism.clone().sub(tip)
          assert.ok(ray.dot(axis) > 0 && ray.cross(axis).length() < .005)
          assert.ok(view['parts'][2].getWorldPosition(new T.Vector3()).distanceTo(prism) < 1e-6)
          assert.ok(view['refraction'].localToWorld(new T.Vector3(0, 0, .5)).distanceTo(contact) < 1e-6)
        } else assert.ok(tip.distanceTo(contact) < .001)
      }
      const finishTap = f.waiting && f.age === 18
      if (finishTap) prompts.push(f.title)
      sim.step({ ...idle, finishTap })
      for (const event of sim.events) if (event.type === 'kill') {
        kills++
        assert.equal(f.sinceHit, 0)
        assert.equal(event.source, keeper.source)
        assert.equal(event.element, keeper.finisher.element)
        assert.equal(planDemise(event, SPECIES[keeper.body], 774, 1).name,
          ['the first heartbeat', 'the boiling year', 'the open sky'][i])
      }
    }
    assert.deepEqual(prompts, [keeper.first, keeper.last])
    assert.equal(kills, 1)
    assert.equal(sim.kills, 1)
    assert.equal(sim.status, 'victory')
  }
})
