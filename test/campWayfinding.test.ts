import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { PLOTS, doorstep, keepOut, RELIQUARY_SPOT } from '../src/campLayout.ts'
import { atDeparture, DEPARTURE, departureDial } from '../src/campDeparture.ts'
import { signPosition } from '../src/campWayfinding.ts'

test('the compass and its interaction circle are clear of every live and planned doorstep', () => {
  const { x, y, reach } = DEPARTURE
  const sites = Object.keys(PLOTS).map(k => doorstep(k as keyof typeof PLOTS))
  sites.push(doorstep('hearth'), [-4.73, -0.29], [-5.309, 4.227], [-2.452, 5.508], [4.501, 4.308])
  for (const [a, b] of sites) assert.ok(Math.hypot(x - a, y - b) > reach + 2.05)
  assert.ok(Math.hypot(x - RELIQUARY_SPOT.x, y - RELIQUARY_SPOT.y) > reach + 1.35)
  assert.ok(atDeparture({ x, y }))
  assert.ok(!atDeparture({ x, y: y + reach + 0.001 }))
  for (let i = 0; i < 120; i++) {
    const a = i * Math.PI / 60
    const point = { x: x + reach * Math.sin(a), y: y + reach * Math.cos(a) }
    const original = { ...point }
    keepOut(point, () => 4)
    assert.deepEqual(point, original)
  }
})

test('the walkable compass has just two draws, no shadow casters, and upward-facing facets', () => {
  const dial = departureDial()
  assert.equal(dial.children.length, 2)
  assert.equal(dial.position.x, DEPARTURE.x)
  assert.equal(dial.position.z, DEPARTURE.y)
  for (const mesh of dial.children) {
    assert.ok(mesh instanceof T.Mesh)
    assert.equal(mesh.castShadow, false)
    const g = mesh.geometry
    assert.ok(g.index.count / 3 < 800)
    if (!g.attributes.normal) g.computeVertexNormals()
    for (let i = 0; i < g.attributes.position.count; i++) {
      assert.ok(g.attributes.position.getY(i) < 0.07)
      assert.ok(g.attributes.normal.getY(i) > 0)
    }
  }
})

test('the deployment sign is visible and clear of Liv from the hearth in both camera shots', () => {
  const pos = new T.Vector3(), hero = { x: 0, y: 1.6 }
  for (const [w, h] of [[1366, 768], [1920, 1080], [852, 393], [844, 390], [640, 360], [568, 320], [390, 844], [375, 667], [320, 568]]) {
    const camera = new T.PerspectiveCamera(54, w/h, 0.1, 160)
    for (const zoom of [16.8, 9.1 + 3.3 * (1 - T.MathUtils.smoothstep(w/h, 0.49, 1.03))]) {
      camera.position.set(0, zoom, 1.6 + zoom * 0.56)
      camera.lookAt(0, 0, 1.6)
      camera.updateMatrixWorld()
      assert.ok(signPosition(camera, w, h, hero, DEPARTURE, pos), w + ' x ' + h)
      assert.ok(pos.x >= 80 && pos.x <= w - 80 && pos.y >= 140 && pos.y <= h - 110)
      const meter = new T.Vector3(0, 2.25, 1.6).project(camera)
      assert.ok(Math.abs(pos.x - w / 2) > 114 || Math.abs(pos.y - (1 - meter.y) * h / 2) > 30)
    }
  }
})
