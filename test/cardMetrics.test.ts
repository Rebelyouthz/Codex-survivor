import { trialPowers } from '../src/trialArms.ts'
import { learnedCards } from '../src/arcana.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SEALED } from '../src/arsenal.ts'
import { CALLINGS, ALL_CALLING_CARDS } from '../src/callings.ts'
import {
  ARMS, BALLISTICS, CARDS, CombatSim, EXTRAS, MANUALS, OVERDRIVE, RESUPPLY, SYNERGIES, VAULT,
  type CardChoice, type CardDefinition,
} from '../src/combat.ts'
import { SLOT_CARDS, worth } from '../src/deal.ts'
import { cardMetric } from '../src/presentation.ts'

const cards: CardDefinition[] = [
  ...CARDS, ...EXTRAS, ...ARMS, ...BALLISTICS, ...MANUALS, ...SYNERGIES, ...VAULT, ...SEALED, ...trialPowers, ...learnedCards,
  ...ALL_CALLING_CARDS, ...SLOT_CARDS, ...RESUPPLY, OVERDRIVE,
  { id: 'katana', title: 'Katana', description: '', rarity: 'Common', kind: 'manual' },
  ...CALLINGS.map(({ id, name, line }): CardDefinition => ({
    id, title: name, description: line, rarity: 'Mythical', kind: 'calling',
  })),
]

function choice(id: string, level = 0): CardChoice {
  const card = { ...cards.find((c) => c.id === id)!, level, nextLevel: level + 1 }
  return { ...card, worth: worth(card) }
}

test('every level card has a numeric preview, with and without a live build', () => {
  const sim = new CombatSim({ seed: 126, profileLevel: 3, expedition: true })
  const ids = new Set(cards.map(({ id }) => id))
  assert.equal(ids.size, 194)
  const snapshot = () => JSON.stringify([sim['randomState'], sim['scatterState'], sim.player, sim.cardLevels,
    sim.quality, sim['pathRanks'], sim['allocations'], sim['projectileFree'], sim.projectileCount])
  const original = snapshot()
  for (const id of ids) {
    const card = choice(id)
    for (const text of [cardMetric(card, {}), cardMetric(card, {}, sim)]) {
      assert.match(text, /\d/, id)
      assert.doesNotMatch(text, /undefined|NaN|Infinity|\+-/, id)
    }
    const next = choice(id, 1)
    for (const row of sim.tabletFacts(next)) assert.doesNotMatch(row.join(' '), /undefined|NaN|Infinity/, id)
    for (const path of sim.optionsFor(next, true)) {
      const text = sim.tabletPath(next, path)
      assert.ok(text, id)
      assert.doesNotMatch(text, /undefined|NaN|Infinity/, id)
    }
  }
  assert.equal(snapshot(), original)
})

