import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as T from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Actors } from '../src/actors.ts'
import { afterWarden, afterWardens } from '../src/afterWardens.ts'
import { SPECIES } from '../src/bestiary.ts'
import { campaignFrom } from '../src/campaign.ts'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { Creatures } from '../src/creatures.ts'
import { planDemise } from '../src/demise.ts'
import { MeshyMotionBank } from '../src/meshyBank.ts'
import { blend, MotionLibrary, Pose } from '../src/motion.ts'
import { KNOT_TIP, curve } from '../src/redKnot.ts'
import { rites, wardenRite, WardenFinale } from '../src/wardenFinale.ts'
import { convergenceRadius } from '../src/wardens.ts'
import { WardenView } from '../src/wardenView.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const packed = (name: string) =>
  new Uint8Array(readFileSync(new URL('../public/media/meshy/' + name + '.bin', import.meta.url))).buffer
const blow = { weapon: 'pistol', element: 'physical', dx: 0, dy: 1, zone: 'head', lethal: true } as const

function duel(index: number, life = 1, distance = 6) {
  const boss = afterWardens[index]
  const pages = Array.from({ length: index }, () => ({ signals: 3, kills: 200, level: 8, time: 600, trips: 1 }))
  const campaign = campaignFrom({ voyage: index < 4 ? 'soundings' : 'eclipse', log: { pages } }, 4)
  let loaded = false
  let requested = ''
  const sim = new CombatSim({
    campaign, profileLevel: 9, ringbreaker: true,
    creatureReady: breed => {
      requested = breed
      return loaded
    },
    stage: boss.stage, seed: 401, expedition: true, route: true, wardenFinales: true,
    autoPowers: { aura: 0, meteor: 0 }, maxHealth: 9999,
  })
  assert.equal(sim.afterIndex, index)
  assert.equal(sim.wardenName, boss.name)
  assert.equal(sim.guardian, undefined)
  for (const o of sim.objectives) o.complete = true
  assert.equal(sim['beginDuel']('boss', distance), undefined)
  assert.equal(requested, boss.body)
  assert.equal(sim.enemyCount, 0)
  loaded = true
  const e = sim['beginDuel']('boss', distance)!
  sim.bossSpawned = true
  assert.ok(e.warden)
  assert.equal(e.guise, boss.body)
  assert.equal(e.bulk, boss.height / SPECIES[boss.body].height)
  Object.assign(e, { attackTimer: 0, x: -distance, y: 0, health: e.maxHealth * life })
  return { sim, e, w: e.warden }
}

test('the eight crossings have distinct rigs, cues and deaths. Other encounters keep their original rites', () => {
  for (const stage of [1, 2, 3, 4]) {
    assert.equal(wardenRite(stage), rites[stage - 1])
    for (const invalid of [-1, 8, 1.5, Infinity, NaN, stage % 4])
      assert.equal(wardenRite(stage, invalid), rites[stage - 1])
  }
  assert.equal(afterWardens.length, 8)
  for (const key of ['name', 'intro', 'body', 'source', 'first', 'last'] as const)
    assert.equal(new Set(afterWardens.map(w => w[key])).size, 8, key)
  for (const [index, boss] of afterWardens.entries()) {
    assert.equal(boss.stage, index % 4 + 1)
    assert.equal(afterWarden(index), boss)
    assert.equal(wardenRite(boss.stage, index), boss)
    const normal = boss.phrases.flatMap(p => p.forward)
    assert.ok(normal.some(c => c.motion === SPECIES[boss.body].strikes[0].clip))
    for (const { forward, reverse } of boss.phrases) {
      for (const [i, cast] of forward.entries()) {
        assert.ok(cast.cue && cast.windup >= .59 && cast.offsets.length <= 12)
        assert.equal(cast.delay >= 1, i === forward.length - 1)
        if (cast.slam) assert.ok(boss.distant && !boss.distant.slam && i === 0)
        else assert.ok(cast.speed > 0 && cast.offsets.length)
        assert.deepEqual(reverse[i].offsets, cast.offsets.map(n => -n))
        assert.equal((cast.flank ?? 0) + (reverse[i].flank ?? 0), 0)
      }
    }
  }
})

