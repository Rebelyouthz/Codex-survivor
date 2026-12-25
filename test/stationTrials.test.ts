import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { interval, shotTrial, stoneTrial } from '../src/stationTrials.ts'

test('two armour plates break separately and excess hits leave neither below zero', () => {
  assert.deepEqual(stoneTrial(0, 6), { left: 10, count: 7 })
  assert.deepEqual(stoneTrial(1, 6), { left: 0, count: 6 })
  assert.deepEqual(stoneTrial(3, 7), { left: 0, count: 6 })
  assert.equal(stoneTrial(2, 1).left, 256)
})

test('the shotgun bench pairs the same rolls and measures the same angular reduction as the live shotgun', () => {
  const pattern = (rank: number) => {
    const s = new CombatSim({ seed: 871, primary: 'shotgun', stations: { forge: { rank, mode: 'steady' } } })
    s.step({ attack: true, aimX: 1, aimY: 0, moveX: 0, moveY: 0 })
    return s.projectiles.filter((p) => p.active).map((p) => Math.atan2(p.vy, p.vx))
  }
  const base = pattern(0)
  assert.equal(base.length, 7)
  const original = shotTrial(0, 1)
  assert.notDeepEqual(original, shotTrial(0, 2))
  for (const rank of [1, 2, 3]) {
    const tuned = pattern(rank)
    const { holes, width } = shotTrial(rank, 1)
    assert.equal(holes.length, base.length)
    assert.ok(width < original.width)
    holes.forEach((x, i) => {
      const ratio = Math.atan(x / 8) / Math.atan(original.holes[i] / 8)
      assert.ok(Math.abs(tuned[i] / base[i] - ratio) < 1e-8)
    })
  }
})

test('timed trials use game seconds regardless of the comparison playback speed', () => {
  assert.equal(interval('bond', 0), 46)
  assert.equal(interval('footing', 0), 70 / 23)
  for (const mode of ['bond', 'footing', 'return', 'cooling'] as const) {
    for (let rank = 1; rank <= 3; rank++) assert.ok(interval(mode, rank) < interval(mode, rank - 1))
  }
})
