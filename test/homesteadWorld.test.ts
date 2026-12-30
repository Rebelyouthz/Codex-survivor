import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { restoreHomestead, rooms } from '../src/homestead.ts'
import { syncHomestead } from '../src/homesteadWorld.ts'

test('every improvement changes the Cabin in place, in at most two draws and clear of the entrance', () => {
  const cabin = new T.Group()
  const original = new T.Group()
  cabin.add(original)
  const home = restoreHomestead({ nights: 20 }, 20, true)
  syncHomestead(cabin, home)
  assert.deepEqual(cabin.children, [original])
  let previousTriangles = 0
  for (let rank = 1; rank <= 4; rank++) for (const id of rooms) {
    home.ranks[id] = rank
    syncHomestead(cabin, home)
    assert.equal(cabin.children.length, 2)
    assert.equal(cabin.children[0], original)
    const changes = cabin.children[1]
    assert.ok(changes.children.length <= 2)
    let triangles = 0
    for (const mesh of changes.children) {
      assert.ok(mesh instanceof T.Mesh)
      assert.ok(!Array.isArray(mesh.material))
      assert.ok(mesh.material.vertexColors)
      assert.notEqual(mesh.material.onBeforeCompile, T.Material.prototype.onBeforeCompile)
      const geo: T.BufferGeometry = mesh.geometry
      const { position, normal, color } = geo.attributes
      assert.equal(normal.count, position.count)
      assert.equal(color.count, position.count)
      assert.ok(geo.index)
      assert.equal(geo.index.count % 3, 0)
      triangles += geo.index.count / 3
      for (let i = 0; i < geo.index.count; i++) assert.ok(geo.index.getX(i) < position.count)
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
        assert.ok(Number.isFinite(x + y + z))
        assert.ok(Math.abs(Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i)) - 1) < .001)
        // The door, sword rack and walk-up are on the front (+z).
        assert.ok(z < 1)
        if (y < 1.9) assert.ok(Math.abs(x) <= 2.26 && Math.abs(z) <= 1.95)
      }
    }
    assert.ok(triangles > previousTriangles && triangles < 2500, id + ' · ' + rank + ' · ' + triangles)
    previousTriangles = triangles
  }
})

test('switches and unchanged visits reuse fittings. A rebuild and a profile reset each dispose exactly once', () => {
  const cabin = new T.Group()
  const home = restoreHomestead({ nights: 20, ranks: { oven: 2, garden: 1 }, active: 'oven' }, 20, true)
  let disposed = 0
  const observe = (changes: T.Object3D) => {
    for (const mesh of changes.children) {
      assert.ok(mesh instanceof T.Mesh)
      mesh.geometry.addEventListener('dispose', () => disposed++)
      mesh.material.addEventListener('dispose', () => disposed++)
    }
  }
  syncHomestead(undefined, home)
  syncHomestead(cabin, home)
  const initial = cabin.children[0]
  assert.equal(initial.children.length, 2)
  observe(initial)
  syncHomestead(cabin, { ...home, active: 'garden' })
  syncHomestead(cabin, structuredClone(home))
  assert.equal(initial, cabin.children[0])
  assert.equal(disposed, 0)
  home.ranks.garden++
  syncHomestead(cabin, home)
  assert.equal(disposed, 4)
  assert.equal(initial.parent, null)
  assert.equal(cabin.children.length, 1)
  observe(cabin.children[0])
  syncHomestead(cabin)
  syncHomestead(cabin)
  assert.equal(disposed, 8)
  assert.equal(cabin.children.length, 0)
})

test('the west pennant changes with the carried keepsake, clears without a trace and adds no new draw', () => {
  const cabin = new T.Group()
  const base = restoreHomestead({ nights: 0 }, 0, true)
  const home = restoreHomestead({ nights: 20, ranks: { oven: 4, garden: 4, beacon: 4, loft: 4 } }, 20, true)
  syncHomestead(cabin, base, 0)
  assert.equal(cabin.children[0].children.length, 1)
  syncHomestead(cabin, base)
  assert.equal(cabin.children.length, 0)
  syncHomestead(cabin, home)
  const before = cabin.children[0]
  const size = (obj: T.Object3D) => obj.children.reduce((sum, m) => sum + (m as T.Mesh).geometry.index!.count / 3, 0)
  const original = size(before)
  const shapes = new Set<string>()
  for (let i = 0; i < 8; i++) {
    syncHomestead(cabin, home, i)
    assert.equal(cabin.children.length, 1)
    const fittings = cabin.children[0]
    assert.equal(fittings.children.length, 2)
    assert.ok(size(fittings) > original && size(fittings) < 2500, String(size(fittings)))
    const { position, color } = (fittings.children[0] as T.Mesh).geometry.attributes
    shapes.add(Array.from(position.array.slice(-36)).join() + Array.from(color.array.slice(-36)).join())
    syncHomestead(cabin, home, i)
    assert.equal(cabin.children[0], fittings)
  }
  assert.equal(shapes.size, 8)
  syncHomestead(cabin, home)
  assert.equal(size(cabin.children[0]), original)
  const unadorned = cabin.children[0]
  for (const invalid of [-1, 8, 2.5, NaN, Infinity]) {
    syncHomestead(cabin, home, invalid)
    assert.equal(cabin.children[0], unadorned)
  }
  syncHomestead(cabin, undefined, 7)
  assert.equal(cabin.children.length, 0)
})
