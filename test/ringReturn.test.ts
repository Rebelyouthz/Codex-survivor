import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { RingDuel, waveHalfWidth } from '../src/ringbreaker.ts'
import { RingWarning } from '../src/ringWarning.ts'
import { RingBody, StoneFlight } from '../src/ringBody.ts'
import { fieldAdvice } from '../src/seraLesson.ts'
import { recallLine } from '../src/recall.ts'

function arena(health = 660, armed = true, range = 8) {
  const d = new RingDuel()
  const e = { health, maxHealth: 2200, radius: 1.12, flash: 0 } as Enemy
  const p = { x: 0, y: range, z: 0, invulnerable: 0 }
  d.wake(e, { x: 0, y: -1.6 }, p, 30)
  if (!armed) d.fallen.push(...d.stones)
  const hits: number[][] = []
  const step = () => {
    d.check(p)
    d.advance(p, (...hit) => hits.push(hit))
  }
  function wait(ready: () => boolean) {
    for (let i = 0; i < 500 && !ready(); i++) step()
    assert.ok(ready(), d.mode + ' ' + d.age)
  }
  const swing = () => d.mode === 'hurl' || d.mode === 'smash'
  wait(swing)
  return { d, e, p, step, wait, hits, swing }
}

test('stone releases on the upswing of a throw and keeps its arc across skipped and repeated frames', () => {
  const body = new RingBody()
  for (const health of [1800, 450]) for (const range of [3, 7]) {
    const { d, step, swing } = arena(health, true, range)
    const at60 = new StoneFlight()
    // Sample all possible offsets from the same 60 Hz simulation.
    const at30 = [new StoneFlight(), new StoneFlight()]
    const at20 = [new StoneFlight(), new StoneFlight(), new StoneFlight()]
    const centre = new Vector3(), sample = new Vector3()
    const release = Math.floor(d.windup * d.stoneRelease)
    assert.equal(d.mode, range === 7 ? 'hurl' : 'smash')
    while (swing()) {
      body.pose(d, {} as CombatSim)
      const lastHeight = centre.y
      const f = at60.place(d, body.hand, centre)
      if (!f) assert.ok(centre.distanceTo(body.hand) < 1e-6)
      if (range === 7 && (d.age === release || d.age === release + 1)) assert.ok(centre.y > lastHeight)
      at60.place(d, body.hand, sample)
      assert.deepEqual(centre, sample)
      at30[d.age % 2]!.place(d, body.hand, sample)
      assert.ok(centre.distanceTo(sample) < 0.03)
      at20[d.age % 3]!.place(d, body.hand, sample)
      assert.ok(centre.distanceTo(sample) < 0.07)
      step()
    }
    assert.equal(d.mode, 'rest')
    assert.ok(centre.distanceTo(new Vector3(d.aim.x, 0.51, d.aim.y)) < 0.55)
  }
})

test('return is committed below 30%, alternates with the normal shock, and never changes a live mark', () => {
  const { d, e, p, wait, swing } = arena(661)
  assert.equal(d.recalling, false)
  const mark = { ...d.aim }
  e.health = 390
  p.x += 3
  p.z = 1
  wait(() => d.wave > 0)
  assert.equal(d.recalling, false)
  assert.deepEqual(d.aim, mark)
  for (const inward of [true, false, true]) {
    wait(swing)
    assert.equal(d.recalling, inward)
    wait(() => d.mode === 'rest' && d.age === 11)
    assert.equal(d.wave, d.waveOrigin)
    wait(() => d.age === 54)
    assert.equal(d.wave === d.radius, inward)
  }
})

test('the blue wave starts at the marked outer edge, hits inward once and denies the opening on a hit', () => {
  for (const armed of [true, false]) {
    const { d, p, wait, hits, step } = arena(660, armed, armed ? 8 : 2)
    assert.ok(d.recalling)
    const cue = new RingWarning()
    const { mark, guide } = cue.mesh.material.uniforms
    cue.sync(d)
    assert.match(d.hint(p), /Step out/)
    assert.equal(mark.value.x, d.radius)
    assert.equal(guide.value.x, d.waveOrigin)
    const geometry = cue.mesh.geometry
    assert.equal(geometry.drawRange.count, geometry.index!.count)
    assert.equal(guide.value.w, 0)
    wait(() => d.age === d.windup - 3)
    cue.sync(d)
    assert.equal(guide.value.w, 1)
    assert.match(d.hint(p), /Dash out now/)
    p.x = d.aim.x + d.waveOrigin + waveHalfWidth - 0.01
    wait(() => d.mode === 'rest')
    cue.sync(d)
    assert.equal(mark.value.x, d.waveOrigin)
    assert.equal(guide.value.x, d.radius - waveHalfWidth)
    assert.equal(guide.value.w, 0)
    assert.doesNotMatch(d.hint(p, false), /Dash/)
    wait(() => d.age === 10)
    assert.equal(hits.length, 0)
    step()
    assert.equal(d.lastImpact, 'return wave')
    assert.match(fieldAdvice(d.lastImpact), /blue wave closes in/)
    assert.match(recallLine('death', 'Ringbreaker', '04:50', 0, d.lastImpact), /return wave.*green centre/)
    assert.ok(hits[0][1] < 0)
    assert.equal(d.captureRadius, 0)
    p.x = d.aim.x
    for (let i = 11; i <= 54; i++) {
      cue.sync(d)
      assert.equal(mark.value.x, d.wave)
      assert.equal(mark.value.y, d.wave + waveHalfWidth)
      assert.equal(guide.value.x, 0)
      assert.equal(geometry.drawRange.count, geometry.index!.count / 2)
      step()
    }
    assert.equal(d.guardBroken, false)
    assert.deepEqual(hits.map(hit => hit[0]), [12])
    assert.equal(d.fallen.length, armed ? 1 : 6)
  }
})