test('all 24 phases fire on their exact markings, threaten a stationary target and offer one safe reply', () => {
  for (const [index, boss] of afterWardens.entries()) {
    for (const [phase, life] of [1, .49, .21].entries()) {
      const { sim, e, w } = duel(index, life)
      const health = sim.player.health
      sim.step(idle)
      const beats = boss.phrases[phase].forward.length
      let counters = 0
      for (let i = 0; i < beats; i++) {
        const plan = e.volley!
        assert.ok(plan, boss.name)
        assert.equal(w.hint(e), plan.cue)
        const x = e.chargeX!, y = e.chargeY!
        const px = e.x - y * (plan.flank ?? 0), py = e.y + x * (plan.flank ?? 0)
        const axis = Math.atan2(y, x)
        for (let n = 0; n < 100 && e.telegraph; n++) {
          assert.equal(w.opportunity(e), false)
          assert.deepEqual([e.chargeX, e.chargeY], [x, y])
          sim.step(idle)
        }
        assert.equal(e.volley, undefined)
        const wave = sim.projectiles.filter(s => s.active && s.bossVolley && s.bornTick === sim.tick)
        assert.equal(wave.length, plan.offsets.length)
        if (plan.slam) {
          assert.ok(Math.hypot(w.impactX - e.x, w.impactY - e.y) <= 2.201)
          assert.ok(sim.events.some(event => event.type === 'attack' && event.x === w.impactX && event.y === w.impactY))
        }
        for (const offset of plan.offsets) {
          const vx = Math.cos(axis + offset), vy = Math.sin(axis + offset)
          const velocity = plan.speed * (plan.inward ? -1 : 1)
          const b = wave.find(s => Math.hypot(s.vx - vx * velocity, s.vy - vy * velocity) < 1e-6)
          assert.ok(b && b.element === plan.element && b.emitter === boss.body)
          const start = plan.inward ? convergenceRadius : e.radius
          assert.ok(Math.abs((b.x - px) * vy - (b.y - py) * vx) < 1e-6)
          assert.ok(Math.abs((b.x - px) * vx + (b.y - py) * vy - start) < plan.speed / 60 + 1e-6)
        }
        for (let n = 0; n < 130 && !e.volley; n++) {
          if (w.opportunity(e)) {
            assert.equal(i, beats - 1)
            assert.ok(w.hint(e).startsWith('Strike now'))
            assert.ok(w.answer(e))
            assert.equal(w.answer(e), false)
            counters++
          }
          sim.step(idle)
        }
      }
      assert.equal(counters, 1, boss.name + ' · phase ' + phase)
      assert.ok(sim.player.health < health, boss.name + ' · phase ' + phase)
    }
  }
})

test('a late phase cannot retarget a cast. The four closing slams become ranged answers to kiting', () => {
  let ranged = 0
  for (const [index, boss] of afterWardens.entries()) {
    const { sim, e, w } = duel(index, 1, 9.5)
    sim.step(idle)
    const opening = e.volley!
    const locked = [e.x, e.y, e.chargeX, e.chargeY]
    e.health = e.maxHealth * .18
    e.knockX = 120
    sim.player.y = -4
    for (let n = 0; n < 80 && e.telegraph; n++) {
      assert.equal(e.volley, opening)
      assert.deepEqual([e.x, e.y, e.chargeX, e.chargeY], locked)
      sim.step(idle)
    }
    for (let n = 0; n < 130 && !e.volley; n++) sim.step(idle)
    assert.ok(e.secondPhase && w.lastStand)
    if (boss.distant) {
      assert.equal(e.volley, boss.distant)
      ranged++
    }
    assert.ok(e.volley && !e.volley.slam)
  }
  assert.equal(ranged, 4)
})

