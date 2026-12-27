import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CARDS, CombatSim, MANUALS, type CardChoice } from '../src/combat.ts'
import { rewardPaths, pathAllowed, pathMenu } from '../src/pathPreferences.ts'

function deal(run: CombatSim, id: string, level = 1) {
  const definition = [...CARDS, ...MANUALS].find((c) => c.id === id)!
  const card: CardChoice = { ...definition, level, nextLevel: level + 1 }
  run.status = 'cards'
  run.cardChoices = [card]
  return card
}

test('the same four legal paths reopen, with seeded suggestions and no change to the next draw', () => {
  for (const id of ['pistol', 'lightning', 'vital']) {
    const run = new CombatSim({ seed: 39, expedition: true })
    const control = new CombatSim({ seed: 39, expedition: true })
    assert.deepEqual(pathMenu(run, deal(run, id, 0)).options, [])
    const card = deal(run, id)
    const initial = pathMenu(run, card)
    assert.equal(new Set(initial.options.map((p) => p.id)).size, 4)
    if (id === 'lightning') assert.equal(initial.options[0].id, 'signature')
    const reserve = initial.remaining[0].id
    assert.ok(!initial.prioritize(reserve))
    assert.ok(!initial.exclude(reserve))
    assert.ok(!initial.exclude('ward'))
    assert.ok(initial.prioritize(initial.options[3].id))
    assert.ok(!initial.reset()) // stale snapshot
    const pinned = pathMenu(run, card)
    assert.equal(pinned.options[0].id, initial.options[3].id)
    assert.ok(pinned.exclude(pinned.options[0].id))
    const swapped = pathMenu(run, card)
    assert.equal(swapped.first, undefined)
    assert.equal(swapped.options[3].id, reserve)
    assert.deepEqual(rewardPaths(run, card), [...swapped.options, ...swapped.remaining])
    assert.ok(swapped.reset())
    assert.deepEqual(pathMenu(run, card).options, initial.options)
    assert.equal(run['deal'](), control['deal']())
    assert.equal(run['randomState'], control['randomState'])
  }
})

test('priorities and exclusions follow only this card in this run and cannot bypass commit checks', () => {
  const run = new CombatSim({ seed: 91 })
  const card = deal(run, 'edge')
  assert.ok(pathMenu(run, card).prioritize('p3'))
  assert.ok(pathMenu(run, card).exclude('p1'))
  const current = pathMenu(run, card)
  assert.ok(!current.canExclude)
  assert.ok(!current.exclude('p2'))
  assert.ok(!run.chooseCard('edge', 'p1'))
  assert.equal(run.pathRank('edge', 'p1'), 0)
  assert.ok(run.chooseCard('edge', 'p3'))
  assert.ok(!current.reset())
  const next = deal(run, 'edge', 2)
  assert.equal(pathMenu(run, next).options[0].id, 'p3')
  assert.ok(!pathAllowed(run, next, 'p1'))
  assert.ok(run.chooseCard('edge', 'p3'))
  const capped = deal(run, 'edge', 3)
  const reduced = pathMenu(run, capped)
  assert.equal(reduced.first, undefined)
  assert.equal(reduced.options.length, 3)
  assert.ok(!run.chooseCard('edge', 'p3'))
  assert.ok(!run.chooseCard('edge', 'p1'))
  assert.ok(!pathMenu(run, deal(run, 'tempo')).changed)
  const fresh = new CombatSim({ seed: 91 })
  assert.ok(!pathMenu(fresh, deal(fresh, 'edge')).changed)
})

test('repeated exclusions remove exactly one option until four remain, reset restores the original order', () => {
  const run = new CombatSim({ seed: 23 })
  const card = deal(run, 'pistol', 4)
  const original = pathMenu(run, card)
  let menu = original
  while (menu.canExclude) {
    const expected = [...menu.options.slice(1), ...menu.remaining]
    const removed = menu.options[0].id
    assert.ok(menu.exclude(removed))
    assert.ok(!run.chooseCard(card.id, removed))
    menu = pathMenu(run, card)
    assert.deepEqual([...menu.options, ...menu.remaining], expected)
  }
  assert.equal(menu.options.length, 4)
  assert.ok(!menu.exclude(menu.options[0].id))
  assert.ok(menu.reset())
  assert.deepEqual(pathMenu(run, card).options, original.options)
})

test('a late offer with every unblocked path capped keeps a legal fallback', () => {
  const run = new CombatSim({ seed: 17 })
  const card = deal(run, 'pistol')
  const preference = pathMenu(run, card)
  const fallback = preference.options[0].id
  assert.ok(preference.exclude(fallback))
  run['pathRanks'].pistol = Object.fromEntries(
    run.optionsFor(card, true).filter((p) => p.id !== fallback).map((p) => [p.id, p.cap]),
  )
  const last = deal(run, 'pistol', 7)
  const menu = pathMenu(run, last)
  assert.deepEqual(menu.options.map((p) => p.id), [fallback])
  assert.ok(!menu.canExclude)
  assert.ok(run.chooseCard('pistol', fallback))
})

test('a pinned conditional path remains conditional, even after reopening the card', () => {
  const run = new CombatSim({ seed: 6 })
  run.player.health--
  const card = deal(run, 'pistol')
  const menu = () => pathMenu(run, card)
  while (menu().remaining.some((p) => p.id === 'ward')) {
    assert.ok(menu().exclude(menu().options[0].id))
  }
  assert.ok(menu().prioritize('ward'))
  assert.equal(menu().options[0].id, 'ward')
  run.player.health = run.player.maxHealth
  assert.ok(!run.chooseCard('pistol', 'ward'))
  assert.ok(!menu().options.some((p) => p.id === 'ward'))
  assert.equal(menu().first, undefined)
  run.player.health--
  assert.equal(menu().options[0].id, 'ward')
  assert.ok(menu().prioritize('ward'))
  assert.equal(menu().first, undefined)
})
