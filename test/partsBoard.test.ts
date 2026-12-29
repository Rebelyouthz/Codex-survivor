import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Progression, inspectStand } from '../src/progression.ts'
import { fitAction, fitCost, fitPrice, sources, sockets } from '../src/partsBoard.ts'
import { caravanParts, consignment, nextPart } from '../src/workshop.ts'
import { COUPLING_COST } from '../src/spoils.ts'
import { recipeBill } from '../src/recipeRoute.ts'

function profile() {
  return new Progression({
    buildings: { hearth: 3, stash: 3, forge: 4, shop: 3 },
    inventory: {
      items: [
        { id: 'p', kind: 'pistol' },
        { id: 'r', kind: 'rifle', mods: { sight: 'o' } },
        { id: 'o', kind: 'optic' },
        { id: 'x', kind: 'optic', rarity: 'Epic' },
        { id: 'e', kind: 'ember-rune' },
        { id: 'a', kind: 'armor' },
        { id: 'copy', kind: 'armor' },
        { id: 'other', kind: 'mantle' },
      ],
      equipped: { armor: 'a' },
    },
    workshop: { sorties: 8, couplings: 0, parts: 2 },
  })
}

test('Fit names the selected mod and shows its price separately from the available kits', () => {
  assert.equal(fitAction('magazine'), 'Fit Magazine')
  assert.equal(fitAction('muzzle'), 'Fit Silencer')
  assert.equal(fitAction('svale-twin'), 'Fit Svale Twin Feed')
  assert.equal(fitPrice(COUPLING_COST.Common, 2), '1 fitting kit · 2 held')
  assert.equal(fitPrice(COUPLING_COST.Epic, 0), '3 fitting kits · 0 held')
  assert.equal(fitPrice(0, 0), 'Free')
})

test('parts board distinguishes a mounted copy from a spare and charges only for fittings', () => {
  const state = structuredClone(profile().state)
  const glass = sources(state, 'optic').copies
  assert.equal(glass.length, 2)
  assert.equal(glass.find((c) => c.item.id === 'o')?.host?.id, 'r')
  const spare = glass.find((c) => c.item.id === 'x')!
  assert.equal(spare.host, undefined)
  assert.equal(fitCost(spare.item), COUPLING_COST.Epic)
  const rune = sources(state, 'ember-rune')
  assert.equal(fitCost(rune.copies[0]!.item), 0)
  assert.equal(rune.delivery, undefined)
  const seats = sockets(state.inventory.items.find((i) => i.id === 'r')!)
  assert.equal(seats.find((s) => s.slot === 'sight')?.fitted, 'o')
  assert.deepEqual(
    seats.filter((s) => s.slot === 'rune').map((s) => s.options.length),
    [2],
  )
})

test('all eight delivery quotes match orders without spending or changing the saved reservation', () => {
  const game = profile()
  for (const kind of caravanParts) {
    const before = game.state
    const quote = sources(before, kind)
    assert.deepEqual(game.state, before)
    assert.ok(game.reservePart(kind))
    assert.deepEqual(quote.delivery, nextPart(game.state.workshop))
    assert.equal(quote.delivery?.price, 52)
  }
  const state = structuredClone(game.state)
  const part = consignment(state.workshop)[1]
  assert.deepEqual(sources(state, part.id).stock, part)
  state.workshop.sold.push('gear')
  assert.ok(!sources(state, part.id).stock)
})

test('parts board shows banked supplies only and respects recipe locks', () => {
  assert.equal(recipeBill('barrel', new Progression().state), undefined)
  const state = structuredClone(profile().state)
  state.resources.ore = 0
  const bill = sources(state, 'barrel').bill!
  assert.ok(bill.missing.has('ore'))
  assert.ok(!bill.ready)
  assert.ok(bill.rows.every((row) => !row.pack && !row.risk))
  assert.ok(bill.rows.some((r) => r.label === 'Precision parts' && r.held === 2))
})

test('stand repair binds one matching replacement without touching worn gear or other stands', () => {
  const game = profile()
  assert.ok(game.updateStand(2, 'save'))
  assert.ok(game.updateStand(1, 'save'))
  assert.ok(!game.repairStand(2, 'a', 'copy'))
  assert.ok(game.unequipBody('a'))
  assert.ok(game.salvageItem('a'))
  const before = game.state
  assert.ok(!game.repairStand(2, 'a', 'other'))
  assert.ok(!game.repairStand(2, 'stale', 'copy'))
  assert.deepEqual(game.state, before)
  assert.ok(game.repairStand(2, 'a', 'copy'))
  assert.ok(!game.repairStand(2, 'a', 'copy'))
  const expected = structuredClone(before.inventory)
  expected.stands![2]!.armor!.id = 'copy'
  assert.deepEqual(game.state.inventory, expected)
  const reloaded = new Progression(game.state)
  assert.ok(inspectStand(reloaded.state.inventory, 1)?.missing)
  assert.ok(reloaded.updateStand(2, 'wear'))
  assert.equal(reloaded.state.inventory.equipped.armor, 'copy')
})

test('weapon preview uses real spread and treats a tighter group as a gain, without touching the loadout', async () => {
  const { weaponStats } = await import('../src/hideout.ts')
  const { trialFit } = await import('../src/partsBoard.ts')
  const { items } = profile().state.inventory
  const gun = items.find(i => i.id === 'p')!
  const before = structuredClone(items)
  const trial = trialFit(items, gun, 'lind-scope')!
  const rows = weaponStats(trial.pool, trial.next, gun)
  const spread = rows.find(row => row.label === 'Spread')!
  assert.ok(spread.change > 0)
  assert.equal(spread.delta, '−65%')
  assert.match(spread.value, /°$/)
  assert.ok(parseFloat(spread.value) < parseFloat(spread.from))
  assert.ok(rows.find(row => row.label === 'Fire rate')!.change < 0)
  assert.deepEqual(items, before)
})