test('Meteor Shower compares the rank and each path separately, using tick-accurate cast times', () => {
  const sim = new CombatSim({ seed: 2, autoPowers: { meteor: 1 }, damageMultiplier: 0.69, skills: ['fuse'], profileLevel: 3 })
  const card = choice('meteor', 1)
  sim.quality.meteor = 0.7
  const path = (key: string, force = 0, tempo = 0) => sim.tabletPath(card,
    sim.optionsFor(card, true).find((p) => p.id === key)!, { form: false, force, tempo })
  assert.match(cardMetric(card, {}, sim, true), /2.77 m radius/)
  assert.match(cardMetric(card, {}, sim), /3.09 m radius/)
  assert.match(sim.tabletFacts(card).flat().join(' '), /4.65 s → 4.33 s/)
  assert.equal(path('signature'), '3.09 → 3.54 m · +31% area')
  assert.equal(path('cycle'), '4.33 s → 3.98 s recovery')
  assert.equal(path('cycle', 0, 1), '4.2 s → 3.85 s recovery')
  const tempo = { form: false, force: 0, tempo: 1 }
  const tuned = (branch: 'cycle' | 'technique') => sim.tabletFacts(card, tempo, branch).flat().join(' ')
  assert.match(tuned('cycle'), /4\.65 s → 3\.85 s/)
  assert.match(sim.tabletMetric('meteor', 2, sim.quality.meteor + card.worth!, tempo, 'signature')!, /3\.54 m radius/)
  assert.match(tuned('technique'), /for 1\.8 s/)
  assert.equal(sim.pathRank('meteor', 'technique'), 0)
  assert.equal(sim.allocation('meteor').tempo, 0)
  assert.notEqual(path('echo', 1), path('echo'))
  assert.match(path('echo'), /hit \+ [\d.]+ after 0.5 s/)
  const preview = parseFloat(cardMetric(card, {}, sim))
  sim['take'](card)
  for (const foe of [...sim['activeEnemies']]) sim['releaseEnemy'](foe)
  sim['spawnEnemy']('grunt', 4)
  const foe = sim['activeEnemies'][0]!
  Object.assign(foe, { x: 4, y: 0, health: 500, maxHealth: 500 })
  sim.tick = 300
  sim['updatePowers']()
  assert.equal(sim['nextPowerTick'].meteor - sim.tick, 260)
  sim.tick += 19
  sim['updatePowers']()
  assert.equal(Number((500 - foe.health).toFixed(2)), preview)
})

test('shotgun displays the actual choke fan, ordinary shot damage and penetration without firing', () => {
  const sim = new CombatSim({ seed: 2, primary: 'shotgun', shotChoke: 'crown', skills: ['fragment', 'piercer'] })
  sim.cardLevels.shotgun = 1
  const card = choice('shotgun', 1)
  const rows = Object.fromEntries(sim.tabletFacts(card))
  assert.match(rows.Spread, /±[\d.]+°/)
  assert.match(rows.Flight, /1 extra targets? pierced/)
  assert.equal(sim.projectileCount, 0)
  sim['take'](card)
  sim['attack']()
  const shots = sim['activeProjectiles']
  assert.equal(rows['Main volley'], shots.length + ' × ' + Number(shots[0]!.damage.toFixed(2)) + ' damage')
})

test('sealed cards use capped counts, current coins and projected fusion partners', () => {
  const sim = new CombatSim({ area: 10 })
  sim.cardLevels.lantern = sim.cardLevels.momentum = sim.cardLevels.hourglass = 8
  sim.spoils.coins = 75
  sim['pathRanks'].tooth = { p2: 2 }
  assert.match(cardMetric(choice('ravens', 7), {}, sim), /5 ravens/)
  assert.match(cardMetric(choice('tooth', 7), {}, sim), /2% per 17 coins/)
  assert.match(sim.tabletFacts(choice('tooth', 7)).flat().join(' '), /→ 8% damage/)
  assert.match(sim.tabletFacts(choice('hands', 7)).flat().join(' '), /1.75 s root/)
  assert.match(cardMetric(choice('hourglass'), {}, sim), /6.05 m radius/)
  assert.equal(sim.cardLevels.ravens, undefined)
})

test('the chosen path updates the preview and matches the live change without spending the card', () => {
  for (const id of ['field', 'dodge', 'splinters', 'edge', 'cinder-step', 'emberfan', 'vital']) {
    const sim = new CombatSim({ seed: 129, profileLevel: 4, expedition: true })
    const card = choice(id, 1)
    sim.status = 'cards'
    sim.cardLevels[id] = 1
    sim.cardChoices = [card]
    const before = cardMetric(card, {}, sim)
    const preview = cardMetric(card, {}, sim, false, 'p1')
    assert.notEqual(before, preview, id)
    assert.equal(sim.pathRank(id, 'p1'), 0, id)
    assert.ok(sim.chooseCard(id, 'p1'), id)
    const taken = cardMetric({ ...card, level: 2, nextLevel: 3 }, {}, sim, true)
    assert.equal(taken, preview, id)
  }
})
