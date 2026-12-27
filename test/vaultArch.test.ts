import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { VaultArch } from '../src/vaultArch.ts'

test('the arch retracts both doors, lights the threshold and resets without allocating new meshes', () => {
  const arch = new VaultArch()
  const leaves = arch.children.filter((child) => child instanceof T.Group)
  const glow = arch.children.filter((child) => child instanceof T.Mesh && child.material.uniforms?.open)
  assert.equal(leaves.length, 2)
  assert.equal(glow.length, 2)
  const children = [...arch.children]
  for (const t of [0, .5, 1, 0]) {
    arch.sync(t, 1/60)
    assert.ok(leaves.every((leaf) => leaf.visible === (t < 1)))
    assert.equal(leaves[0].position.x + leaves[1].position.x, 0)
    if (t) assert.ok(leaves[0].position.x < 0 && leaves[1].position.x > 0)
    assert.ok(glow.every((mesh) => mesh.visible === (t > 0)))
    assert.ok(arch.children.every((child, i) => child === children[i]))
  }
  arch.traverse((child) => {
    if (child instanceof T.Mesh) assert.ok(child.geometry.getAttribute('position').array.every(Number.isFinite))
  })
})
