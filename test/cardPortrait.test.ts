import { trialPowers } from '../src/trialArms.ts'
import { learnedCards } from '../src/arcana.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { SEALED } from '../src/arsenal.ts'
import { ALL_CALLING_CARDS, CALLINGS } from '../src/callings.ts'
import { cardType, portraitMarkup } from '../src/cardPortrait.ts'
import {
  ARMS, BALLISTICS, CARDS, EXTRAS, FIELD_CARDS, MANUALS, OVERDRIVE, RESUPPLY, SYNERGIES, VAULT,
} from '../src/combat.ts'
import { SLOT_CARDS } from '../src/deal.ts'
import { unisons } from '../src/mastery.ts'
import { lootIcon } from '../src/rewards.ts'

test('all offers have distinct artwork, including oaths, sealed cards and emergency supplies', () => {
  const offers = [
    ...CARDS, ...MANUALS, ...ARMS, ...BALLISTICS, ...EXTRAS, ...SYNERGIES, ...VAULT, ...SEALED, ...trialPowers, ...learnedCards,
    ...CALLINGS, ...ALL_CALLING_CARDS, ...SLOT_CARDS, ...RESUPPLY, OVERDRIVE, { id: 'katana' },
  ]
  const art = new Map<string, string>()
  for (const id of new Set(offers.map((card) => card.id))) {
    const portrait = portraitMarkup(id)
    assert.match(portrait, /class="card-portrait/, id)
    assert.doesNotMatch(portrait, /<svg|relief/, id)
    assert.ok(!art.has(portrait), id + ' repeats ' + art.get(portrait))
    art.set(portrait, id)
  }
  for (const [first, second, name] of unisons) {
    const painting = portraitMarkup(first, first)
    assert.equal(portraitMarkup(second, first), painting, name)
    assert.match(painting, /class="card-portrait scene-/, name)
    assert.ok(!art.has(painting), name + ' repeats ' + art.get(painting))
    art.set(painting, name)
  }
})

test('card frames follow how attacks work without changing combat slot rules', () => {
  const type = (id: string) => cardType(CARDS.find((card) => card.id === id)!)
  assert.equal(type('lightning'), 'auto')
  assert.equal(type('meteor'), 'environment')
  assert.equal(type('vital'), 'passive')
  assert.equal(type('edge'), 'passive')
  for (const weapon of MANUALS) assert.equal(cardType(weapon), 'manual', weapon.id)
  for (const { id } of FIELD_CARDS) assert.equal(cardType({ id, kind: 'stat' }), 'environment', id)
  assert.deepEqual(SLOT_CARDS.map(cardType), ['manual', 'auto', 'passive'])
})

test('full weapon paintings stay clear and compact rewards always have their own logo', () => {
  for (const { id } of [...MANUALS, { id: 'katana' }]) {
    const portrait = portraitMarkup(id)
    assert.match(portrait, /^<span .*class="card-portrait/, id)
    assert.doesNotMatch(portrait, /<svg|relief/, id)
    assert.match(lootIcon(id), /^<svg class="loot-icon"/, id)
  }
})
