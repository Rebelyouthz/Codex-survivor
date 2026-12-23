import test from 'node:test'
import assert from 'node:assert/strict'
import { climbBeats } from '../src/haul.ts'
import { CombatSim } from '../src/combat.ts'

test('the light climbs one grade at a time, and a better chest holds its breath longer', () => {
  let before = 0
  for (let grade = 0; grade < 6; grade++) {
    const { steps, burst } = climbBeats(grade)
    assert.equal(steps.length, grade + 1)
    for (let i = 1; i < steps.length; i++) assert.ok(steps[i]! - steps[i - 1]! >= 250)
    assert.ok(burst > steps.at(-1)! + 300 && burst > before)
    before = burst
  }
  assert.ok(climbBeats(0).burst < 1000, 'a common chest is quick')
  assert.ok(before < 3400, 'and even the best keeps the fight waiting for a few seconds only')
})

test('a chest never holds the same card twice while there is another to give', () => {
  for (let seed = 1; seed < 9; seed++) {
    const s = new CombatSim({ route: true, expedition: true, profileLevel: 9, seed, maxHealth: 9999 })
    s.cardLevels.vital = 1
    s.dropChest(s.player.x, s.player.y, 'king', 5)
    for (let i = 0; i < 90 && s.status === 'active'; i++)
      s.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack: false, interact: true })
    assert.equal(s.status, 'chest')
    const ids = s.haul!.gifts.map((g) => g.id)
    assert.equal(new Set(ids).size, ids.length, ids.join(' '))
    assert.ok(s.closeHaul())
  }
})
