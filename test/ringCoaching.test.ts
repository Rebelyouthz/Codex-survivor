import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { recallLine } from '../src/recall.ts'
import { RingDuel } from '../src/ringbreaker.ts'

const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }

function encounter(distance: number) {
  const s = new CombatSim({ route: true, ringbreaker: true, expedition: true, profileLevel: 2 })
  const door = s.objectives[3]
  s.objectives[0].complete = true
  s.kills = s.passageGoal(door)
  Object.assign(s.player, { x: door.x, y: door.y + distance, invulnerable: 0 })
  s.step(idle)
  return s
}

function attack(range: number, spent = 0) {
  const d = new RingDuel()
  const p = { x: 0, y: range, dashCooldown: 0, invulnerable: 0 }
  const foe = { health: 2200, maxHealth: 2200, radius: 1.12, flash: 0 } as Enemy
  d.wake(foe, { x: 0, y: -1.6 }, p)
  d.fallen.push(...d.stones.slice(0, spent))
  const step = () => d.advance(p, () => {})
  function until(done: () => boolean) {
    for (let i = 0; i < 500 && !done(); i++) step()
    assert.ok(done(), d.mode + ' ' + d.age)
  }
  until(() => d.mode === 'hurl' || d.mode === 'smash')
  return { d, p, step, until }
}

test('only a threatened player with a ready dash gets the last-moment cue', () => {
  const { d, p, step, until } = attack(10)
  assert.match(d.hint(p), /Throw/)
  until(() => d.windup - d.age === 19)
  assert.doesNotMatch(d.hint(p), /Dash/)
  step()
  assert.equal(d.hint(p), 'Dash out now')
  assert.doesNotMatch(d.hint(p, false), /Dash/)
  p.dashCooldown = 0.3
  assert.doesNotMatch(d.hint(p), /Dash/)
  p.x += d.radius + 0.01
  assert.match(d.hint(p), /Clear/)
  until(() => d.mode === 'rest')
  assert.equal(d.lastImpact, undefined)
  assert.match(d.hint(p), /Strike now/)
})

test('a starter dash in response to the cue clears a real slam, with a tighter window for perfect timing', () => {
  for (const delay of [0, 9, 12, 16, 19]) {
    const s = encounter(3.8), d = s.guardian!
    for (let i = 0; i < 500 && d.hint(s.player, s.canDash) !== 'Dash out now'; i++) s.step(idle)
    assert.equal(d.hint(s.player, s.canDash), 'Dash out now')
    for (let i = 0; i < delay; i++) s.step(idle)
    s.step({ ...idle, moveX: 1, dash: true, dashX: 1, dashY: 0 })
    for (let i = 0; i < 24 && d.mode !== 'rest'; i++) s.step(idle)
    assert.equal(d.mode, 'rest')
    assert.equal(s.player.health < s.player.maxHealth, delay === 19)
    assert.equal(s.perfectDodges, Number(delay === 12 || delay === 16))
  }
})

test('a late stone teaches the second beat only when its moving crest can actually reach Liv', () => {
  const { d, p, until } = attack(10, 5)
  p.x = d.radius + 4
  assert.match(d.hint(p), /Save Dash/)
  until(() => d.mode === 'rest' && d.age === 11)
  assert.equal(d.hint(p), 'Shockwave coming')
  assert.doesNotMatch(d.hint({ ...p, x: d.radius + 5 }), /Dash/)
  until(() => d.wave > d.radius + 1.3)
  assert.match(d.hint(p), /Dash through/)
  assert.doesNotMatch(d.hint(p, false), /Dash/)
  p.dashCooldown = 0.24
  assert.doesNotMatch(d.hint(p), /Dash/)
  p.invulnerable = 0.17
  until(() => d.wave > p.x)
  assert.equal(d.lastImpact, undefined)
  assert.match(d.hint(p), /Strike now/)
})

test('each physical impact has a brief, distinct recall cue confined to its actual contact tick', () => {
  for (const [range, spent, hit] of [
    [10, 0, 'throw'], [2, 0, 'slam'], [7, 6, 'landing'], [2, 6, 'right fist'], [2, 6, 'left fist'],
  ] as const) {
    const { d, step, until } = attack(range, spent)
    if (hit === 'left fist') until(() => d.mode === 'smash' && d.fist < 0)
    assert.equal(d.lastImpact, undefined)
    until(() => d.mode === 'rest')
    assert.equal(d.lastImpact, hit)
    const line = recallLine('death', 'Ringbreaker', '02:17', 0, d.lastImpact)
    assert.ok(line.includes(hit + ' got you at 02:17.'))
    assert.ok(line.length < 100)
    step()
    assert.equal(d.lastImpact, undefined)
  }
})

test('a lethal wave after a missed landing reaches the report as a shockwave, even after the simulation stops', () => {
  const s = encounter(7), d = s.guardian!
  d.fallen.push(...d.stones)
  for (let i = 0; i < 500 && !d.leaping; i++) s.step(idle)
  assert.ok(d.leaping)
  Object.assign(s.player, { x: d.aim.x + 4, y: d.aim.y, health: 0.01, guard: 0, invulnerable: 0 })
  for (let i = 0; i < 140 && s.status === 'active'; i++) s.step(idle)
  assert.equal(s.status, 'dead')
  assert.equal(s.fallenTo, 'Ringbreaker')
  s.step(idle)
  assert.equal(d.lastImpact, 'shockwave')
  assert.match(recallLine('death', s.fallenTo, '01:59', 0, d.lastImpact), /shockwave got you at 01:59/)
  assert.doesNotMatch(recallLine('death', 'ram', '01:59', 0, d.lastImpact), /shockwave/)
})
