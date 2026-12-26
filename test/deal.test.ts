import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim, MANUALS, type CardChoice } from '../src/combat.ts'
import { gradeOdds, GRADES, rollGrade, SLOT_CAPS, stepOf, STRENGTH, worth } from '../src/deal.ts'
import { manualGrowth, passiveWeight } from '../src/refinement.ts'

const run = (options: ConstructorParameters<typeof CombatSim>[0] = {}) =>
  new CombatSim({ seed: 7, expedition: true, profileLevel: 6, unlockedManuals: ['pistol', 'shotgun'], ...options })
function deal(sim: CombatSim, level = sim.level) {
  sim.level = level
  sim.status = 'cards'
  sim['drawCards']()
  return sim.cardChoices
}

test('every grade can be drawn at every level, and later levels draw better ones', () => {
  for (const [level, luck] of [
    [2, 0],
    [10, 5],
    [40, 20],
  ] as const) {
    const odds = gradeOdds(level, luck)
    assert.ok(Math.abs(odds.reduce((a, b) => a + b) - 1) < 1e-9)
    assert.ok(odds.every((w) => w > 0.004))
  }
  const average = (level: number, luck = 0) =>
    gradeOdds(level, luck).reduce((sum, w, i) => sum + w * STRENGTH[GRADES[i]!], 0)
  assert.ok(average(2) < 1, 'the first cards are modest')
  assert.ok(average(18) > average(2) && average(18, 20) > average(18))
  assert.equal(rollGrade(0, gradeOdds(5)), 'Common')
  assert.equal(rollGrade(0.99999, gradeOdds(5)), 'Mythical')
  assert.equal(rollGrade(0, gradeOdds(5, 0, 2)), 'Rare')
})

test('the same card gives more the rarer it was drawn', () => {
  const taken = (rarity: CardChoice['rarity']) => {
    const sim = run()
    sim.status = 'cards'
    const card = {
      id: 'edge',
      kind: 'weapon',
      title: '',
      description: '',
      level: 0,
      nextLevel: 1,
      rarity,
    } as CardChoice
    card.worth = worth(card)
    sim.cardChoices = [card]
    sim.chooseCard('edge')
    return sim['weight']('edge') as number
  }
  const gains = GRADES.map(taken)
  for (let i = 1; i < gains.length; i++) assert.ok(gains[i]! > gains[i - 1]!, GRADES[i])
  assert.ok(Math.abs(gains[0]! - 0.7) < 1e-9 && Math.abs(gains[5]! - 2.5) < 1e-9)
})

test('a poor card never takes strength away', () => {
  for (const id of ['edge', 'field', 'tempo'])
    for (let level = 0; level < 8; level++) {
      const card = { id, kind: 'stat', level, nextLevel: level + 1, rarity: 'Common' as const }
      assert.ok(stepOf(id, level, level + 1) + worth(card) > 0)
    }
  assert.ok(
    manualGrowth('pistol', 2, worth({ id: 'pistol', kind: 'manual', level: 1, nextLevel: 2, rarity: 'Common' })) > 0.07,
  )
  assert.equal(passiveWeight(8), 5)
})

test('three different cards lie on the table, and the same card turns up in several grades', () => {
  const sim = run()
  const seen = new Map<string, Set<string>>()
  for (let i = 0; i < 300; i++) {
    const hand = deal(sim, 3 + (i % 20))
    assert.equal(hand.length, 3)
    assert.equal(new Set(hand.map((c) => c.id)).size, 3)
    for (const card of hand) seen.set(card.id, (seen.get(card.id) ?? new Set()).add(card.rarity))
  }
  const most = Math.max(...[...seen.values()].map((grades) => grades.size))
  assert.equal(most, 6, 'Common to Mythical on one and the same card')
})

test('a full row is offered another place, up to its cap', () => {
  const sim = run()
  const powers = sim.powerLevels as Record<string, number>
  for (const id of ['aura', 'meteor']) sim.cardLevels[id] = powers[id] = 1
  assert.equal(sim.automaticSlots, 2)
  let guard = 0
  while (sim.automaticSlots < SLOT_CAPS.automatic && guard++ < 400) {
    const slot = deal(sim, 8).find((c) => c.kind === 'slot')
    if (slot?.id === 'slot-automatic') {
      assert.ok(sim.chooseCard(slot.id))
      const extra = powers.waterfall ? 'lightning' : 'waterfall'
      sim.cardLevels[extra] = powers[extra] = 1
    }
  }
  assert.equal(sim.automaticSlots, SLOT_CAPS.automatic)
  for (let i = 0; i < 80; i++) assert.ok(!deal(sim, 9).some((c) => c.id === 'slot-automatic'))
})

test('a banished card is replaced at once and never comes back', () => {
  const sim = run()
  const hand = deal(sim, 4)
  const gone = hand.at(-1)!.id
  assert.equal(sim.banishes, 2)
  assert.ok(sim.banish(gone))
  assert.equal(sim.cardChoices.length, 3)
  assert.ok(!sim.cardChoices.some((c) => c.id === gone))
  for (let i = 0; i < 150; i++) assert.ok(!deal(sim, 5).some((c) => c.id === gone))
  assert.ok(sim.banish(sim.cardChoices[1]!.id))
  assert.equal(sim.banish(sim.cardChoices[1]!.id), false, 'two a run')
})

test('the deal is seeded: the same dive deals the same hands', () => {
  const hands = () => {
    const sim = run({ seed: 99 })
    return Array.from({ length: 12 }, (_, i) =>
      deal(sim, i + 2)
        .map((c) => c.id + c.rarity)
        .join(),
    )
  }
  assert.deepEqual(hands(), hands())
  assert.ok(MANUALS.length > 10)
})
