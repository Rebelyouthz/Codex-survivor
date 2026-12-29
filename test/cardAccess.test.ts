import assert from 'node:assert/strict'
import test from 'node:test'
import { catalogue, catalogueView, previewPaths } from '../src/cardAccess.ts'
import { portraitMarkup } from '../src/cardPortrait.ts'
import { CombatSim } from '../src/combat.ts'
import { CHALLENGES, Progression } from '../src/progression.ts'
import { DEEDS } from '../src/arsenal.ts'
import { learnedCards } from '../src/arcana.ts'

test('archive covers every illustrated card, school spell, seal and challenge prize', () => {
  const view = catalogueView(new Progression().state)
  assert.equal(catalogue.size, 194)
  assert.equal(view.length, catalogue.size)
  assert.equal(view.flatMap(e => previewPaths(e.c)).length, 1165)
  for (const { c, route, search } of view) {
    assert.ok(route.length && search.includes(c.title.toLowerCase()), c.id)
    assert.match(portraitMarkup(c.id), /card-portrait/, c.id)
    assert.ok(previewPaths(c).length >= 5, c.id)
  }
  for (const prize of CHALLENGES) {
    if (prize.prize.kind !== 'arm') continue
    const id = prize.prize.id
    assert.equal(view.find(e => e.c.id === id)?.goal, prize)
  }
  for (const d of DEEDS) assert.match(view.find(e => e.c.id === d.card)!.route, /Seal/)
  for (const c of learnedCards) assert.match(view.find(e => e.c.id === c.id)!.route, /Spell school/)
})

test('Sawthorn progress, ready state and persisted prize are distinct', () => {
  const read = (game: Progression) => catalogueView(game.state).find(e => e.c.id === 'sawthorn')!
  const locked = read(new Progression({ deeds: { cuts: 86 } }))
  assert.equal(locked.status, 'Locked')
  assert.equal(locked.meter?.text, '86 / 90')
  const game = new Progression({ deeds: { cuts: 90 } })
  const ready = read(game)
  assert.equal(ready.status, 'Ready')
  assert.equal(ready.goal?.id, 'red-saw')
  assert.equal(ready.held, undefined)
  assert.equal(game.claimChallenge(ready.goal.id), true)
  assert.equal(game.claimChallenge(ready.goal.id), false)
  const restored = read(new Progression(game.state))
  assert.equal(restored.status, 'Unlocked')
  assert.equal(restored.held?.id, ready.c.id)
})

test('live view uses real slot restrictions and does not change the seeded deal', () => {
  const game = new Progression({ deeds: { cuts: 90 } })
  game.claimChallenge('red-saw')
  const make = () => new CombatSim({
    seed: 7, profileLevel: 2, expedition: true, starter: 'pistol',
    unlockedManuals: ['pistol'], discoveries: game.state.vault,
  })
  const run = make(), control = make()
  const view = catalogueView(game.state, run)
  const saw = view.find(e => e.c.id === 'sawthorn')!
  assert.equal(saw.status, 'Conditional')
  assert.match(saw.needs, /Manual row full/)
  assert.equal(saw.held?.id, 'sawthorn')
  for (const e of view) previewPaths(e.c)
  run['drawCards']()
  control['drawCards']()
  assert.deepEqual(run.cardChoices, control.cardChoices)
})

test('Sawthorn shows 86 saved cuts + 4 live as On return without enabling an early claim', () => {
  const game = new Progression({ deeds: { cuts: 86 } })
  const run = new CombatSim({ route: true, stage: 1 })
  const saw = () => catalogueView(game.state, run).find(e => e.c.id === 'sawthorn')!
  run.tally.cuts = 3
  assert.equal(saw().meter?.text, '89 / 90')
  run.tally.cuts = 4
  assert.deepEqual(saw().meter, { text: 'On return', ratio: 1 })
  assert.equal(saw().status, 'Locked')
  assert.equal(saw().held, undefined)
  assert.equal(game.claimChallenge('red-saw'), false)
  run.status = 'dead'
  assert.equal(saw().meter?.text, '86 / 90')
})
