import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, MANUALS, WEAPON_SPECS } from '../src/combat.ts'
import { sideLimit, pathsFor } from '../src/refinement.ts'
const fire = { aimX: 1, aimY: 0, moveX: 0, moveY: 0, attack: true }
test('a repeat offers three stable unique choices and reopening or rejecting cannot reroll the hand', () => {
  const seen = new Set<string>()
  for (let seed = 1; seed <= 32; seed++) {
    const s = new CombatSim({ seed, profileLevel: 3, expedition: true, unlockedManuals: ['pistol'], starter: 'pistol' })
    s['drawCards']()
    s.status = 'cards'
    const card = s.cardChoices[0]
    const choices = s.optionsFor(card)
    assert.equal(new Set(choices.map((c) => c.id)).size, 3)
    assert.ok(!s.chooseCard(card.id, 'ward'))
    assert.deepEqual(s.optionsFor(card), choices)
    seen.add(choices.map((c) => c.id).join('/'))
    const path = choices[0].id
    assert.ok(s.chooseCard(card.id, path))
    assert.equal(s.pathRank(card.id, path), 1)
    assert.equal(s.pathRank('katana', path), 0)
  }
  assert.ok(seen.size > 6)
})
test('all guns get a signature, those with a barrel a limited fork, and Split Shot cannot grow exponentially', () => {
  for (const manual of MANUALS) {
    const card = { ...manual, level: 2, nextLevel: 3 }
    const pool = Array.from({ length: 50 }, (_, seed) => pathsFor(card, seed, {}, true, false)).flat()
    assert.ok(
      pool.some((p) => p.id === 'signature'),
      card.id,
    )
    // A breath of fire and a censer on a chain have nothing to fork.
    const barrel = card.id !== 'flame' && card.id !== 'censer'
    assert.equal(
      pool.some((p) => p.id === 'fork'),
      barrel,
      card.id,
    )
    if (!barrel) continue
    const s = new CombatSim({ primary: card.id })
    s.cardLevels.split = 5
    s['pathRanks'][card.id] = { fork: 1 }
    const before = s.player.magazine
    s.step(fire)
    if (card.id === 'sunspike' || card.id === 'longbow') {
      assert.equal(s.player.magazine, before)
      for (let frame = 0; frame < 12; frame++) s.step({ ...fire, attack: false })
    }
    const shots = s.projectiles.filter((p) => p.active && p.friendly)
    assert.equal(shots.length, WEAPON_SPECS[card.id].pellets + sideLimit(card.id) + 1)
    assert.equal(s.player.magazine, before - 1)
    assert.ok(shots.every((p) => p.sideStrength! <= 1))
  }
})
test('rank eight grants evolution after seven refinements', () => {
  const s = new CombatSim({
    seed: 32,
    profileLevel: 2,
    route: true,
    expedition: true,
    starter: 'pistol',
    unlockedManuals: ['pistol'],
  })
  for (let n = 2; n <= 8; n++) {
    s['drawCards']()
    s.status = 'cards'
    const card = s.cardChoices.find((x) => x.id === 'pistol')!
    assert.equal(card.nextLevel, n)
    assert.equal(card.rarity === 'Mythical', n === 8)
    const options = s.optionsFor(card)
    assert.equal(options.length, 3)
    assert.ok(s.chooseCard('pistol', options[0].id))
  }
  s['drawCards']()
  assert.ok(!s.cardChoices.some((x) => x.id === 'pistol'))
})
