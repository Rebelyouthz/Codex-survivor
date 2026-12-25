import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Progression, type RunSummary } from '../src/progression.ts'
import { caravanParts, consignment, nextPart } from '../src/workshop.ts'

const run: RunSummary = { time: 20, kills: 0, score: 0, depth: 1, level: 1, mode: 'map1' }
const shop = (sorties: number, coins = 100) => new Progression({ coins, buildings: { shop: 3 }, workshop: { sorties } })

test('a reservation only redirects the next part and shares a purchase with gear', () => {
  for (const id of caravanParts)
    for (const n of [0, 2, 7, 8, 11, 12]) {
      const game = shop(n)
      const before = consignment(game.state.workshop)
      assert.ok(game.reservePart(id))
      assert.equal(game.state.coins, 100)
      assert.deepEqual(consignment(game.state.workshop), before)
      const quote = nextPart(game.state.workshop)
      const normal = consignment(shop(n + 1).state.workshop)
      assert.deepEqual(quote, { ...normal[1], id })
      const reload = new Progression(game.state)
      assert.ok(reload.finishRun({ outcome: 'death', xp: 0, run, id: 'caravan-1' }))
      assert.equal(reload.state.workshop.partOrder, undefined)
      const collect = new Progression(reload.state)
      const [gear, part] = consignment(collect.state.workshop)
      assert.deepEqual(gear, normal[0])
      assert.deepEqual(part, quote)
      const coins = collect.state.coins
      assert.ok(collect.orderStock(id))
      assert.equal(collect.state.coins, coins - quote.price)
      assert.equal(collect.state.inventory.items.at(-1)?.kind, id)
      assert.equal(collect.state.inventory.items.at(-1)?.rarity, quote.rarity)
      assert.equal(collect.orderStock(gear.id), false)
      assert.equal(new Progression(collect.state).orderStock(id), false)
      assert.ok(reload.orderStock(gear.id))
      assert.equal(reload.orderStock(id), false)
    }
})
test('unqualified runs cannot advance orders, including duplicate or practice reports', () => {
  const game = shop(8, 0)
  assert.ok(game.reservePart('edge'))
  assert.ok(game.reservePart('edge'))
  assert.equal(game.state.workshop.partOrder, undefined)
  assert.ok(game.reservePart('wrap'))
  assert.ok(game.reservePart('optic'))
  assert.deepEqual(nextPart(game.state.workshop), { id: 'optic', price: 52, rarity: 'Rare' })
  for (const summary of [
    { ...run, time: 19, kills: 7 },
    { ...run, mode: 'quick' as const },
  ]) {
    game.finishRun({ outcome: 'death', xp: 0, run: summary })
    assert.equal(game.state.workshop.partOrder, 'optic')
    assert.equal(game.state.workshop.reservedPart, undefined)
  }
  const report = { outcome: 'death' as const, xp: 0, run: { ...run, time: 1, kills: 8 }, id: 'trip-1' }
  assert.ok(game.finishRun(report))
  assert.equal(game.orderStock('optic'), false)
  assert.ok(game.reservePart('barrel'))
  assert.equal(game.finishRun(report), false)
  assert.equal(game.state.workshop.reservedPart, 'optic')
  assert.ok(game.finishRun({ ...report, id: 'trip-2' }))
  assert.equal(game.state.workshop.reservedPart, 'barrel')
  assert.ok(game.finishRun({ ...report, id: 'trip-3' }))
  assert.equal(game.state.workshop.reservedPart, undefined)
})
test('only completed trading posts and real weapon parts can request stock', () => {
  assert.equal(new Progression().reservePart('wrap'), false)
  assert.equal(shop(8).reservePart('sun'), false)
  const bad = new Progression({
    buildings: { shop: 3 },
    workshop: { partOrder: 'katana', reservedPart: 'core', sorties: 8 },
  })
  assert.equal(bad.state.workshop.partOrder, undefined)
  assert.equal(bad.state.workshop.reservedPart, undefined)
})
