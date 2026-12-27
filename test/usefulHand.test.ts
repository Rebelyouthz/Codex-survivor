import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, CARDS } from '../src/combat.ts'
import { handFit } from '../src/tablet.ts'

function early() {
  const s = new CombatSim({ seed: 997, profileLevel: 1, route: true, stage: 1,
    expedition: true, unlockedManuals: [], skills: ['wide-draw'] })
  s.status = 'cards'
  s.level = 2
  return s
}

test('a sword-only hand offers a sidearm, never ammo-only upgrades on any of its four faces', () => {
  const s = early()
  assert.deepEqual(s.loadout, ['katana'])
  const locked = ['pierce', 'electric-shot', 'opener', 'split', 'stock', 'focus']
  for (let i = 0; i < 50; i++) {
    s['drawCards'](i > 0)
    assert.equal(new Set(s.cardChoices.map(c => c.id)).size, 4)
    for (const card of s.cardChoices) assert.ok(!locked.includes(card.id), card.id)
  }
  assert.ok(s.chooseCard('pistol'))
  for (const id of locked.slice(0, -1))
    assert.ok(s['deck']().passive.some(c => c.id === id), id)
  assert.ok(!s.canSpecial)
  assert.ok(!s['deck']().passive.some(c => c.id === 'focus'))
})

test('a first offer preserves a useful upgrade without requiring a spare slot or defeating a ban', () => {
  const s = early()
  s.cardLevels.meteor = s['activePowerLevels'].meteor = 2
  s.level = 4
  for (let i = 0; i < 16; i++) {
    s['drawCards']()
    assert.ok(s.cardChoices.some(c => c.id === 'meteor'))
  }
  s['banished'].add('meteor')
  s['drawCards']()
  assert.ok(!s.cardChoices.some(c => c.id === 'meteor'))
  assert.ok(!s['deck']().powers.some(c => c.id === 'meteor'))
})

test('the face distinguishes a real fusion from the other ingredient merely being held', () => {
  const s = early()
  const card = { ...CARDS.find(c => c.id === 'meteor')!, level: 7, nextLevel: 8 }
  s.cardLevels.meteor = 7
  s.cardLevels.rift = 5
  assert.doesNotMatch(handFit(card, s), /Fuse now/)
  assert.match(handFit({ ...card, level: 1, nextLevel: 2 }, s), /Singularity.*5\/8/)
  s.cardLevels.rift = 8
  assert.equal(handFit(card, s), 'Fuse now')
})
