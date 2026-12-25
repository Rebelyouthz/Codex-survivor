import test from 'node:test'
import assert from 'node:assert/strict'
import { MeshBasicMaterial } from 'three'
import { RuneView } from '../src/runes.ts'
import type { Pickup } from '../src/combat.ts'

function stone(id: number, rarity = 4) {
  return { id, born: 1, landed: true, rarity, x: id + 1, y: 2, z: 0, rx: 0, ry: 0.2, rz: 0 } as Pickup
}
function frame(view: RuneView, elapsed: number, ...items: Pickup[]) {
  for (const m of view.meshes) m.count = 0
  for (const item of items) view.draw(item, elapsed, 1 / 60)
  view.finish()
}
function setup() {
  const view = new RuneView(new MeshBasicMaterial())
  const [shadow, pool, tablet, decal, beam] = view.meshes
  return { view, shadow, pool, tablet, decal, beam }
}
test('resting stones share their glyph transforms and continue to glow without streaming the same pose or contact', () => {
  const { view, shadow, pool, tablet, decal, beam } = setup()
  frame(view, 0, stone(0))
  assert.equal(decal.instanceMatrix, tablet.instanceMatrix)
  const v = tablet.instanceMatrix.version,
    c = shadow.instanceMatrix.version
  const pulse = decal.instanceColor!.getX(0),
    glow = pool.instanceMatrix.array[0],
    rise = beam.instanceMatrix.array[5]
  frame(view, 0.25, stone(0))
  assert.equal(tablet.instanceMatrix.version, v)
  assert.equal(shadow.instanceMatrix.version, c)
  assert.notEqual(decal.instanceColor!.getX(0), pulse)
  assert.notEqual(pool.instanceMatrix.array[0], glow)
  assert.notEqual(beam.instanceMatrix.array[5], rise)
  view.dispose()
})
test('pickup, culling, magnet motion and slot reuse produce exactly the same geometry as a fresh frame', () => {
  const { view } = setup()
  frame(view, 0, stone(0), stone(1), stone(2))
  frame(view, 0.1)
  const drops = [
    { ...stone(1), x: 1.55 },
    { ...stone(2, 0), z: 0.4, ry: 2, rz: 1, landed: false },
  ]
  const fresh = setup().view
  for (const v of [view, fresh]) {
    for (const m of v.meshes) m.count = 0
    v.shadow(-2, 3, 0.3, 0.2)
    for (const item of drops) v.draw(item, 0.2, 0.4)
    v.finish()
  }
  for (let i = 0; i < view.meshes.length; i++) {
    const a = view.meshes[i],
      b = fresh.meshes[i]
    assert.equal(a.count, b.count)
    assert.deepEqual(a.instanceMatrix.array.slice(0, a.count * 16), b.instanceMatrix.array.slice(0, b.count * 16))
    assert.deepEqual(a.instanceColor!.array.slice(0, a.count * 3), b.instanceColor!.array.slice(0, b.count * 3))
  }
  view.dispose()
  fresh.dispose()
})
test('changes pending through hidden frames are retained until uploaded', () => {
  const { view, tablet } = setup()
  frame(view, 0, stone(0), stone(1), stone(2))
  tablet.instanceMatrix.clearUpdateRanges()
  frame(view, 0.1, stone(0), stone(1), stone(3))
  assert.deepEqual(tablet.instanceMatrix.updateRanges, [{ start: 32, count: 16 }])
  frame(view, 0.2, stone(4), stone(1), stone(3))
  assert.deepEqual(tablet.instanceMatrix.updateRanges, [{ start: 0, count: 48 }])
  view.dispose()
})
