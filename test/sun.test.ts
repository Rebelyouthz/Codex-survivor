import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Scene, Vector3 } from 'three'
import { roles, moves, SunBody } from '../src/sunBody.ts'
import { guises } from '../src/bestiary.ts'

test('the plain waves use bestiary bodies on all four routes', () => {
  for (let stage = 1; stage <= 4; stage++)
    for (const type of ['wing', 'ram', 'brute', 'seer', 'shooter', 'grunt'] as const)
      assert.ok(guises(type, false, stage).length > 0)
})

for (const role of roles)
  test(role + ' has six playable clips, a tracked weapon and independent damage zones', async (t) => {
    const globals = globalThis as Record<string, unknown>
    for (const [k, v] of Object.entries({ self: globalThis, createImageBitmap: async () => ({}) })) {
      if (k in globals) continue
      globals[k] = v
      t.after(() => {
        delete globals[k]
      })
    }
    const data = readFileSync('public/media/sun-' + role + '.glb')
    const asset = await new GLTFLoader().parseAsync(new Uint8Array(data).buffer, '')
    const a = new SunBody(asset, role),
      b = new SunBody(asset, role),
      scene = new Scene()
    scene.add(a.root, b.root)
    t.after(() => {
      a.dispose()
      b.dispose()
    })
    assert.equal(a.parts.length, 6)
    assert.equal(a.blade.parent, a.grip)
    assert.equal(
      a.mesh.geometry.groups.reduce((n, g) => n + g.count, 0),
      a.mesh.geometry.index!.count,
    )
    for (const name of moves) {
      a.play(name, 1, 0.04)
      a.update(0.14)
      const hand = a.grip.getWorldPosition(new Vector3())
      a.update(0.53)
      assert.ok(hand.distanceTo(a.grip.getWorldPosition(new Vector3())) > 0.01, name)
    }
    // A fallen enemy drops its weapon. A fresh enemy can lose its grip with the arm.
    for (let i = 0; i < 80; i++) a.update(1 / 60)
    assert.equal(a.blade.parent, scene)
    assert.ok(a.blade.position.y > 0 && a.blade.position.y < 0.4)
    assert.ok(Math.abs(new Vector3(0, 1, 0).applyQuaternion(a.blade.quaternion).y) < 0.01)
    b.detach('right', scene, 0.2)
    b.detach('right', scene, 0.3)
    assert.equal(b.pieces.length, 1)
    assert.equal(b.blade.parent, b.pieces[0].mesh)
    assert.ok(b.materials.some((m) => !m.visible))
    assert.ok(a.materials.every((m) => m.visible === (role !== 'priest')))
    b.update(1 / 60)
    assert.ok(b.pieces[0].mesh.position.toArray().every(Number.isFinite))
  })

import { sunKit, sunDeath, finishInput } from '../src/sunCombat.ts'
test('the finisher needs a fresh action and cannot trap the player', () => {
  assert.equal(finishInput(0.2, true, true, false), undefined)
  assert.equal(finishInput(1, false, false, true), undefined)
  assert.equal(finishInput(1, true, true, false), 'blade')
  assert.equal(finishInput(1, true, false, true), 'shot')
  assert.equal(finishInput(4, false, false, false), 'miss')
})

test('the expedition keeps weapon mechanics and elemental death responses distinct', () => {
  const shotgun = sunKit({ starter: 'shotgun' })
  assert.ok(shotgun.damage(true, false, 2) > shotgun.damage(true, false, 9))
  assert.ok(shotgun.secondary(3, 0.999, 1) > 0)
  assert.equal(shotgun.secondary(3, 0, 1), 0)
  assert.equal(sunKit({ starter: 'pistol' }).secondary(3, 0.999, 1), 0)
  assert.ok(sunKit({ starter: 'storm' }).secondary(3, 0, 1) > 0)
  for (const element of ['ice', 'fire', 'electric', 'physical'] as const) {
    const load = sunKit({ starter: 'pistol', ammo: element })
    const plan = sunDeath(load.gun, load.element, 0, 0.2, 0, false, 3, 121)
    assert.equal(!!plan.frost, element === 'ice')
    assert.equal(!!plan.char, element === 'fire')
    assert.equal(!!plan.shock, element === 'electric')
  }
})
