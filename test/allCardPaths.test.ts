import { TRIAL_ARMS } from '../src/trialArms.ts'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SEALED } from '../src/arsenal.ts'
import { ALL_CALLING_CARDS, CALLINGS } from '../src/callings.ts'
import {
  ARMS,
  BALLISTICS,
  CARDS,
  CombatSim,
  EXTRAS,
  MANUALS,
  OVERDRIVE,
  RESUPPLY,
  SYNERGIES,
  VAULT,
  type CardDefinition,
} from '../src/combat.ts'
import { SLOT_CARDS } from '../src/deal.ts'
import { forms } from '../src/forms.ts'
import { MAX_RANK } from '../src/refinement.ts'

// Meet the draw conditions for Red Knot, vault traits, pet cards, and field actions together.
const unlocked = new CombatSim({
  seed: 7,
  expedition: true,
  profileLevel: 10,
  skills: ['keen', 'harness'],
  starter: 'pistol',
  unlockedManuals: MANUALS.map((c) => c.id),
  discoveries: [...VAULT, ...SEALED, ...TRIAL_ARMS],
  autoPowers: { waterfall: 1 },
  pet: { species: 'grim', traits: [], grade: 1, level: 2 },
  sweepScenery: () => {},
})
const { manuals, powers, passive } = unlocked['deck']()
const pool = [...manuals, ...powers, ...passive]
const ids = (cards: readonly CardDefinition[]) => new Set(cards.map((c) => c.id))
const callings = CALLINGS.map(({ id, name, line }): CardDefinition => ({
  id,
  title: name,
  description: line,
  rarity: 'Mythical',
  kind: 'calling',
}))
const instant: CardDefinition[] = [...SLOT_CARDS, ...RESUPPLY, OVERDRIVE]
const ranked = [...pool, ...SYNERGIES, ...ALL_CALLING_CARDS]
const cards = [...ranked, ...callings, ...instant]

test('the unlocked draw pool includes every weapon, power, and passive exactly once', () => {
  const sources = [...CARDS, ...BALLISTICS, ...ARMS, ...EXTRAS, ...MANUALS, ...VAULT, ...SEALED, ...TRIAL_ARMS]
  assert.deepEqual(ids(pool), new Set([...ids(sources), 'katana']))
  assert.deepEqual(ids([...manuals, ...powers]), new Set(Object.keys(forms)))
  assert.equal(ids(cards).size, cards.length)
})

test(`all ${cards.length} level-up cards offer at least five distinct paths at the first eligible rank`, () => {
  for (const def of cards) {
    const { id } = def
    // At full health with specials locked, Ward and Live Wire cannot inflate the count.
    const fresh = () => new CombatSim({ seed: 12, expedition: true, profileLevel: 1 })
    let sim = fresh()
    function deal() {
      sim.status = 'cards'
      const card = sim['offer'](def)
      sim.cardChoices = [card]
      return card
    }
    const repeat = ranked.includes(def)
    if (repeat) {
      assert.deepEqual(sim.optionsFor(deal(), true), [], id)
      assert.ok(sim.chooseCard(id), id)
    }
    const card = deal()
    assert.equal(card.level, repeat ? 1 : 0, id)
    const all = sim.optionsFor(card, true)
    assert.ok(all.length >= 5, id)
    assert.equal(new Set(all.map((p) => p.id)).size, all.length, id)
    assert.equal(new Set(all.map((p) => p.title)).size, all.length, id)
    for (const p of all) {
      assert.ok(p.title.trim() && p.text.trim() && p.icon.trim(), id)
      assert.equal(p.picked, 0, id)
      assert.ok(Number.isInteger(p.cap) && p.cap >= 1 && p.cap < MAX_RANK, id)
      if (!repeat) assert.equal(p.cap, 1, id)
    }
    const hand = sim.optionsFor(card)
    assert.deepEqual(sim.optionsFor(card), hand, id)
    assert.ok(hand.length >= 3, id)
    assert.equal(new Set(hand.map((p) => p.id)).size, hand.length, id)
    for (const p of hand)
      assert.deepEqual(
        p,
        all.find((option) => option.id === p.id),
        id,
      )

    // Begin a separate run for each route. Even paths outside the suggested hand
    // must work from the first investment through the last legal one.
    for (const pick of all) {
      sim = fresh()
      if (repeat) {
        deal()
        assert.ok(sim.chooseCard(id), id)
      }
      deal()
      for (let rank = 1; rank <= pick.cap; rank++) {
        if (rank > 1) {
          const path = sim.optionsFor(deal(), true).find((p) => p.id === pick.id)
          assert.equal(path?.picked, rank - 1, id)
        }
        assert.ok(sim.chooseCard(id, pick.id), id)
        assert.equal(sim.pathRank(id, pick.id), instant.includes(def) ? 0 : rank, id)
      }
      if (!repeat) continue
      const next = deal()
      assert.ok(!sim.optionsFor(next, true).some((p) => p.id === pick.id), id)
      assert.ok(!sim.optionsFor(next).some((p) => p.id === pick.id), id)
      assert.ok(!sim.chooseCard(id, pick.id), id)
      assert.ok(sim.chooseCard(id, sim.optionsFor(next)[0].id), id)
    }
  }
})
