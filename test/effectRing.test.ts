import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Color, InstancedBufferGeometry } from 'three'
import { EffectRing, effectBuffer } from '../src/effectRing.ts'
import { Gore } from '../src/gore.ts'
import { Blaze, PUFFS } from '../src/blaze.ts'

test('two streams sharing a buffer keep every write across skipped frames, wrap and multiple laps', () => {
  const geo = new InstancedBufferGeometry()
  const main = new EffectRing(7),
    drops = new EffectRing(11, 7)
  const { rows, data, queue } = effectBuffer(geo, 18, ['a', 'b', 'c', 'd'], main, drops)
  const gpu = new Float32Array(data.array.length)
  const changed = new Set<number>()
  for (let f = 0; f < 120; f++) {
    for (let n = 0; n < f % 13; n++) {
      const i = (n % 3 === 0 ? main : drops).take()
      changed.add(i)
      for (const [j, row] of rows.entries()) row.setXYZW(i, f, n, i, j)
    }
    queue()
    if (f % 5 === 1 || f % 5 === 2) continue
    let size = 0
    for (const { start, count } of data.updateRanges) {
      size += count
      gpu.set(data.array.subarray(start, start + count), start)
    }
    assert.equal(size, changed.size * 16)
    assert.deepEqual(gpu, data.array)
    changed.clear()
    data.clearUpdateRanges()
    data.onUploadCallback()
  }
  geo.dispose()
})

test('three rings crossing their boundaries transfer twelve particles and keep the same shader attributes', () => {
  const g = new Gore(),
    b = new Blaze(),
    red = new Color('red')
  const add = (pools: number, drops: number, fire: number) => {
    g.budget = pools
    while (pools-- > 0) g.lay('pool', 1, 1, 1, 0, 1, 2, 20, red)
    while (drops-- > 0) g.land(1, 1, 3, 1, 0.04, red)
    while (fire-- > 0) b.puff(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, red)
    g.step(0.1)
    b.step(0.1)
  }
  add(319, 1919, PUFFS - 1)
  const streams = [g['buffer'].data, b['buffer'].data]
  for (const data of streams) {
    data.clearUpdateRanges()
    data.onUploadCallback()
  }
  add(3, 5, 4)
  assert.equal(
    streams.flatMap((data) => data.updateRanges).reduce((sum, r) => sum + r.count * 4, 0),
    768,
  )
  assert.equal(g.mesh.geometry.instanceCount, 2240)
  assert.equal(b.mesh.geometry.instanceCount, PUFFS)
  assert.equal(b.mesh.geometry.getAttribute('aim').getY(0), 6)
  assert.equal(g.mesh.geometry.getAttribute('sheet').getZ(1), 20)
  g.clear()
  b.clear()
  add(0, 1, 0)
  assert.equal(g.mesh.geometry.getAttribute('sheet').getZ(1), 0)
  assert.equal(b.mesh.visible, false)
  g.dispose()
  b.dispose()
})
