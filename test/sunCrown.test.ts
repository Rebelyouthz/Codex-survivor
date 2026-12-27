import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Mesh, Scene, Vector3 } from 'three'
import { rigFor, SunBody } from '../src/sunBody.ts'
import { jackalStep, sunContact, sunHealth, sunWaves, SUN_EYE } from '../src/sunCombat.ts'
import { contact } from '../src/sunMotion.ts'

test('masked foes replace existing slots without adding enemies or health', () => {
  assert.deepEqual(sunWaves.map((wave) => wave.map(rigFor)), [
    ['cult', 'cult', 'cult'],
    ['priest', 'cult', 'priest', 'cult'],
    ['king', 'cult', 'cult'],
    ['cult', 'priest'],
  ])
  assert.deepEqual(sunWaves.map((wave) => wave.reduce((n, unit) => n + sunHealth[unit], 0)), [204, 360, 666, 180])
  assert.ok(sunWaves.flat().includes('jackal') && sunWaves.flat().includes('oracle'))
})

test('the lunge finishes at contact and the golden ring leaves a safe eye', () => {
  const at = contact('jackal', 'Strike')
  assert.equal(jackalStep(at - 0.3, at), 0)
  assert.ok(jackalStep(at - 0.1, at) > 0)
  assert.equal(jackalStep(at, at), 1)
  assert.equal(jackalStep(1, at), 1)
  assert.equal(sunContact(0, 2.8, false), true)
  assert.equal(sunContact(2.8 * SUN_EYE, 2.8, true), false)
  assert.equal(sunContact(2, 2.8, true), true)
  assert.equal(sunContact(3, 2.8, true), false)
})

for (const unit of ['jackal', 'oracle'] as const) {
  test(unit + ' mask tracks the head through hits, separation and disposal', async (t) => {
    const globals = globalThis as Record<string, unknown>
    for (const [k, v] of Object.entries({ self: globalThis, createImageBitmap: async () => ({}) })) {
      if (k in globals) continue
      globals[k] = v
      t.after(() => { delete globals[k] })
    }
    const data = readFileSync('public/media/sun-' + rigFor(unit) + '.glb')
    const asset = await new GLTFLoader().parseAsync(new Uint8Array(data).buffer, '')
    const actor = new SunBody(asset, unit)
    const scene = new Scene()
    scene.add(actor.root)
    const mask = actor.crown!.root
    assert.ok(mask.parent?.name.endsWith('Head'))
    assert.equal(mask.children.length, 3)
    let disposed = 0
    for (const mesh of mask.children) {
      assert.ok(mesh instanceof Mesh)
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
      mesh.geometry.addEventListener('dispose', () => disposed++)
      mesh.material.addEventListener('dispose', () => disposed++)
    }
    actor.play('Strike', 1)
    actor.update(0.25)
    const before = mask.getWorldPosition(new Vector3())
    actor.react(1, 0.42, false)
    actor.update(0.11)
    assert.ok(before.distanceTo(mask.getWorldPosition(new Vector3())) > 0.002)
    const pose = mask.parent!.quaternion.clone()
    actor.update(0)
    assert.ok(pose.angleTo(mask.parent!.quaternion) < 1e-5)
    const head = mask.getWorldPosition(new Vector3())
    actor.detach('head', scene, 0.8)
    assert.equal(mask.parent, actor.pieces[0].mesh)
    assert.ok(head.distanceTo(mask.getWorldPosition(new Vector3())) < 1e-5)
    actor.play('Fall', 1)
    for (let i = 0; i < 80; i++) actor.update(1 / 60)
    assert.equal(mask.visible, unit === 'jackal')
    assert.ok(mask.getWorldPosition(new Vector3()).toArray().every(Number.isFinite))
    actor.dispose()
    assert.equal(disposed, 6)
    assert.equal(scene.children.length, 0)
  })
}