test('the shipped Meshy gestures release between short linked attacks without a one-frame wrist flip', async t => {
  await MeshoptDecoder.ready
  const shared = new MotionLibrary(packed('reactions'))
  const view = new Creatures()
  t.after(() => view.dispose())
  const mover = view['movers'][0]
  for (const [index, boss] of afterWardens.entries()) {
    const breed = boss.body
    const species = SPECIES[breed]
    const motion = new MeshyMotionBank(breed, shared, packed(breed))
    const rig = { breed, species, motion, armed: !!species.armed } as Parameters<Creatures['duel']>[1]
    const clips = new Set<string>()
    for (const [phase, life] of [1, .49, .21].entries()) {
      const { sim, e } = duel(index, life)
      mover.reset(e, breed)
      let last: Pose | undefined
      const phrase = boss.phrases[phase]
      const cycle = phrase.forward.length * (phrase.reply ? 2 : 1)
      for (let frame = 0; frame < 620; frame++) {
        sim.step(idle)
        view['duel'](mover, rig, e, 1 / 60)
        const take = mover.strikeTake!
        assert.ok(take)
        clips.add(take.clip)
        if (e.volley) assert.equal(mover.strikeClip, e.volley.motion)
        const pose = motion.sample(motion.idle, 1 + frame / 60, new Pose())
        blend(pose, motion.sample(take, mover.strikeAt, new Pose(), mover.strikeMirror), mover.strikeWeight, 1, 16, mover.strikeHistory)
        if (last) for (let i = 4; i < 64; i += 4) {
          const a = last.q, b = pose.q
          const d = a[i] * b[i] + a[i+1] * b[i+1] + a[i+2] * b[i+2] + a[i+3] * b[i+3]
          assert.ok(Math.abs(d) > Math.cos(Math.PI / 8), breed + ' · joint ' + i / 4 + ' · frame ' + frame)
        }
        last = pose
        if (e.volley && e.volleyIndex === cycle) break
      }
    }
    assert.ok(clips.has('signature') && clips.size >= 3, boss.name)
  }
})

test('the mobile camera follows both prompts, planted feet and the live blade or barrel to each anchor', t => {
  const actors = new Actors(new T.Scene())
  t.after(() => actors.dispose())
  const rig = actors['hero'].rig
  const feet = ['leftFoot', 'rightFoot'].map(name => rig.root.getObjectByName(name)!)
  const view = new WardenView(new T.Scene())
  const camera = new T.PerspectiveCamera(54, 390 / 844, .1, 200)
  const point = new T.Vector3()
  const foe = { x: 7, y: -11 } as Enemy
  // Same-stage transitions must invalidate cached fittings, too.
  for (const index of [0, 4, 1, 5, 2, 6, 3, 7]) {
    const boss = afterWardens[index]
    const f = new WardenFinale(boss.stage, foe, { x: foe.x + 4.8, y: foe.y + 6.4 }, blow, false, index)
    const sim = { finale: f, elapsed: 0 } as CombatSim
    const contact = new T.Vector3(f.contact.x, f.contact.z, f.contact.y)
    let previous: T.Vector3 | undefined
    let boots: T.Vector3[] = []
    let strikes = 0
    do {
      actors['wardenPose'](f, 1 / 60)
      view.sync(sim, camera, false, true, actors.shotOrigin)
      camera.updateMatrixWorld()
      const pose = f.pose()
      const tip = pose.finish ? actors.shotOrigin.clone() :
        rig.right.localToWorld(new T.Vector3(curve(1) + .022, 0, KNOT_TIP))
      if (previous) assert.ok(previous.distanceTo(tip) < .36, boss.name)
      previous = tip
      assert.equal(view['batches'].length, 2)
      if (f.waiting) assert.equal(pose.height, 0)
      for (const sample of [tip, contact, new T.Vector3(pose.x, pose.height, pose.y)]) {
        point.copy(sample).project(camera)
        assert.ok(Math.max(Math.abs(point.x), Math.abs(point.y)) <= .76 && Math.abs(point.z) < 1)
      }
      boots = feet.map((foot, i) => {
        const boot = foot.getWorldPosition(new T.Vector3())
        const last = boots[i]
        if (last && last.y <= .099001 && boot.y <= .099001)
          assert.ok(last.distanceTo(boot) < .005, boss.name + ' · planted foot')
        return boot
      })
      if (f.sinceHit === 0) {
        strikes++
        if (pose.finish) {
          const prism = new T.Vector3(f.prism.x, f.prism.z, f.prism.y)
          const axis = rig.right.getWorldDirection(new T.Vector3())
          const ray = prism.clone().sub(tip)
          assert.ok(ray.dot(axis) > 0 && ray.cross(axis).length() < .005)
          assert.ok(view['parts'][2].getWorldPosition(point).distanceTo(prism) < 1e-6)
          assert.ok(view['refraction'].localToWorld(point.set(0, 0, .5)).distanceTo(contact) < 1e-6)
        } else {
          assert.ok(tip.distanceTo(contact) < .025, boss.name)
        }
      }
      assert.ok(f.clock < 440)
    } while (f.tick(f.waiting && f.age === 18) !== 'done')
    assert.equal(strikes, 1)
  }
})

