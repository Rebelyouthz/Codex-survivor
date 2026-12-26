import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CARDS, CombatSim, type CardChoice } from '../src/combat.ts'
import { worth } from '../src/deal.ts'
import { cardMetric } from '../src/presentation.ts'
import { handLines, rankTable } from '../src/tablet.ts'

test('hand comparison keeps units, showing the new value alone when a change is too long', () => {
  assert.deepEqual(handLines('33.91 damage · 2.77 m', '42.04 damage · 3.09 m · 4.33 s'), [
    '33.91 → 42.04 damage',
    '2.77 → 3.09 m',
  ])
  assert.deepEqual(handLines('+10% electric shot damage', '+12% electric shot damage'), ['+12% electric shot damage', ''])
  assert.deepEqual(handLines('', 'Heal up to 45 HP'), ['Heal up to 45 HP', ''])
})

test('Vital Core projects successive picks without healing or raising the player’s health while browsing', () => {
  const run = new CombatSim({ seed: 321, profileLevel: 9 })
  run.player.maxHealth = 76
  run.player.health = 40
  const card: CardChoice = {
    ...CARDS.find((c) => c.id === 'vital')!,
    level: 0,
    nextLevel: 1,
    rarity: 'Uncommon',
  }
  card.worth = worth(card)
  const before = cardMetric(card, {}, run, true)
  const rows = rankTable(card, run, {})
  assert.deepEqual(handLines(before, rows[0]!), ['40 → 62 HP', '76 → 92 max'])
  assert.equal(rows[1], '84 HP · 108 max')
  assert.equal(rows[7], '172 HP · 172 max')
  assert.deepEqual(rankTable(card, run, {}), rows)
  assert.equal(run.player.health, 40)
  assert.equal(run.player.maxHealth, 76)
})
