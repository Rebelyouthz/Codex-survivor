import test from 'node:test'
import assert from 'node:assert/strict'
import { climbBeats } from '../src/haul.ts'
import { CARDS, CombatSim } from '../src/combat.ts'

test('the light climbs one grade at a time, and a better chest holds its breath longer', () => {
  let before = 0
  for (let grade = 0; grade < 6; grade++) {
    const { steps, burst } = climbBeats(grade)
    assert.equal(steps.length, grade + 1)
    assert.deepEqual(steps, climbBeats(5).steps.slice(0, grade + 1))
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

test('repeat passive rewards follow the chosen path until its cap, then take another', () => {
  for (const picked of [0, 1, 2]) {
    const s = new CombatSim({ route: true, expedition: true, profileLevel: 9, seed: 2, maxHealth: 9999 })
    s.cardLevels.vital = 1
    for (let i = 0; i < picked; i++) {
      s.status = 'cards'
      s.cardChoices = [s['offer'](CARDS.find((card) => card.id === 'vital')!)]
      assert.ok(s.chooseCard('vital', 'p4'))
    }
    s.dropChest(s.player.x, s.player.y, 'king', 5)
    for (let i = 0; i < 90 && s.status === 'active'; i++)
      s.step({ moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack: false, interact: true })
    const gift = s.haul!.gifts.find((item) => item.id === 'vital')!
    assert.ok(gift.path)
    assert.equal(gift.pathId, picked === 1 ? 'p4' : 'p1')
    assert.equal(s.pathRank('vital', 'p4'), picked ? 2 : 0)
    assert.equal(s.pathRank('vital', 'p1'), picked === 1 ? 0 : 1)
    assert.ok(s.closeHaul())
  }
})

test('the drop carries no grade, while opening pays increasing minimum loot and coins', () => {
  for (let grade = 0; grade < 6; grade++) {
    for (let seed = 1; seed <= 12; seed++) {
      const sim = new CombatSim({ route: true, expedition: true, profileLevel: 9, seed })
      sim.dropChest(0, 0, 'king', grade)
      assert.equal(sim.events.find((event) => event.source === 'chest')?.power, 0)
      const chest = sim.chests[0]
      chest.grade = grade
      sim['openChest'](chest)
      const { gifts, coins } = sim.haul!
      assert.ok(gifts.length >= grade + 1 && gifts.length <= 7)
      assert.equal(new Set(gifts.map((g) => g.id)).size, gifts.length)
      assert.equal(coins, sim.spoils.coins)
      assert.ok(coins >= [7, 12, 20, 34, 60, 102][grade])
      assert.ok(coins <= [9, 16, 28, 46, 81, 138][grade])
      assert.equal(sim.spoils.finds.length, gifts.filter((g) => g.gear || g.part).length)
    }
  }
})
