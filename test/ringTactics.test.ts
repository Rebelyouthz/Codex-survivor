import test from 'node:test'
import assert from 'node:assert/strict'
import type { Enemy } from '../src/combat.ts'
import { RingDuel } from '../src/ringbreaker.ts'

function arena(radius = 30) {
  const boss = { health: 2200, maxHealth: 2200, radius: 1.12, flash: 0 } as Enemy
  const p = { x: 0, y: 8, z: 0 }
  const d = new RingDuel()
  d.wake(boss, { x: 0, y: -1.6 }, p, radius)
  const hits: number[] = []
  const step = () => d.advance(p, amount => hits.push(amount))
  const until = (ready: () => boolean, max = 500) => {
    for (let t = 0; t < max && !ready(); t++) step()
    assert.ok(ready(), `timeout at ${d.mode} ${d.age}`)
  }
  until(() => d.mode === 'hunt')
  return { boss, p, d, hits, step, until }
}

function counter() {
  const scene = arena()
  const { p, d, until, step, hits } = scene
  until(() => d.mode === 'hurl')
  while (d.mode === 'hurl') {
    p.x += 3 / 60
    step()
  }
  assert.deepEqual(hits, [])
  assert.equal(d.fallen.length, 1)
  until(() => d.mode === 'smash' || d.mode === 'hurl')
  assert.ok(d.leaping && d.intact, 'he should follow the stone into the old escape lane')
  assert.ok(d.aim.x > p.x + 1)
  return scene
}

test('a dodged middle-distance throw invites one committed stone vault with a punishable landing', () => {
  const { p, boss, d, hits, step } = counter()
  const mark = { ...d.aim }
  const windup = d.windup
  const start = boss.y
  let height = 0
  for (let t = 0; t < windup; t++) {
    p.x -= 3 / 60
    step()
    assert.deepEqual(d.aim, mark)
    assert.equal(d.fallen.length, t < windup - 1 ? 1 : 2)
    height = Math.max(height, boss.z)
  }
  assert.ok(height > 1 && boss.y > start + 2)
  assert.equal(boss.z, 0)
  assert.equal(d.mode, 'rest')
  assert.deepEqual(d.fallen[1], mark)
  for (let t = 0; t < 92; t++) step()
  assert.deepEqual(hits, [])
  assert.equal(d.mode, 'rest')
  step()
  assert.equal(String(d.mode), 'hunt')
})

test('the stone vault hurts once at impact and never retimes when his health falls mid-flight', () => {
  const { p, boss, d, hits, step } = counter()
  const windup = d.windup
  boss.health = 900
  d.check(p)
  assert.equal(d.windup, windup)
  for (let t = 1; t < windup; t++) step()
  assert.deepEqual(hits, [])
  step()
  assert.deepEqual(hits, [24])
  for (let t = 0; t < 63; t++) step()
  assert.equal(d.mode, 'hunt')
  assert.deepEqual(hits, [24])
})

test('a clean reversal and a wave dodge earn the extra opening together', () => {
  for (const jump of [false, true]) {
    const { p, boss, d, hits, until, step } = arena()
    boss.health = 900
    d.check(p)
    until(() => d.mode === 'hurl')
    p.x = 3
    until(() => d.mode === 'rest')
    p.z = 1
    until(() => d.mode === 'smash' || d.mode === 'hurl')
    assert.ok(d.leaping && d.aftershock)
    p.x = d.aim.x - 4
    p.y = d.aim.y
    p.z = 0
    until(() => d.mode === 'rest')
    for (let t = 0; t < 65; t++) {
      p.z = jump && t >= 15 && t <= 29 ? 1 : 0
      step()
    }
    assert.deepEqual(hits, jump ? [] : [12])
    assert.equal(d.mode, jump ? 'rest' : 'hunt')
  }
})

test('after six stones the pursuit closes on a retreat, locks, and lands inside the arena', () => {
  const { p, boss, d, step, hits } = arena()
  d.fallen.push(...d.stones)
  p.y = 8.15
  for (let t = 0; t < 60; t++) {
    p.y += 5.7 / 60
    step()
  }
  assert.equal(d.age, 0)
  assert.ok(d.leaping)
  const mark = { ...d.aim }
  while (d.leaping) {
    p.x -= 3 / 60
    step()
    assert.deepEqual(d.aim, mark)
    assert.ok(Math.hypot(boss.x, boss.y) <= 30 - boss.radius + 1e-6)
  }
  assert.deepEqual(hits, [])
  assert.equal(d.fallen.length, 6)
})

test('a tangential strike at the rim keeps his feet inside without displacing the warning mark', () => {
  const { p, boss, d, step, until, hits } = arena(28)
  d.fallen.push(...d.stones)
  boss.x = 28 - boss.radius
  p.y = 6
  p.x = Math.sqrt((28 - 0.6) ** 2 - p.y ** 2)
  until(() => d.leaping)
  const mark = { ...d.aim }
  assert.ok(Math.hypot(mark.x - p.x, mark.y - p.y) < 1e-5)
  while (d.leaping) {
    step()
    assert.ok(Math.hypot(boss.x, boss.y) <= 28 - boss.radius + 1e-6)
    assert.deepEqual(d.aim, mark)
  }
  assert.ok(Math.hypot(mark.x - boss.x, mark.y - boss.y) < d.radius)
  assert.deepEqual(hits, [24])
})
