import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Mesh, Scene, Vector3 } from 'three'
import { roles, guardians, moves, SunBody } from '../src/sunBody.ts'
import { guiseOf, guises } from '../src/bestiary.ts'

test('the Weaver keeps its own body while the rest of the plain waves use the route cast', () => {
  for (let stage = 1; stage <= 4; stage++) {
    for (const type of ['wing', 'brute', 'seer', 'shooter', 'grunt'] as const)
      assert.ok(guises(type, false, stage).length > 0)
    assert.equal(guiseOf('ram', false, stage, 7), undefined)
  }
})

for (const role of [...roles,...guardians])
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
    if (role === 'ibis' || role === 'sobek') {
      const take = a.actions.get('Strike')!.getClip()
      assert.equal(take, b.actions.get('Strike')!.getClip())
      assert.ok(take.duration > 3 && take.duration < 3.6)
      assert.ok(asset.animations.find(clip => clip.name === 'Strike')!.duration > 7)
    }
    if (role === 'warden') {
      const hips = a.mesh.skeleton.bones.find(bone => bone.name.endsWith('Hips'))!
      a.play('Fall', 1, 0)
      a.update(.04)
      assert.ok(Math.hypot(hips.position.x, hips.position.z) < .15)
    }
    assert.equal(a.parts.length, 6)
    assert.equal(a.blade.parent, a.grip)
    assert.equal(a.blade.children.length,3)
    let triangles=0
    for(const mesh of a.blade.children){
      assert.ok(mesh instanceof Mesh && mesh.castShadow)
      triangles+=mesh.geometry.index!.count/3
    }
    if (role === 'cult' || role === 'priest' || role === 'king') assert.equal(triangles,{cult:372,priest:2208,king:952}[role])
    else assert.ok(triangles>300 && data.length<3_000_000)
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
    b.root.position.set(1.7, -0.31, 2.1)
    b.root.rotation.y = 0.73
    b.play('Strike', 1, 0.04)
    b.update(0.31)
    b.detach('right', scene, 0.2)
    const cut = b.pieces[0]!.mesh,
      piece = cut.geometry,
      dataIn = b.mesh.geometry
    const group = dataIn.groups[b.parts.indexOf('right')]!
    assert.equal(piece.attributes.position.count, group.count)
    const actual = new Vector3(),
      expected = new Vector3()
    for (let i = 0; i < group.count; i++) {
      const index = dataIn.index!.getX(group.start + i)
      b.mesh.getVertexPosition(index, expected).applyMatrix4(b.mesh.matrixWorld)
      actual.fromBufferAttribute(piece.attributes.position, i)
      assert.ok(piece.boundingSphere!.containsPoint(actual))
      assert.ok(actual.add(cut.position).distanceTo(expected) < 0.00001)
      assert.equal(piece.attributes.uv.getX(i), Math.fround(dataIn.attributes.uv.getX(index)))
      assert.equal(piece.attributes.uv.getY(i), Math.fround(dataIn.attributes.uv.getY(index)))
    }
    const reference = piece.clone()
    reference.computeVertexNormals()
    for (let i = 0; i < group.count; i++) {
      actual.fromBufferAttribute(piece.attributes.normal, i)
      expected.fromBufferAttribute(reference.attributes.normal, i)
      assert.ok(actual.distanceTo(expected) < 0.002)
    }
    reference.dispose()
    b.detach('right', scene, 0.3)
    assert.equal(b.pieces.length, 1)
    assert.equal(b.blade.parent, b.pieces[0].mesh)
    assert.ok(b.materials.some((m) => !m.visible))
    assert.ok(a.materials.every((m) => m.visible === (role !== 'priest')))
    b.update(1 / 60)
    assert.ok(b.pieces[0].mesh.position.toArray().every(Number.isFinite))
  })

import { sunKit, sunDeath, finishInput, SunFinishWindow, sunSteps } from '../src/sunCombat.ts'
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

test('Giza poses once on ordinary 60 Hz frames and keeps all elapsed time after a missed frame', () => {
  for (const ms of [0, 8.33, 16.6, 16.67, 16.7, 17, 18, 33.4, 50, 90]) {
    const steps = sunSteps(ms / 1000)
    if (ms === 0) assert.equal(steps, 0)
    else {
      assert.equal(steps, Math.ceil(ms / 17))
      assert.ok(ms / steps <= 17)
    }
  }
})

test('the Sun Gate waits for release and keeps the first short tap through the camera cut', () => {
  for (const [key, move] of [['KeyJ', 'blade'], ['KeyF', 'blade'], ['KeyK', 'shot']]) {
    const prompt = new SunFinishWindow()
    const before = prompt.left
    for (let i = 0; i < 250; i++) {
      prompt.press(key)
      assert.equal(prompt.tick(1 / 60, true, false), undefined)
    }
    assert.equal(prompt.left, before)
    prompt.tick(1 / 60, false, false)
    prompt.press('Space')
    prompt.press(key)
    prompt.press(key === 'KeyK' ? 'KeyJ' : 'KeyK')
    for (let i = 0; i < 21; i++) assert.equal(prompt.tick(1 / 60, false, false), undefined)
    assert.equal(prompt.tick(1 / 60, false, false), move)
  }
})

test('blurring clears the queued choice, a miss resets both moves and a last-frame input still lands', () => {
  const prompt = new SunFinishWindow()
  prompt.tick(0.1, false, false)
  prompt.press('KeyK')
  prompt.blur()
  while (prompt.left > 0.02) assert.equal(prompt.tick(1 / 60, false, false), undefined)
  assert.equal(prompt.tick(0.03, false, false), 'miss')
  assert.equal(prompt.armed, false)
  assert.ok(prompt.retrying)
  while (prompt.left > 0.02) assert.equal(prompt.tick(1 / 60, false, false), undefined)
  assert.equal(prompt.tick(0.03, true, false), 'blade')
})