test('five percent locks all eight keepers to two fresh presses and exactly one kill, death and payout', () => {
  const falls = new Set<string>()
  for (const [index, boss] of afterWardens.entries()) {
    const { sim, e } = duel(index, .06)
    sim['hit'](e, .01, 'katana', 'physical', 1, 0, 'head', 'katana')
    assert.ok(!sim.finale)
    e.health = e.maxHealth * .05
    sim['hit'](e, 1e6, 'katana', 'physical', 1, 0, 'head', 'katana')
    const f = sim.finale as WardenFinale | undefined
    assert.ok(f)
    assert.equal(f.afterIndex, index)
    assert.equal(f.rite, boss)
    assert.equal(f.finisher, boss.finisher)
    const at = sim.tick
    for (let i = 0; i < 10; i++) sim.step({ ...idle, finish: true })
    assert.equal(f.waiting, true)
    assert.equal(f.phase, 0)
    assert.equal(sim.kills, 0)
    const prompts: string[] = []
    let kills = 0
    for (let i = 0; i < 440 && sim.finale; i++) {
      const finish = f.waiting && f.age === 18
      if (finish) prompts.push(f.title)
      sim.step({ ...idle, finish })
      assert.equal(sim.tick, at)
      for (const event of sim.events) {
        if (event.type !== 'kill') continue
        assert.equal(f.sinceHit, 0)
        assert.equal(event.guise, boss.body)
        assert.equal(event.source, boss.source)
        assert.equal(event.weapon, boss.finisher.weapon)
        assert.equal(event.element, boss.finisher.element)
        assert.equal(event.zone, boss.finisher.zone)
        falls.add(planDemise(event, SPECIES[boss.body], 774, 1).name)
        kills++
      }
    }
    assert.deepEqual(prompts, [boss.first, boss.last])
    assert.equal(kills, 1)
    assert.equal(sim.kills, 1)
    assert.equal(e.active, false)
    assert.ok(sim.spoils.couplings >= 2)
    if (index === 7) {
      assert.equal(sim.status, 'active')
      assert.equal(sim.onBoard, true)
      assert.equal(sim.sounding?.rescued, false)
      const boat = sim.activeObjective!
      assert.equal(boat.id, 'nine')
      sim.player.x = boat.x
      sim.player.y = boat.y
      for (let t = 0; t < boat.target; t++) sim.step(idle)
    }
    assert.equal(sim.status, 'victory')
    assert.equal(sim.sounding?.rescued, true)
    const paid = JSON.stringify(sim.spoils)
    sim.step({ ...idle, finish: true })
    assert.equal(JSON.stringify(sim.spoils), paid)
  }
  assert.equal(falls.size, 8)
})

