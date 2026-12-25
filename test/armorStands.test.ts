import { test } from 'node:test'
import assert from 'node:assert/strict'
import { inspectStand, Progression, STANDS, type Stand } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { campSigns } from '../src/campSigns.ts'

function profile() {
  return {
    buildings: { hearth: 3, forge: 4, stash: 3 },
    inventory: {
      items: [
        { id: 'a', kind: 'armor', rarity: 'Epic', level: 4, socket: 0, protected: true },
        { id: 'b', kind: 'boots' },
        { id: 'k', kind: 'mantle' },
        { id: 't', kind: 'trousers' },
        { id: 'p', kind: 'pistol' },
        { id: 's', kind: 'katana' },
      ],
      equipped: { armor: 'a', boots: 'b', ranged: 'p', melee: 's' },
    },
  }
}

test('three outfit stands survive reload and switch actual expedition stats in one save', () => {
  const game = new Progression(profile())
  const first = heroKit(game)
  assert.ok(game.updateStand(1, 'save'))
  assert.ok(game.equip('k'))
  assert.ok(game.equip('t'))
  assert.ok(game.updateStand(2, 'save'))
  const second = heroKit(game)
  assert.notDeepEqual(first.outfit, second.outfit)
  assert.notEqual(first.maxHealth, second.maxHealth)
  assert.ok(game.unequipBody('b'))
  assert.ok(game.updateStand(3, 'save'))
  let writes = 0
  const loaded = new Progression(JSON.parse(JSON.stringify(game.state)), () => writes++)
  assert.equal(campSigns(loaded).stash, 57)
  const items = loaded.state.inventory.items
  assert.ok(loaded.updateStand(1, 'wear'))
  assert.equal(writes, 1)
  assert.equal(loaded.state.inventory.equipped.trousers, undefined)
  assert.equal(heroKit(loaded).maxHealth, first.maxHealth)
  assert.deepEqual(heroKit(loaded).outfit, first.outfit)
  assert.ok(loaded.updateStand(2, 'wear'))
  assert.deepEqual(heroKit(loaded).outfit, second.outfit)
  assert.ok(loaded.updateStand(3, 'wear'))
  assert.equal(loaded.state.inventory.equipped.boots, undefined)
  assert.equal(loaded.state.inventory.equipped.melee, 's')
  assert.equal(loaded.state.inventory.equipped.ranged, 'p')
  assert.deepEqual(loaded.state.inventory.items, items)
  assert.equal(writes, 3)
  for (const n of STANDS) assert.ok(loaded.updateStand(n, 'clear'))
  assert.equal(loaded.state.inventory.stands, undefined)
  assert.equal(campSigns(loaded).stash, 1)
  assert.deepEqual(loaded.state.inventory.items, items)
})

test('salvage never causes partial changes, substitutes another copy or recreates lost gear', () => {
  const source = profile()
  source.inventory.items.push({ id: 'extra', kind: 'boots' })
  const game = new Progression(source)
  assert.ok(game.updateStand(2, 'save'))
  assert.ok(game.equip('k'))
  assert.ok(game.unequipBody('b'))
  assert.ok(game.salvageItem('b'))
  const loaded = new Progression(game.state)
  const before = loaded.state
  const stand = inspectStand(before.inventory, 2)!
  assert.equal(stand.missing, 1)
  assert.equal(stand.plan.boots?.kind, 'boots')
  assert.equal(stand.worn.boots, undefined)
  assert.equal(loaded.updateStand(2, 'wear'), false)
  assert.equal(loaded.updateStand(2, 'save'), false)
  assert.equal(loaded.state, before)
  assert.ok(loaded.equip('extra'))
  assert.ok(loaded.updateStand(2, 'replace'))
  assert.equal(inspectStand(loaded.state.inventory, 2)?.equipped, true)
  assert.equal(loaded.state.inventory.items.length, before.inventory.items.length)
})

test('stands require a completed storehouse and worn clothing, and reject malformed plans', () => {
  const source = profile()
  source.buildings.stash = 2
  assert.equal(new Progression(source).updateStand(1, 'save'), false)
  const game = new Progression(profile())
  assert.equal(game.updateStand(4 as Stand, 'save'), false)
  assert.equal(game.updateStand(1, 'replace'), false)
  assert.ok(game.unequipBody('a'))
  assert.ok(game.unequipBody('b'))
  assert.equal(game.updateStand(1, 'save'), false)
  const bad = {
    1: { armor: { id: 'a', kind: 'armor' }, boots: { id: 'p', kind: 'pistol' } },
    2: { boots: { id: 'a', kind: 'boots' }, armor: { id: 'a', kind: 'armor' } },
    3: { melee: { id: 's', kind: 'katana' } },
  }
  const parsed = new Progression({ ...game.state, inventory: { ...game.state.inventory, stands: bad } })
  assert.equal(parsed.state.inventory.stands, undefined)
})

test('a failed store write leaves the outfit and the saved stand intact', () => {
  const game = new Progression(profile())
  game.updateStand(1, 'save')
  game.equip('k')
  const loaded = new Progression(game.state, () => {
    throw new Error('device full')
  })
  const before = loaded.state
  assert.throws(() => loaded.updateStand(1, 'wear'), /device full/)
  assert.equal(loaded.state, before)
})
