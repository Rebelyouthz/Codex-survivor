import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { CreatureBatch, Creatures } from '../src/creatures.ts'
import { creatureDepth, HEADER } from '../src/creatureShader.ts'

test('reusing a pose slot keeps the hit history private and sends exactly the current rig, including a tail', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const mover = view['movers'][0]
  const start = HEADER * 4
  mover.palette.fill(-2, 0, start)
  mover.palette.fill(1, start, start + 24 * 12)
  mover.palette.fill(9, start + 24 * 12)

  const short = mover.matrixRows(24)
  assert.equal(short.length, 24 * 12)
  assert.ok(short.every(v => v === 1))
  mover.palette[start] = 4
  assert.equal(mover.matrixRows(24), short)
  assert.equal(short[0], 4)
  const long = mover.matrixRows(27)
  assert.equal(long.length, 27 * 12)
  assert.equal(long[24 * 12], 9)
  assert.deepEqual(mover.matrixRows(24), short)
  assert.equal(mover.palette[start - 1], -2)
})

const scene = new THREE.Scene(), eye = new THREE.PerspectiveCamera(), group = new THREE.Group()
const sun = new THREE.OrthographicCamera(-26, 26, 26, -26, .5, 77)
const training = new THREE.OrthographicCamera(-5, 5, 5, -5)
function batch(open: boolean, close?: CreatureBatch) {
  const depth = creatureDepth({ palette: { value: new THREE.DataTexture() }, clock: { value: 0 } }, 22, open)
  return new CreatureBatch(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial(), depth, 3, 'sample', close)
}

function addresses(b: CreatureBatch) {
  const { geometry } = b.mesh
  return Array.from(geometry.getAttribute('aBase').array.slice(0, geometry.instanceCount))
}

function shadow(b: CreatureBatch, camera: THREE.Camera, width = 1536, height = width) {
  const renderer = { getRenderTarget: () => width ? { width, height } : null } as unknown as THREE.WebGLRenderer
  const mesh = b.mesh, material = mesh.customDepthMaterial!
  const original = addresses(b)
  mesh.onBeforeShadow(renderer, scene, eye, camera, mesh.geometry, material, group)
  const sent = addresses(b)
  mesh.onAfterShadow(renderer, scene, eye, camera, mesh.geometry, material, group)
  assert.deepEqual(addresses(b), original, 'the colour pass retains its original instances')
  return sent
}

for (const open of [false, true]) {
  test((open ? 'cut' : 'whole') + ' bodies cast once per pose and never duplicate their colour draw', () => {
    const near = batch(open), far = batch(open, near)
    for (const address of [0, 108, 500]) near.push(address)
    near.flush()
    far.flush()
    assert.equal(far.mesh.visible, true)
    assert.equal(far.mesh.geometry.instanceCount, 0)
    assert.deepEqual(shadow(near, sun), [])
    assert.deepEqual(shadow(far, sun), [0, 108, 500])
    for (const address of [1200, 1500, 2016]) far.push(address)
    far.flush()
    assert.deepEqual(shadow(far, sun), [1200, 1500, 2016, 0, 108, 500])
    assert.deepEqual(shadow(near, sun), [])
    assert.deepEqual(addresses(near), [0, 108, 500])
    assert.deepEqual(addresses(far), [1200, 1500, 2016])
    assert.equal(!!far.mesh.customDepthMaterial!.defines?.BROKEN, open)
    near.count = 0
    near.flush()
    far.flush()
    assert.deepEqual(shadow(far, sun), [1200, 1500, 2016])
    far.count = 0
    far.flush()
    assert.equal(near.mesh.visible, false)
    assert.equal(far.mesh.visible, false)
    near.dispose()
    far.dispose()
  })
}

test('training-yard, high-density and unknown projections retain their detailed casters', () => {
  const near = batch(false), far = batch(false, near), solo = batch(false)
  near.push(100)
  far.push(200)
  solo.push(300)
  for (const b of [near, far, solo]) b.flush()
  for (const [camera, width, height] of [
    [sun, 2048, 1536], [sun, 1536, 2048], [training, 1024, 1024], [eye, 512, 512], [sun, 0, 0],
  ] as const) {
    assert.deepEqual(shadow(near, camera, width, height), [100])
    assert.deepEqual(shadow(far, camera, width, height), [200])
  }
  assert.deepEqual(shadow(solo, sun), [300])
  for (const b of [near, far, solo]) b.dispose()
})

test('a warden borrowing a regular body keeps its near shadow for that frame only', () => {
  const near = batch(false), far = batch(false, near)
  near.push(101)
  near.push(222, true)
  near.push(303)
  far.push(409)
  near.flush()
  far.flush()
  assert.deepEqual(shadow(near, sun), [101, 222, 303])
  assert.deepEqual(shadow(far, sun), [409])
  near.count = 0
  near.push(101)
  near.flush()
  far.flush()
  assert.deepEqual(shadow(near, sun), [])
  assert.deepEqual(shadow(far, sun), [409, 101])
  near.dispose()
  far.dispose()
})

test('pose addresses stay resident through a stationary duel and a change of shadow detail', () => {
  const near = batch(false), far = batch(false, near)
  const attr = (b: CreatureBatch) => b.mesh.geometry.getAttribute('aBase') as THREE.InstancedBufferAttribute
  const draw = (boss: boolean) => {
    near.count = 0
    near.push(0, boss)
    near.flush()
    far.flush()
    assert.deepEqual(shadow(near, sun), boss ? [0] : [])
    assert.deepEqual(shadow(far, sun), boss ? [] : [0])
  }
  draw(true)
  const versions = [attr(near).version, attr(far).version]
  draw(true)
  draw(false)
  draw(true)
  assert.deepEqual([attr(near).version, attr(far).version], versions)
  near.dispose()
  far.dispose()
})

test('shadows and colours retain every pending address across culling, reorder and level changes', () => {
  const near = batch(true), far = batch(true, near)
  const gpu = (b: CreatureBatch) => {
    const attr = b.mesh.geometry.getAttribute('aBase') as THREE.InstancedBufferAttribute
    const copy = new Float32Array(attr.count)
    return (expected: readonly number[]) => {
      for (const { start, count } of attr.updateRanges) copy.set(attr.array.subarray(start, start + count), start)
      attr.clearUpdateRanges()
      assert.deepEqual(Array.from(copy.slice(0, expected.length)), expected)
    }
  }
  const front = gpu(near), back = gpu(far)
  const frame = (close: number[], distant: number[], render = true) => {
    near.count = far.count = 0
    close.forEach(value => near.push(value))
    distant.forEach(value => far.push(value))
    near.flush()
    far.flush()
    if (!render) return
    assert.deepEqual(addresses(near), close)
    assert.deepEqual(addresses(far), distant)
    front(close)
    back([...distant, ...close])
  }
  frame([0, 96, 192], [288, 384, 480])
  frame([96, 0, 576], [384, 288, 672], false)
  frame([], [], false)
  frame([0], [288]) // first slots change again while the old tails are still pending
  frame([0, 96, 576], [288, 384, 672])
  frame([288], [0, 576]) // LOD swap, deaths and a shorter shadow tail
  frame([], [0])
  frame([0], [])
  near.dispose()
  far.dispose()
})
