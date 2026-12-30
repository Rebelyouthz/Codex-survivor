import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dishes } from '../src/breakfast.ts'
import { cabinInterior } from '../src/cabinInterior.ts'
import { rooms, type Homestead } from '../src/homestead.ts'
import { page } from '../src/voyage.ts'

const home: Homestead = {
  ranks: { oven: 4, garden: 4, loft: 4, beacon: 4 }, active: 'oven', nights: 16,
  table: { marks: dishes.map(d => d.total) }, pattern: 7,
}

test('attempting either station without winning does not furnish the rafters', () => {
  const clean = (svg: string) => svg.replace(/liv-in-\d+-/g, 'cabin-')
  const baseline = clean(cabinInterior(home, 'loft'))
  const attempt = { ...page(), signals: 3, trips: 4, kills: 201 }
  for (const log of [{}, { 16: attempt, 17: attempt }])
    assert.equal(clean(cabinInterior(home, 'loft', log)), baseline)
  for (const time of [-1, 0.5, NaN, Infinity]) {
    const bad = { ...attempt, time }
    assert.equal(clean(cabinInterior(home, 'loft', { 16: bad, 17: bad })), baseline)
  }
  assert.doesNotMatch(baseline, /data-station|starLamp|prism/)
})

test('the chart has nine lanterns, each reward stands alone and all room controls stay above the artwork', () => {
  const saved = structuredClone(home)
  const won = { ...page(), time: 520, trips: 1, signals: 3, kills: 302, level: 23, threat: 2 }
  const ids = new Set<string>()
  for (const room of rooms) {
    for (const log of [{ 16: won }, { 17: won }, { 16: won, 17: won }]) {
      const view = cabinInterior(home, room, log)
      assert.deepEqual([...view.matchAll(/data-station="(\d+)"/g)].map(m => m[1]), Object.keys(log))
      assert.equal((view.match(/href="#[^"]+-starLamp"/g) ?? []).length, 17 in log ? 9 : 0)
      assert.equal(view.includes('-prism'), 16 in log)
      assert.ok(view.indexOf('data-room=') > view.lastIndexOf('data-station='))
      assert.equal(view.match(/data-room=/g)?.length, 4)
      assert.equal(view.match(/data-plate=/g)?.length, 6)
      const local = new Set<string>()
      for (const [, id] of view.matchAll(/ id="([^"]+)"/g)) {
        assert.ok(!ids.has(id))
        ids.add(id)
        local.add(id)
      }
      for (const [, ref] of view.matchAll(/(?:url\(#|href="#)([^)"]+)/g)) assert.ok(local.has(ref), ref)
      assert.doesNotMatch(view, /NaN|undefined|<script|<filter|<image\b/)
    }
  }
  assert.deepEqual(home, saved)
})
