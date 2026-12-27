import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { spellPicks, spellIds } from '../src/spells.ts'
const base = { seed: 98, expedition: true, profileLevel: 4, route: true, primary: 'pistol' } as const
const deal = (s: CombatSim, level = 3) => {
  s.level = level
  s.status = 'cards'
  s['drawCards']()
  return s.cardChoices
}

test('a spell draws a legal fourth offer only on lesson levels and never displaces a regular card', () => {
  for (const id of spellIds) {
    const spell = { id, rank: 1 }
    let count = 0
    for (let seed = 12; seed < 30; seed++) {
      const expected = deal(new CombatSim({ ...base, seed }))
      const s = new CombatSim({ ...base, seed, spell })
      const cards = deal(s)
      assert.deepEqual(cards.slice(0, 3), expected)
      assert.equal(new Set(cards.map(c => c.id)).size, cards.length)
      if (cards[3]) {
        count++
        assert.equal(cards[3].lesson, id)
        assert.ok(spellPicks[id].includes(cards[3].id))
        assert.ok(s.chooseCard(cards[3].id))
      }
    }
    assert.ok(count > 0)
    assert.equal(deal(new CombatSim({ ...base, spell }), 4).length, 3)
    const full = new CombatSim({ ...base, spell })
    for (const key of spellPicks[id]) full['banished'].add(key)
    assert.equal(deal(full).length, 3)
    const skilled = deal(new CombatSim({ ...base, spell, skills: ['wide-draw'] }))
    assert.equal(skilled.length, 4)
    assert.equal(skilled[3].lesson, undefined)
  }
})

test('Rime Thorns holds only on a perfect reload, a lethal manual follow-up shatters the frozen target', () => {
  const spell = { id: 'ice', rank: 2 } as const
  for (const primed of [true, false]) {
    const sim = new CombatSim({ ...base, spell })
    sim.player.x = sim.player.y = 0
    assert.ok(sim['spawnEnemy']('grunt', 2, 0))
    const e = sim.enemies.find(e => e.active)!
    e.maxHealth = e.health = 60
    sim.primed = primed
    sim['castSpell'](spell)
    assert.equal(e.held, primed ? 1.2 : 0)
    sim['hit'](e, 999, 'pistol', 'physical', 1, 0, 'core', 'pistol')
    const deaths = sim.events.filter(e => e.type === 'kill')
    assert.equal(deaths.length, 1)
    assert.equal(deaths[0].source, primed ? 'shatter' : 'pistol')
    assert.equal(deaths[0].weapon, 'pistol')
  }
})