test('a clean return locks the feet, breaks guard once and exposes him for exactly 72 ticks', () => {
  const { d, p, wait, step, hits } = arena()
  const body = new RingBody()
  p.x = d.aim.x + 3
  wait(() => d.mode === 'rest')
  // Reverse at walking pace into the empty crater as the crest moves in.
  while (d.age < 54) {
    p.x = Math.max(d.aim.x, p.x - 3.6 / 60)
    if (p.x < d.aim.x + d.captureRadius) assert.match(d.hint(p), /Hold centre/)
    step()
  }
  assert.equal(d.breakAge, 0)
  assert.match(d.hint(p), /Guard broken/)
  body.pose(d, {} as CombatSim)
  const standing = body['hips'].position.y
  let lowest = standing
  for (let t = 0; t < 72; t++) {
    assert.equal(d.breakAge, t)
    body.pose(d, {} as CombatSim)
    lowest = Math.min(lowest, body['hips'].position.y)
    step()
  }
  assert.ok(standing - lowest > 0.4)
  assert.equal(d.mode, 'hunt')
  assert.equal(d.breakAge, -1)
  assert.deepEqual(hits, [])
  assert.equal(d.cues.filter(cue => cue === 'shard').length, 1)
})

test('return counter boosts actual damage, stops at 5%, completes one finisher and pays one chest', () => {
  const s = new CombatSim({ route: true, ringbreaker: true, expedition: true, profileLevel: 4, seed: 420 })
  const d = s.guardian!
  const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
  const door = s.objectives[3]
  s.objectives[0].complete = true
  s.kills = s.passageGoal(door)
  s.player.x = door.x
  s.player.y = door.y + 3
  for (let t = 0; t < 400 && d.mode !== 'hunt'; t++) s.step(idle)
  const e = d.foe!
  e.health = 0.28 * e.maxHealth
  const base = s['ringDamage'](e, 10)
  for (let t = 0; t < 200 && !d.recalling; t++) s.step(idle)
  assert.equal(d.recalling, true)
  s.player.x = d.aim.x + 3.25
  for (let t = 0; t < 100 && d.mode !== 'rest'; t++) s.step(idle)
  for (let t = 0; t < 55 && !d.guardBroken; t++) s.step({ ...idle, moveX: s.player.x > d.aim.x + 0.65 ? -1 : 0 })
  assert.ok(d.guardBroken)
  assert.ok(Math.abs(s['ringDamage'](e, 10) - base * 1.4) < 0.0001)
  e.health = e.maxHealth * 0.05 + 5
  s['hit'](e, 10, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  assert.ok(d.finishing)
  assert.equal(d.guardBroken, false)
  assert.equal(d.wave, 0)
  const cue = new RingWarning()
  cue.sync(d)
  assert.equal(cue.mesh.visible, false)
  assert.equal(s.chests.length, 0)
  for (let t = 0; t < 1000 && d.finishing; t++) s.step({ ...idle, finish: d.waiting })
  assert.equal(d.mode, 'dead')
  for (let t = 0; t < 90; t++) s.step(idle)
  assert.equal(s.chests.filter(c => c.source === 'ringbreaker').length, 1)
  assert.equal(d.cues.filter(c => c === 'timebreak').length, 1)
  const chest = s.chests.find(c => c.source === 'ringbreaker')!
  assert.ok(chest.grade >= 3)
  s.player.x = chest.x
  s.player.y = chest.y
  for (let t = 0; t < 180 && chest.openedAt < 0; t++) s.step({ ...idle, interact: true })
  assert.equal(s.spoils.tokens, 1)
  assert.ok(s.haul?.gifts.some(g => g.part))
  assert.ok(s.haul?.gifts.some(g => g.card))
  s['openChest'](chest)
  assert.equal(s.spoils.tokens, 1)
})
