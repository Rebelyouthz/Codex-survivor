import assert from 'node:assert/strict'
import test from 'node:test'
import { DEEDS, deedFor, emptyTally } from '../src/arsenal.ts'
import { deedGroups, deedProgress } from '../src/deeds.ts'
import { Progression } from '../src/progression.ts'

test('the three closest cards compare different units fairly and skip cards in the vault', () => {
  const game = new Progression()
  const fresh = deedGroups(game.state)
  assert.deepEqual(fresh.Closest, fresh.All.slice(0, 3))
  assert.equal(fresh.Won.length, 0)
  assert.equal(fresh.All.length, DEEDS.length)
  game.unseal('nailer')
  const deeds = { ...emptyTally(), bullets: 200, slips: 24, seconds: 700, chests: 2 }
  const groups = deedGroups({ vault: game.state.vault, deeds })
  assert.deepEqual(groups.Closest.map(item => item.deed.card), ['mire', 'hexes', 'rapid-fire'])
  assert.deepEqual(groups.Won.map(item => item.deed.card), ['nailer'])
  assert.equal(groups.All.at(-1), groups.Won[0])
})

test('only a vault award counts as won, and finishing the shelf leaves no goals', () => {
  const game = new Progression()
  const ready = deedGroups({ vault: [], deeds: { ...emptyTally(), slips: 26 } })
  assert.equal(ready.Closest[0].part, 1)
  assert.equal(ready.Won.length, 0)
  for (const deed of DEEDS) game.unseal(deed.card)
  const complete = deedGroups(game.state)
  assert.equal(complete.Closest.length, 0)
  assert.deepEqual(complete.Won, complete.All)
})

test('goal labels distinguish elapsed time, personal bests and totals', () => {
  assert.deepEqual(deedProgress(deedFor('mire')!, 68.3), { have: 68, value: '1:08 / 12:00' })
  assert.equal(deedProgress(deedFor('mire')!, 3600).value, '12:00 / 12:00')
  assert.equal(deedProgress(deedFor('cornered')!, 12).value, 'Best 12 / 80')
  assert.equal(deedProgress(deedFor('momentum')!, 4).value, 'Best 4 / 15')
  assert.equal(deedProgress(deedFor('nailer')!, -1).value, '0 / 150')
})
