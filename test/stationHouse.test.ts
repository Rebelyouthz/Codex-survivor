import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { syncHomestead } from '../src/homesteadWorld.ts'
import { restoreHomestead } from '../src/homestead.ts'
import { page } from '../src/voyage.ts'

test('station trophies follow real wins and share the ridge even before Liv builds her tower', () => {
  const won = { ...page(), signals: 3, time: 184, level: 21, trips: 2, kills: 690 }
  const cargo = { weapon: 'shotgun' as const, gilded: true }
  for (let rank=0; rank<=4; rank++) {
    const cabin = new T.Group()
    const home = restoreHomestead({ nights:20, ranks:{ oven:rank, loft:rank, beacon:rank, garden:rank } },20,true)
    syncHomestead(cabin, undefined, 7, cargo, { 16: won, 17: won })
    assert.equal(cabin.children.length,0)
    syncHomestead(cabin, home, 7, cargo)
    const plain = cabin.children[0]
    syncHomestead(cabin, home, 7, cargo, { 16:{ ...won,time:0 },17:{ ...won,time:NaN } })
    assert.equal(cabin.children[0],plain)
    syncHomestead(cabin, home, 7, cargo, {16: won})
    assert.equal(plain.parent,null)
    const glass = cabin.children[0]
    let releases = 0
    for (const child of glass.children as T.Mesh<T.BufferGeometry,T.Material>[]) {
      child.geometry.addEventListener('dispose',()=>releases++)
      child.material.addEventListener('dispose',()=>releases++)
    }
    syncHomestead(cabin, home, 7, cargo, {16: { ...won, trips:8 }})
    assert.equal(cabin.children[0],glass)
    syncHomestead(cabin, home, 7, cargo, {16: won,17: won})
    assert.equal(releases,4)
    assert.equal(glass.parent,null)
    const decorated = cabin.children[0]
    assert.equal(cabin.children.length,1)
    assert.equal(decorated.children.length,2)
    for (const child of decorated.children as T.Mesh[]) {
      assert.ok(child.geometry.attributes.position.array.every(Number.isFinite))
      assert.ok(child.geometry.attributes.normal.array.every(Number.isFinite))
    }
    syncHomestead(cabin, home, 7, cargo)
    assert.equal(decorated.parent,null)
  }
})
