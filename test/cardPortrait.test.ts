import test from 'node:test'
import assert from 'node:assert/strict'
import { SEALED } from '../src/arsenal.ts'
import { ALL_CALLING_CARDS, CALLINGS } from '../src/callings.ts'
import { cardType, portraitMarkup } from '../src/cardPortrait.ts'
import {
  ARMS, BALLISTICS, CARDS, EXTRAS, FIELD_CARDS, MANUALS, OVERDRIVE, RESUPPLY, SYNERGIES, VAULT,
} from '../src/combat.ts'
import { SLOT_CARDS } from '../src/deal.ts'
import { lootIcon } from '../src/rewards.ts'

test('all offers have distinct artwork, including oaths, sealed cards and emergency supplies', () => {
  const offers = [
    ...CARDS, ...MANUALS, ...ARMS, ...BALLISTICS, ...EXTRAS, ...SYNERGIES, ...VAULT, ...SEALED,
    ...CALLINGS, ...ALL_CALLING_CARDS, ...SLOT_CARDS, ...RESUPPLY, OVERDRIVE, { id: 'katana' },
  ]
  const art = new Map<string, string>()
  for (const id of new Set(offers.map((card) => card.id))) {
    const portrait = portraitMarkup(id)
    assert.match(portrait, /class="card-portrait/, id)
    assert.ok(!portrait.includes(lootIcon('gift')), id + ' is using the missing icon')
    assert.ok(!art.has(portrait), id + ' repeats ' + art.get(portrait))
    art.set(portrait, id)
  }
  const eclipse = portraitMarkup('sunbee', true)
  assert.equal(eclipse, portraitMarkup('lodestar', true))
  assert.ok(!art.has(eclipse))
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
  for (const id of ['pistol', 'shotgun', 'rifle', 'sun', 'storm']) {
    const portrait = portraitMarkup(id)
    assert.match(portrait, /^<span .*class="card-portrait/, id)
    assert.doesNotMatch(portrait, /<svg|relief/, id)
    assert.match(lootIcon(id), /^<svg class="loot-icon"/, id)
  }
  for (const { id } of MANUALS) {
    const portrait = portraitMarkup(id)
    if (portrait.includes('relief')) assert.ok(portrait.includes(lootIcon(id)), id)
  }
})
