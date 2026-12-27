import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

test('campaign XP keeps the first ten levels and slows rank growth from level ten onward', () => {
  const map = new CombatSim({ profileLevel: 24, expedition: true, route: true })
  const old = (earned: number) => 190 + 4 * (earned - 2) + 83 * Math.max(0, earned - 17)
  assert.equal(map.xpRequired, 30)
  assert.equal(map['levelCost'](1), 160)
  for (let earned = 2; earned <= 8; earned++) assert.equal(map['levelCost'](earned), old(earned))
  for (let earned = 9; earned <= 25; earned++) {
    assert.equal(map['levelCost'](earned), old(earned) + 30 * (earned - 8))
  }
})

test('the campaign XP adjustment does not spill into Endless or side passages', () => {
  for (const options of [{ endless: true }, { passage: 'trail' }] as const) {
    const s = new CombatSim({ ...options, profileLevel: 24, expedition: true })
    assert.equal(s['levelCost'](9), 218)
    assert.equal(s['levelCost'](18), 337)
  }
})
