import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { buildStructure } from '../src/campBuildings.ts'
import { PLOTS } from '../src/campLayout.ts'

function pieces(name: keyof typeof PLOTS | 'hearth', stage: number) {
  const plot = name === 'hearth' ? undefined : PLOTS[name]
  const { group } = buildStructure(name, stage, plot?.width, plot?.depth)
  return group.children.filter((piece): piece is THREE.Mesh =>
    piece instanceof THREE.Mesh && !piece.userData.live)
}

test('the completed buildings fit their original merged material and triangle budgets', () => {
  for (const [site, draws, triangles] of [
    ['forge', 3, 22562], ['home', 4, 13764], ['questboard', 4, 15424],
    ['stash', 4, 8844], ['hearth', 4, 8962],
  ] as const) {
    const parts = pieces(site, 4)
    assert.ok(new Set(parts.map(p => p.material)).size <= draws, site)
    assert.ok(parts.reduce((sum,p) => sum + p.geometry.attributes.position.count / 3, 0) <= triangles, site)
    for (const { geometry } of parts) {
      assert.equal(geometry.index, null)
      for (const key of ['normal', 'uv', 'color']) {
        const a = geometry.attributes[key]
        assert.equal(a.count, geometry.attributes.position.count)
        assert.ok(a.array.every(Number.isFinite), site + ' ' + key)
      }
    }
  }
})

test('the western window keeps a single pane and an outward facing frame across upgrades', () => {
  for (const [site, stage, z] of [['home', 4, 0], ['questboard', 3, -.1]] as const) {
    for (const built of [stage - 1, stage]) {
      const wall = -PLOTS[site].width / 2
      const glass = pieces(site, built).filter(part =>
        Math.abs(part.position.x - wall) < .03 && part.position.z === z && part.rotation.y === -Math.PI / 2)
      assert.equal(glass.length, 1)
      assert.equal(glass[0].material instanceof THREE.MeshBasicMaterial, built === stage)
      if (built === stage) {
        const { color } = glass[0].geometry.attributes
        const levels = Array.from({ length:color.count }, (_,i) => color.getY(i))
        assert.ok(Math.max(...levels) > 2 * Math.min(...levels))
      }
    }
  }
})

test('the tripod legs rest on the ground and meet at the kettle hook', () => {
  const posts = pieces('hearth', 3).filter(p => p.position.y === .735)
  assert.equal(posts.length, 3)
  for (const post of posts) {
    const end = new THREE.Vector3(0, Math.hypot(.83, 1.43) / 2, 0)
    const foot = end.clone().negate().applyMatrix4(post.matrix)
    assert.ok(end.applyMatrix4(post.matrix).distanceTo(new THREE.Vector3(0, 1.45, 0)) < 1e-6)
    assert.ok(Math.abs(foot.y - .02) < 1e-6)
    assert.ok(Math.abs(Math.hypot(foot.x, foot.z) - .83) < 1e-6)
  }
})

test('the anvil horn joins the work face and tapers away from it', () => {
  const part = pieces('forge', 4).find(p => p.position.x === 1.05 && p.position.y === .84)
  assert.ok(part)
  const pos = part.geometry.attributes.position
  let root = 0, tip = 0
  for (let i = 0; i < pos.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(part.matrix)
    const radius = Math.hypot(v.y - .84, v.z - .35)
    if (v.x < .93) root = Math.max(root, radius)
    if (v.x > 1.17) tip = Math.max(tip, radius)
  }
  assert.ok(root >= .08 && tip > 0 && tip < .02)
})