test('every keeper changes an entire phrase on its next pass without adding a volley or tracking through a turn', () => {
  const calls = new Set<string>()
  for (const [index, boss] of afterWardens.entries()) {
    const phase = boss.phrases.findIndex(p => p.reply)
    const call = boss.phrases[phase], reply = call.reply!
    assert.equal(reply.forward.length, call.forward.length)
    const { sim, e, w } = duel(index, [1, .49, .21][phase])
    e.secondPhase = phase > 0
    e.volleyIndex = call.forward.length
    const casts = boss.orbit > 0 ? reply.reverse : reply.forward
    calls.add(casts[0].cue)
    sim.step(idle)
    for (const [i, cast] of casts.entries()) {
      assert.equal(e.volley, cast, boss.name)
      assert.ok(cast.windup >= .59 && cast.offsets.length <= 12)
      assert.equal(cast.delay >= 1, i === casts.length - 1)
      assert.deepEqual(reply.reverse[i].offsets, reply.forward[i].offsets.map(v => -v))
      const face = w.shoulder
      assert.ok(face !== undefined && Number.isFinite(face))
      const axis = [e.chargeX, e.chargeY]
      sim.player.y = i % 2 ? -2.4 : 2.4
      for (let t = 0; t < 90 && e.telegraph; t++) {
        assert.deepEqual([e.chargeX, e.chargeY], axis)
        assert.equal(w.shoulder, face)
        sim.step(idle)
      }
      assert.equal(e.volley, undefined)
      if (i < casts.length - 1) {
        for (let t = 0; t < 50 && !e.volley; t++) {
          assert.equal(w.shoulder, face)
          sim.step(idle)
        }
      }
    }
  }
  assert.equal(calls.size, 8)
})

test('crossing half health during recovery preserves the earned counter and hands the next call to phase two', () => {
  for (const [index, boss] of afterWardens.entries()) {
    const { sim, e, w } = duel(index)
    for (let t = 0; t < 340 && !w.opportunity(e); t++) sim.step(idle)
    assert.ok(w.opportunity(e))
    e.health = e.maxHealth * .49
    sim.step(idle)
    assert.ok(e.secondPhase && w.answer(e), boss.name)
    assert.equal(w.answer(e), false)
    for (let t = 0; t < 120 && !e.volley; t++) sim.step(idle)
    assert.equal(e.volley?.cue, boss.phrases[1].forward[0].cue)
  }
})

test('the Tollkeeper waits for the off-axis echo to pass a weaving player before calling for a counter', () => {
  const { sim, e, w } = duel(5, 1, 4.4)
  const p = sim.player
  let openings = 0
  for (let i = 0; i < 840; i++) {
    const x = p.x - e.x, y = p.y - e.y, r = Math.hypot(x,y)
    const side = Math.floor(i / 48) % 2 ? -1 : 1
    const v = Math.max(-1, Math.min(1, (4.4 - r) * 2))
    const health = p.health, open = w.opportunity(e)
    sim.step({ attack: false, moveX: (v*x - side*y)/r, moveY: (v*y + side*x)/r, aimX: -x/r, aimY: -y/r })
    if (!open && w.opportunity(e)) openings++
    if (p.health < health) assert.ok(!open && !w.opportunity(e), 'hit while inviting a counter')
  }
  assert.ok(openings >= 2)
})

test('a long orbit draws each keeper back into view without firing beyond the opening mark', () => {
  for (const [index, boss] of afterWardens.entries()) {
    const { sim, e } = duel(index, 1, 17)
    const p = sim.player
    for (let i = 0; i < 300 && !e.volley; i++) {
      const x = p.x-e.x, y = p.y-e.y, r = Math.hypot(x,y)
      const v = Math.min(1, (17 - r) * 2)
      const a = e.x, b = e.y
      sim.step({ attack:false, moveX:(v*x-y)/r, moveY:(v*y+x)/r, aimX:-x/r, aimY:-y/r })
      assert.ok(Math.hypot(e.x-a,e.y-b) < .122)
    }
    assert.ok(e.volley && e.telegraph >= .59 && Math.hypot(p.x-e.x,p.y-e.y) < 10, boss.name)
    assert.equal(p.health, p.maxHealth)
  }
})

test('a change of phase keeps the warning for the shot that is still in flight', () => {
  for (const [index, boss] of afterWardens.entries()) {
    const { sim, e, w } = duel(index)
    for (let t = 0; t < 140 && !e.volley; t++) sim.step(idle)
    assert.ok(e.volley?.cue, boss.name)
    const warning = e.volley.cue
    for (let t = 0; t < 180 && e.volley; t++) sim.step(idle)
    assert.equal(e.volley, undefined)
    e.health = e.maxHealth * .49
    sim.step(idle)
    assert.ok(e.secondPhase)
    assert.equal(w.hint(e), warning, boss.name)
  }
})
