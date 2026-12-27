import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { World } from '../src/world.ts'
import { weatherGround } from '../src/terrain.ts'

test('the ring seats its uprights in existing terrain colours and leaves the rest of the field untouched', t => {
  function field(side: boolean) {
    const scene = new THREE.Scene(), world = new World(scene)
    t.after(() => world.dispose())
    world.setBiome('salisbury', 47, 1, 31, side)
    return (scene.getObjectByName('terrain') as THREE.Mesh).geometry.attributes
  }
  const main = field(false), plain = field(true)
  assert.deepEqual(main.position.array, plain.position.array)
  assert.deepEqual(Object.keys(main), Object.keys(plain))
  let foot = 0, touched = 0
  for (let i = 0; i < main.position.count; i++) {
    const x = main.position.getX(i), z = main.position.getZ(i)
    const ratio = main.color.getY(i) / plain.color.getY(i)
    assert.ok(ratio > 0 && ratio <= 1)
    if (Math.hypot(x, z) > 12) assert.equal(ratio, 1)
    if (ratio < 1) touched++
    // Upright number one in the outer ring. No detached stamp at the lintels.
    if (Math.hypot(x - 10 * Math.cos(Math.PI / 15), z - 10 * Math.sin(Math.PI / 15)) < .61 && ratio < .75) foot++
  }
  assert.ok(foot > 0)
  assert.ok(touched < main.position.count * .02)
})

test('the ground reuses the built-in colour map instead of a second grain lookup', () => {
  for (const surface of ['rain', 'grass', 'sand', 'snow', 'leaf', 'flood'] as const) {
    const material = new THREE.MeshStandardMaterial()
    weatherGround(material, surface, { value: 0 })
    const shader = { ...THREE.ShaderLib.standard, uniforms: {} }
    material.onBeforeCompile(shader as Parameters<typeof material.onBeforeCompile>[0], {} as THREE.WebGLRenderer)
    assert.match(shader.fragmentShader, /sampledDiffuseColor\.r/)
    assert.doesNotMatch(shader.fragmentShader, /texture2D\(\s*map\s*,/)
    assert.ok(shader.fragmentShader.indexOf('#include <map_fragment>') < shader.fragmentShader.indexOf('sampledDiffuseColor.r'))
    material.dispose()
  }
})
