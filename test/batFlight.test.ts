import assert from 'node:assert/strict'
import test from 'node:test'
import * as THREE from 'three'
import { readFileSync } from 'node:fs'
import { GoldBat } from '../src/goldBat.ts'

test('Meshy bat LODs keep both wings separable and both texture atlases embedded', () => {
  for (const [file, task] of [
    ['sable-devil', '01a2c053-7935-702e-aa78-68454997b89f'],
    ['gold-bat', '01a2c053-81a5-773f-b888-6bf2a65ad1f7'],
  ]) {
    let source: string | undefined
    for (const small of [false, true]) {
      const buf = readFileSync(new URL('../public/media/' + file + (small ? '.small' : '') + '.glb', import.meta.url))
      const n = buf.readUInt32LE(12)
      const gltf = JSON.parse(buf.subarray(20, 20 + n).toString())
      assert.equal(gltf.asset.extras.meshyTask, task)
      source ??= gltf.asset.extras.sourceSHA256
      assert.equal(gltf.asset.extras.sourceSHA256, source)
      const offset = (view: number) => 28 + n + (gltf.bufferViews[view].byteOffset ?? 0)
      const tex = offset(gltf.images[0].bufferView)
      assert.equal(buf.toString('ascii', tex + 8, tex + 12), 'WEBP')
      const mesh = gltf.meshes[0].primitives[0]
      const attribute = (name: string) => offset(gltf.accessors[mesh.attributes[name]].bufferView)
      const pos = attribute('POSITION')
      const bat = attribute('_BAT')
      const { count, bufferView } = gltf.accessors[mesh.indices]
      assert.ok(count / 3 <= (small ? 2950 : 4700))
      const part = (i: number) => {
        const index = buf.readUInt16LE(offset(bufferView) + i * 2)
        return buf.readFloatLE(bat + index * 16) === 1 ? Math.sign(buf.readFloatLE(pos + index * 12)) : 0
      }
      const parts = new Set<number>()
      for (let i = 0; i < count; i += 3) {
        // After a tear no triangle may stretch from the torso to a free wing.
        assert.equal(part(i), part(i + 1))
        assert.equal(part(i), part(i + 2))
        parts.add(part(i))
      }
      assert.deepEqual(parts, new Set([0, 1, -1]))
    }
  }
})

test('the treasure bat follows simulation axes, banks through turns and clears its wake between visits', () => {
  const bat = new GoldBat()
  const scene = new THREE.Scene()
  scene.add(bat.mesh)
  const pose = new THREE.Matrix4()
  const flecks = bat.mesh.children[0] as THREE.InstancedMesh
  assert.equal(bat.mesh.visible, false)
  bat.update(4, -7, 2, Math.PI / 2, 1, 4, true)
  bat.mesh.getMatrixAt(0, pose)
  const at = new THREE.Vector3().setFromMatrixPosition(pose)
  assert.deepEqual([at.x, at.z], [4, -7])
  assert.ok(Math.abs(at.y - 2) <= 0.043) // Counter-motion of the body on each stroke.
  assert.ok(new THREE.Vector3(0, 0, 1).transformDirection(pose).x > 0.97)
  assert.equal(flecks.count, 0)
  for (let i = 1; i < 80; i++) bat.update(4 + i / 5, -7, 2, Math.PI / 2 + i * 0.02, 1 + i / 20, 4, true)
  bat.mesh.getMatrixAt(0, pose)
  assert.ok(pose.elements[1] < -0.02)
  assert.ok(flecks.count > 0 && flecks.count <= flecks.instanceMatrix.count)
  bat.update(20, -7, 2, 0, 5, 0, false)
  assert.equal(bat.mesh.visible, false)
  bat.update(-10, -5, 2, 0, 5.01, 4, true)
  assert.equal(flecks.count, 0)
  bat.dispose()
  assert.equal(scene.children.length, 0)
})

test('airspeed changes cadence continuously across frame rates', () => {
  const bat = new GoldBat()
  function phase(speed: number, fps: number) {
    for (let i = 0; i <= fps; i++) bat.update((i * speed) / fps, 0, 2, 0, i / fps, speed, true)
    return bat.mesh.geometry.getAttribute('motion').getX(0)
  }
  assert.ok(phase(3.5, 60) > phase(6, 60))
  assert.ok(Math.abs(phase(5, 30) - phase(5, 120)) < 0.001)
  bat.dispose()
})
