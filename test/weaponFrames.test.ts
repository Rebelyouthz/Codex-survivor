import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { WeaponGroup, buildGun } from '../src/gunModels.ts'
import { Actors, gunProfiles } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'

test('holstered guns skip child transforms and follow the changed grip on the first frame back', () => {
  const root = new THREE.Group(),
    gun = buildGun('smg', 0.6, 0.1).model.clone()
  assert.ok(gun instanceof WeaponGroup)
  root.add(gun)
  const slide = gun.getObjectByName('action')!
  root.updateMatrixWorld(true)
  let calls = 0
  const refresh = slide.updateMatrix.bind(slide)
  slide.updateMatrix = () => {
    calls++
    refresh()
  }
  gun.visible = false
  for (let i = 0; i < 60; i++) {
    root.position.x = i
    gun.position.y = i / 2
    slide.position.z = -i / 100
    root.updateMatrixWorld(true)
  }
  assert.equal(calls, 0)
  const explicit = slide.getWorldPosition(new THREE.Vector3())
  assert.equal(explicit.x, 59)
  root.position.x = 63
  gun.visible = true
  root.updateMatrixWorld()
  assert.equal(calls, 2)
  assert.deepEqual(slide.matrixWorld, root.matrixWorld.clone().multiply(gun.matrix).multiply(slide.matrix))
})

test('the full equipment rack keeps geometry but only updates active branches', () => {
  const scene = new THREE.Scene()
  const actors = new Actors(scene)
  try {
    const sim = new CombatSim({ primary: 'pistol' })
    actors.sync(sim, 1 / 60)
    const rack = scene.getObjectByName('Liv · equipment')!
    let touched = 0,
      total = 0
    rack.traverse((child) => {
      total++
      const original = child.updateMatrix.bind(child)
      child.updateMatrix = () => {
        touched++
        original()
      }
    })
    scene.updateMatrixWorld(true)
    assert.ok(total > 500)
    assert.ok(touched > 0 && touched < total / 4)
  } finally {
    actors.dispose()
  }
})

test('indexed weapon parts preserve triangle counts, winding data and independent moving pieces', () => {
  // The complete rack before indexing. A missing part must not count as a speedup.
  const expected = {
    flame: 10520,
    nailer: 11812,
    mortar: 7704,
    lantern: 5732,
    censer: 5352,
    sunspike: 7560,
    foldbow: 9704,
    glassgun: 10544,
    harpoon: 7736,
    viper: 7008,
    shard: 7392,
    prism: 7948,
    frost: 7948,
    pistol: 9284,
    shotgun: 19328,
    smg: 16420,
    rifle: 24268,
    machineGun: 14236,
    rocket: 7272,
  }
  for (const id of Object.keys(expected) as (keyof typeof expected)[]) {
    const { length, width } = gunProfiles[id]
    const { model } = buildGun(id, length, width)
    let triangles = 0,
      bytes = 0
    model.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const geometry: THREE.BufferGeometry = o.geometry
      const indices = geometry.index!
      const { position, normal } = geometry.attributes
      assert.equal(position.count, normal.count)
      assert.ok(indices.array.every((n) => n < position.count))
      assert.ok(normal.array.every(Number.isFinite))
      assert.ok(position.array.every(Number.isFinite))
      triangles += indices.count / 3
      bytes += indices.array.byteLength + position.array.byteLength + normal.array.byteLength
      geometry.dispose()
    })
    assert.equal(triangles, expected[id], id)
    assert.ok(bytes < triangles * 72 * 0.45, id)
  }
})
