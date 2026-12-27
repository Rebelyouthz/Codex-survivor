import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { World } from '../src/world.ts'

test('campaign floor shaders distinguish sectors sharing sand, ice or stone', () => {
  const scene = new THREE.Scene(), world = new World(scene)
  const keys = new Set<string>()
  for (const [site, phase] of [
    ['quarry', 2], ['vault', 3], ['hollow', 3], ['gobekli', 1],
    ['desert', 2], ['desert', 3], ['antarctica', 1], ['antarctica', 2],
  ] as const) {
    world.setBiome(site, 29, phase)
    const ground = scene.getObjectByName('terrain')
    assert.ok(ground instanceof THREE.Mesh)
    const key = ground.material.customProgramCacheKey()
    assert.ok(!keys.has(key), site + phase)
    keys.add(key)
  }
  world.dispose()
})

test('portals stay blocked offscreen and visible stones, tints and lamps survive camera pans', () => {
  const scene = new THREE.Scene(), world = new World(scene)
  world.setBiome('salisbury', 73)
  const site = scene.getObjectByName('landmarks')!
  const meshes = site.children.filter((piece): piece is THREE.InstancedMesh => piece instanceof THREE.InstancedMesh)
  const initial = meshes.reduce((n, mesh) => n + mesh.count, 0)
  const snapshot = () => meshes.map(mesh => ({
    seats: mesh.instanceMatrix.array.slice(0, mesh.count * 16),
    tints: mesh.instanceColor!.array.slice(0, mesh.count * 3),
  }))
  const camera = new THREE.PerspectiveCamera(54, 390/844, .1, 150)
  function pan(x: number, z: number) {
    camera.position.set(x, 12, z+7)
    camera.lookAt(x, 0, z)
    camera.updateMatrixWorld()
    world.fitView(camera)
  }
  pan(-25, -13)
  assert.ok(meshes.reduce((n, mesh) => n + mesh.count, 0) < initial / 2)
  const visible = snapshot()
  // First query is after trimming, addressing the opposite doorway.
  assert.equal(world.open(20, 23, .2), false)
  pan(20, 23)
  assert.notDeepEqual(snapshot(), visible)
  assert.equal(world.open(20, 23, .2), false)
  assert.equal(world.open(-25, -13, .2), false)
  pan(-25, -13)
  assert.deepEqual(snapshot(), visible)
  world.dispose()
})
