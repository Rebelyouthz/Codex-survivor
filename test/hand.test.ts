import { compareMetric } from '../src/cardDelta.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CARDS, CombatSim, type CardChoice } from '../src/combat.ts'
import { worth } from '../src/deal.ts'
import { cardMetric } from '../src/presentation.ts'
import { handLines, pathEffect, rankTable } from '../src/tablet.ts'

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

test('card arrows show a shorter reload as a gain and a lost stat as a cost', () => {
  assert.match(compareMetric('+2 → 3 HP per reload'), /better/)
  assert.match(compareMetric('0.72 → 0.63 s reload'), /better/)
  assert.match(compareMetric('3.9 s → 3.58 s recovery'), /better/)
  assert.match(compareMetric('−4 → 6% cooldown'), /better/)
  assert.match(compareMetric('3.54 → 3.99 m radius'), /better/)
  assert.match(compareMetric('12 → 10 damage'), /worse/)
  assert.match(compareMetric('1.8 → 1.2 s burn'), /worse/)
  assert.equal(compareMetric('5 targets'), '5 targets')
})

test('the tuned preview matches the selected weapon path without committing the choice', () => {
  const run = new CombatSim({ seed: 321, profileLevel: 9 })
  const card: CardChoice = {
    ...CARDS.find(c => c.id === 'meteor')!, level: 1, nextLevel: 2, rarity: 'Epic',
  }
  card.worth = worth(card)
  const draft = { force: 1, tempo: 0, form: false }
  const numbers = run.tabletPath(card, { id: 'focus', text: '' }, draft).split(' → ')
  const read = (focus: boolean) => run.tabletMetric(card.id, 2, card.worth!, draft, focus ? 'focus' : undefined)!.split(' ')[0]
  assert.equal(read(false), numbers[0])
  assert.equal(read(true), numbers[1]!.split(' ')[0])
  assert.equal(run.allocation(card.id).force, 0)
  assert.equal(run.pathRank(card.id, 'focus'), 0)
})

test('a trade-off keeps both its recovery and its movement cost separate and readable', () => {
  assert.equal(pathEffect('+1 HP/s · −5% move speed'),
    '<b class="better">+1 HP/s</b> · <b class="worse">−5% move speed</b>')
  assert.equal(pathEffect('1.2 → 0.9 s reload · -5% walk speed'),
    '1.2 <b class="better">→ 0.9</b> s reload · <b class="worse">-5% walk speed</b>')
  assert.equal(pathEffect('1 hit < 5 s'), '1 hit &lt; 5 s')
})

test('path costs and perks follow the direction of their stat even without a comparison arrow', () => {
  assert.equal(pathEffect('+12% damage · −8% base cooldown'),
    '<b class="better">+12% damage</b> · <b class="better">−8% base cooldown</b>')
  assert.equal(pathEffect('+10% damage taken · −3% radius'),
    '<b class="worse">+10% damage taken</b> · <b class="worse">−3% radius</b>')
})
