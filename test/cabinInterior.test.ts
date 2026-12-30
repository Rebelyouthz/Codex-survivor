import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cabinInterior } from '../src/cabinInterior.ts'
import { rooms, type Homestead } from '../src/homestead.ts'

test('all sixteen steps furnish the interior. Changing the view costs no evenings', () => {
  const home: Homestead = { active: null, nights: 20, ranks: { oven: 0, garden: 0, loft: 0, beacon: 0 } }
  const normalized = (image: string) => image.replace(/liv-in-\d+-/g, 'x')
  for (const room of rooms) {
    for (let rank=0; rank<4; rank++) {
      const previous = cabinInterior(home, room)
      home.ranks[room]++
      const current = cabinInterior(home, room)
      assert.notEqual(normalized(previous), normalized(current))
      assert.deepEqual([...current.matchAll(/data-room="(\w+)"/g)].map(m=>m[1]).sort(), [...rooms].sort())
      assert.doesNotMatch(current, /NaN|undefined|<script|<filter|<image\b/)
    }
  }
  assert.equal(home.nights,20)
  assert.equal(home.active,null)
})

test('paint used by two cabin views never leaks across the pictures', () => {
  const home: Homestead = { active:'garden', nights:20, ranks:{ oven:4, garden:4, loft:4, beacon:4 } }
  const all = new Set<string>()
  for (const room of rooms) {
    const image = cabinInterior(home, room)
    const local = new Set<string>()
    for (const [,id] of image.matchAll(/ id="([^"]+)"/g)) {
      assert.ok(!all.has(id))
      local.add(id)
      all.add(id)
    }
    for (const [,ref] of image.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) assert.ok(local.has(ref), ref)
    assert.ok(local.size > 0)
  }
})
