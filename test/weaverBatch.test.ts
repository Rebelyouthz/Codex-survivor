import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import * as THREE from 'three'
import { WeaverBatch } from '../src/weaverBatch.ts'

function brood(capacity: number) {
  const geometry = new THREE.BoxGeometry()
  const count = geometry.attributes.position.count * 4
  const weights = new Float32Array(count)
  const indices = new Uint16Array(count)
  for (let i = 0; i < count; i += 4) {
    weights[i] = 0.25
    weights[i + 1] = 0.75
    indices[i + 1] = 31
  }
  geometry.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4))
  geometry.setAttribute('skinIndex', new THREE.BufferAttribute(indices, 4))
  return new WeaverBatch(geometry, new THREE.Texture(), capacity)
}

test('one draw keeps independent skin rows and signed reactions across the palette boundary', (t) => {
  const batch = brood(17)
  t.after(() => batch.dispose())
  const pose = Array.from({ length: 32 }, () => new THREE.Matrix4())
  const tint = new THREE.Color(-0.75, 0.5, 0.25)
  const texture = batch['palette']
  const stride = 4 + 32 * 12
  batch.begin()
  for (let i = 0; i < 17; i++) {
    pose[0].makeTranslation(i, 2, 3)
    pose[31].set(1, 2, 3, i, 4, 5, 6, i + 1, 7, 8, 9, i + 2, 0, 0, 0, 1)
    assert.ok(batch.add(pose, tint))
    tint.b += 0.25
  }
  assert.equal(batch.add(pose, tint), false)
  batch.finish()
  assert.equal(batch.mesh.visible, true)
  assert.equal(batch.mesh.count, 17)
  assert.equal(batch.mesh.frustumCulled, false)
  const data = batch['pixels']
  const last = 16 * stride
  assert.deepEqual([...data.slice(0, 3)], [-0.75, 0.5, 0.25])
  assert.deepEqual([...data.slice(last, last + 3)], [-0.75, 0.5, 4.25])
  assert.deepEqual([...data.slice(last + 4, last + 16)], [1, 0, 0, 16, 0, 1, 0, 2, 0, 0, 1, 3])
  assert.deepEqual([...data.slice(last + stride - 12, last + stride)], [1, 2, 3, 16, 4, 5, 6, 17, 7, 8, 9, 18])
  assert.deepEqual(texture.updateRanges, [
    { start: 0, count: last },
    { start: last, count: stride },
  ])
  const firstRange = texture.updateRanges[0]
  batch.begin()
  batch.add(pose, tint)
  batch.finish()
  assert.equal(texture.updateRanges[0], firstRange)
  assert.deepEqual(texture.updateRanges, [{ start: 0, count: stride }])
  const version = texture.version
  batch.begin()
  batch.finish()
  assert.equal(batch.mesh.count, 0)
  assert.equal(batch.mesh.visible, false)
  assert.equal(texture.version, version)
  assert.equal(texture.updateRanges.length, 0)
})

test('lit and shadow passes share a pose and the brood releases its resources on removal', () => {
  const batch = brood(1)
  const mesh = batch.mesh
  new THREE.Scene().add(mesh)
  const depth = mesh.customDepthMaterial!
  const resources: { addEventListener(name: 'dispose', release: () => void): void }[] = [
    mesh,
    mesh.material,
    mesh.material.map!,
    mesh.geometry,
    depth,
    batch['palette'],
  ]
  let freed = 0
  try {
    assert.ok(mesh.castShadow && mesh.receiveShadow)
    for (const [material, source] of [
      [mesh.material, THREE.ShaderLib.lambert],
      [depth, THREE.ShaderLib.depth],
    ] as const) {
      const shader = { ...source, uniforms: {} } as Parameters<THREE.Material['onBeforeCompile']>[0]
      material.onBeforeCompile(shader, {} as THREE.WebGLRenderer)
      assert.equal(shader.uniforms.weaverPalette.value, batch['palette'])
      assert.match(shader.vertexShader, /transformed = vec4\(transformed, 1\.\) \* pose/)
      if (material === mesh.material)
        assert.match(shader.vertexShader, /objectNormal = vec4\(objectNormal, 0\.\) \* pose/)
    }
    for (const item of resources) item.addEventListener('dispose', () => freed++)
  } finally {
    batch.dispose()
  }
  assert.equal(mesh.parent, null)
  assert.equal(freed, resources.length)
})
