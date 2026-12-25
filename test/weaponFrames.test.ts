import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { WeaponGroup, buildGun } from '../src/gunModels.ts'
import { Actors } from '../src/actors.ts'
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
