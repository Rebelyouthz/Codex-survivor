import { test } from 'node:test'
import assert from 'node:assert/strict'
import { orderBag, type BagOrder } from '../src/bagOrder.ts'
import type { Item } from '../src/progression.ts'

test('bag orders preserve a filtered pool, keep the same objects and leave acquisition and rarity order alone', () => {
  const make = (kind: Item['kind'], id: string, locked = false): Item => ({
    kind,
    id,
    rarity: 'Common',
    tier: 1,
    level: 1,
    mods: {},
    protected: locked,
  })
  const vest = make('armor', 'older'),
    gun = make('pistol', 'carried'),
    wrap = make('wrap', 'fitted'),
    boots = make('boots', 'shoes'),
    second = make('armor', 'locked', true),
    hidden = make('amulet', 'filtered')
  vest.level = 3
  wrap.level = 3
  gun.level = 6
  const acquired = Object.freeze([vest, gun, wrap, boots, second, hidden])
  const pool = Object.freeze([boots, wrap, second, gun, vest])
  const order = (sort: BagOrder) => orderBag(pool, sort, acquired, new Set(['carried']), new Set(['fitted']))
  assert.deepEqual(order('Level'), [gun, wrap, vest, boots, second])
  assert.deepEqual(order('Newest'), [second, boots, wrap, gun, vest])
  assert.deepEqual(order('Set'), [second, vest, boots, wrap, gun])
  assert.deepEqual(order('In use'), [gun, wrap, boots, second, vest])
  assert.deepEqual(order('Locked'), [second, boots, wrap, gun, vest])
  assert.equal(order('Rarity'), pool)
  assert.equal(order('Newest')[0], second)
})
