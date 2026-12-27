import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { learnedCards } from '../src/arcana.ts'
import { Progression } from '../src/progression.ts'
import { lessonMark, spellTenths } from '../src/reloadMagic.ts'
import { lessonPrizes } from '../src/spellSchool.ts'
import { spellCooldown, spellIds } from '../src/spells.ts'

test('the spell caption never reads zero before a ready cast', () => {
  assert.equal(new Set(spellIds.map(lessonMark)).size, spellIds.length)
  assert.equal(spellTenths(60 * spellCooldown), 10 * spellCooldown)
  assert.equal(spellTenths(61), 11)
  assert.equal(spellTenths(60), 10)
  assert.equal(spellTenths(6), 1)
  assert.equal(spellTenths(1), 1)
  assert.equal(spellTenths(0), 0)
  assert.equal(spellTenths(-60), 0)
})

test('the HUD timer follows the simulation clock across a frozen surface and an archive', () => {
  const options = { primary: 'pistol', spell: { id: 'ice', rank: 2 } } as const
  const run = new CombatSim(options)
  assert.equal(run.spellTicksLeft, 0)
  run.tick = 2300
  run['spellReadyAt'] = run.tick + 198
  const vault = new CombatSim({ ...options, passage: 'archive' })
  run['transferStock'](vault)
  assert.equal(vault.spellTicksLeft, 198)
  vault.tick += 197
  vault['transferStock'](run)
  assert.equal(run.spellTicksLeft, 1)
  assert.equal(run.spellReady, false)
  run.tick += 1
  assert.equal(run.spellTicksLeft, 0)
  assert.equal(run.spellReady, true)
  run.tick += 300
  assert.equal(run.spellTicksLeft, 0)
})

test('the next lesson preview exactly matches permanent skill grants and never repeats one', () => {
  const game = new Progression({ buildings: { observatory: 4 }, coins: 600, resources: { essence: 100 } })
  for (const id of spellIds) {
    for (let rank = 0; rank < 3; rank++) {
      const expected = lessonPrizes(game.state.workshop.grimoire, id)
      const before = game.state.vault.length
      assert.equal(game.studySpell(id, rank), true)
      const cards = game.state.vault.slice(before).map(c => learnedCards.find(skill => skill.id === c.id)?.title)
      assert.deepEqual(cards, expected)
    }
    assert.deepEqual(lessonPrizes(game.state.workshop.grimoire, id), [])
  }
  assert.equal(game.state.vault.length, 5)
})
