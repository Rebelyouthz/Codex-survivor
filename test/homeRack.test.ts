import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { PLOTS, doorstep } from '../src/campLayout.ts'
import type { WeaponId } from '../src/combat.ts'
import { schoolIds } from '../src/discipline.ts'
import { Surface } from '../src/fittings.ts'
import { homeRack } from '../src/homeRack.ts'
import type { WeaponDisplay } from '../src/discipline.ts'
import { restoreHomestead, rooms } from '../src/homestead.ts'
import { syncHomestead } from '../src/homesteadWorld.ts'

const blade: WeaponDisplay = { weapon: 'katana', gilded: false }

test('a change swaps only the furnishings, keeping the pennant and reusing both existing draw calls', () => {
  const cabin = new T.Group(),
    original = new T.Group()
  cabin.add(original)
  const home = restoreHomestead({ nights: 20, ranks: { oven: 4, garden: 4, loft: 4, beacon: 4 } }, 20, true)
  const batches = () => cabin.children[1].children as T.Mesh<T.BufferGeometry, T.Material>[]
  const sizes = () => batches().map(mesh => mesh.geometry.index!.count)
  syncHomestead(cabin, undefined, 6, blade)
  assert.equal(cabin.children.length, 1)
  syncHomestead(cabin, home, 6)
  const initial = cabin.children[1],
    before = sizes()
  syncHomestead(cabin, home, 6, { weapon: 'constructor' as WeaponId, gilded: true })
  assert.equal(cabin.children[1], initial)
  syncHomestead(cabin, home, 6, blade)
  const silver = cabin.children[1]
  assert.equal(batches().length, 2)
  assert.ok(sizes().every((n, i) => n > before[i]))
  let disposals = 0
  for (const mesh of batches()) {
    mesh.geometry.addEventListener('dispose', () => disposals++)
    mesh.material.addEventListener('dispose', () => disposals++)
  }
  syncHomestead(cabin, structuredClone(home), 6, { ...blade })
  assert.equal(cabin.children[1], silver)
  assert.equal(disposals, 0)
  syncHomestead(cabin, home, 6, { ...blade, gilded: true })
  assert.equal(disposals, 4)
  assert.equal(silver.parent, null)
  const gold = cabin.children[1]
  syncHomestead(cabin, home, 6, { weapon: 'rifle', gilded: true })
  assert.equal(gold.parent, null)
  assert.equal(batches().length, 2)
  syncHomestead(cabin, home, 6)
  assert.deepEqual(sizes(), before)
  syncHomestead(cabin)
  assert.deepEqual(cabin.children, [original])
})

test('an otherwise empty house needs one batch, existing partial rooms add none for the relief', () => {
  const cabin = new T.Group()
  const empty = restoreHomestead({}, 0, true)
  syncHomestead(cabin, empty, undefined, blade)
  assert.equal(cabin.children[0].children.length, 1)
  syncHomestead(cabin, empty)
  assert.equal(cabin.children.length, 0)
  for (const room of rooms)
    for (let rank = 1; rank <= 4; rank++) {
      const home = restoreHomestead({ nights: 20, ranks: { [room]: rank } }, 20, true)
      syncHomestead(cabin, home)
      const draws: number = cabin.children[0].children.length
      syncHomestead(cabin, home, undefined, { weapon: 'pistol', gilded: true })
      assert.equal(cabin.children[0].children.length, draws, room + ' ' + rank)
    }
  syncHomestead(cabin)
})

function cast(weapon: WeaponId, gilded: boolean) {
  const body = new Surface(),
    glints = new Surface(),
    root = new T.Group()
  homeRack(body, glints, { weapon, gilded })
  body.attach(root)
  glints.attach(root, true)
  return root.children as T.Mesh<T.BufferGeometry, T.Material>[]
}

test('every mastery has its own solid die in both finishes with head clearance and a small geometry budget', () => {
  const p = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3()
  for (const gilded of [true, false]) {
    const unique = new Set<string>()
    for (const weapon of schoolIds) {
      const parts = cast(weapon, gilded)
      assert.equal(parts.length, 2)
      // Compare just the metal, independent of the enamel colour.
      unique.add(Array.from(parts[0].geometry.attributes.position.array).join())
      let triangles = 0,
        bytes = 0
      for (const { geometry, material } of parts) {
        const { position, normal, color } = geometry.attributes
        const index = geometry.index!
        bytes += position.array.byteLength + normal.array.byteLength + color.array.byteLength + index.array.byteLength
        triangles += index.count / 3
        for (let i = 0; i < position.count; i++) {
          p.fromBufferAttribute(position, i)
          assert.ok(p.x >= -3.1 && p.x <= -1.9 && p.y > 1.75 && p.y < 3 && p.z > 0.32 && p.z < 1.68, weapon)
          if (p.x < -2.25) assert.ok(p.y > 1.91, weapon)
          assert.ok(Math.abs(p.fromBufferAttribute(normal, i).lengthSq() - 1) < 0.001, weapon)
        }
        for (let i = 0; i < index.count; i += 3) {
          p.fromBufferAttribute(position, index.getX(i))
          a.fromBufferAttribute(position, index.getX(i + 1)).sub(p)
          b.fromBufferAttribute(position, index.getX(i + 2)).sub(p)
          assert.ok(a.cross(b).lengthSq() > 1e-18, weapon + ' · degenerate triangle')
        }
        geometry.dispose()
        material.dispose()
      }
      assert.ok(triangles < 660 && bytes < 49152, weapon)
    }
    assert.equal(unique.size, schoolIds.length)
  }
})

test('the blade, barrel and bow themselves are visible at the normal Cabin approach in either orientation', () => {
  const [x, z] = doorstep('home')
  const plot = PLOTS.home
  const toWorld = new T.Matrix4().makeRotationY(-plot.angle).setPosition(plot.x, 0, plot.z)
  const point = new T.Vector3()
  for (const [w, h, height] of [
    [390, 844, 12.4],
    [844, 390, 9.1],
  ]) {
    const lens = new T.PerspectiveCamera(54, w / h, 0.1, 160)
    lens.position.set(x, height, z + height * 0.56)
    lens.lookAt(x, 0, z)
    lens.updateMatrixWorld()
    for (const id of ['katana', 'pistol', 'rifle', 'longbow'] as const) {
      const parts = cast(id, true)
      const { position } = parts[0].geometry.attributes
      const screen = new T.Box2()
      for (let i = 0; i < position.count; i++) {
        point.fromBufferAttribute(position, i)
        // Sample only the raised metal face, excluding frame and fittings.
        const depth = -Math.cos(0.812) * (point.x + 2.756) + Math.sin(0.812) * (point.y - 2.242)
        if (Math.abs(depth - 0.081 * 0.64) > 1e-5) continue
        point.applyMatrix4(toWorld).project(lens)
        assert.ok(Math.abs(point.x) < 0.94 && Math.abs(point.y) < 0.94)
        screen.expandByPoint(new T.Vector2(w * 0.5 * point.x, h * 0.5 * point.y))
      }
      const span = screen.getSize(new T.Vector2())
      assert.ok(Math.min(span.x, span.y) >= (w === 390 ? 36 : 25), id)
      for (const { geometry, material } of parts) {
        geometry.dispose()
        material.dispose()
      }
    }
  }
})
