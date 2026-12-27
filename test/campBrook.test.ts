import test from 'node:test'
import assert from 'node:assert/strict'
import { BROOK, BRIDGES, FALL, MILL, bankZ, bridgeHeight, deckLength, deckWidth, keepOnBank } from '../src/campBrook.ts'
import { brookSurface, fallSurface } from '../src/brookView.ts'
import { PondLife } from '../src/pondLife.ts'
import { CampView } from '../src/routeView.ts'
import { InstancedMesh } from 'three'

test('the lip drops into the widened pool, and surface vertices agree with both banks', () => {
  const fall = fallSurface(), brook = brookSurface()
  fall.computeBoundingBox()
  assert.ok(Math.abs(fall.boundingBox!.max.y - FALL.height) < 1e-5)
  assert.ok(fall.boundingBox!.min.y < BROOK.level)
  const { position } = fall.attributes
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) > BROOK.level) continue
    const x = position.getX(i), z = position.getZ(i)
    assert.ok(z > bankZ(x, -1) && z < bankZ(x, 1))
  }
  const bank = brook.attributes.position
  for (let i = 0; i < bank.count; i++) {
    const side = i < bank.count / 2 ? -1 : 1
    assert.ok(Math.abs(bank.getZ(i) - bankZ(bank.getX(i), side)) < 0.001)
  }
  assert.ok(bankZ(FALL.x, 1) - bankZ(FALL.x, -1) > 3)
})

test('crossings stay open in both directions while water and rails keep their footing boundary', () => {
  assert.deepEqual([BRIDGES[1], MILL.z, deckWidth(BRIDGES[1]), deckLength(BRIDGES[1])], [2.02, -3.38, 2.2, 2.8])
  for (const x of BRIDGES) {
    for (const direction of [-1, 1]) {
      for (let i = -150; i <= 150; i++) {
        const p = { x, y: MILL.z + direction * i / 100 }
        const q = { ...p }
        keepOnBank(p)
        assert.deepEqual(p, q)
      }
      const rail = { x: x + direction * deckWidth(x) / 2, y: MILL.z }
      keepOnBank(rail)
      assert.ok(Math.abs(rail.x - x) < deckWidth(x) / 2)
      assert.ok(bridgeHeight(rail.x, rail.y) > BROOK.level)
    }
  }
  const pool = { x: FALL.x, y: FALL.z }
  keepOnBank(pool)
  assert.ok(pool.y < bankZ(pool.x, -1))
})

test('the mill waits for the fourth forge phase and the crossings share instanced draws', () => {
  const view = new CampView(() => 0.5)
  const wheel = view.getObjectByName('mill-wheel')!
  const banks = view.getObjectByName('mill-banks')!
  assert.ok(banks.children.length <= 5 && banks.children.every(m => m instanceof InstancedMesh))
  view.setBuildings({ forge: 3 })
  view.animate(1)
  assert.ok(!wheel.visible && wheel.rotation.z === 0)
  view.setBuildings({ forge: 4 })
  view.animate(2)
  assert.ok(wheel.visible && wheel.rotation.z !== 0)
})

test('the cascade is audible locally without triggering the distant trout', () => {
  const pond = new PondLife(27)
  for (let i = 0; i < 300; i++) {
    pond.update(1 / 30, 1, FALL.x, FALL.z)
    assert.ok(pond.volume > 0 && pond.volume < 1)
    assert.equal(pond.splash, false)
  }
  pond.update(1 / 30, 1, 0, 0)
  assert.equal(pond.volume, 0)
})
