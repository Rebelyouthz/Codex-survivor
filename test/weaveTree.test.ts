import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { BRIDGES, SKILL_SPOT, SKILL_TREE, doorstep, keepOut } from '../src/campLayout.ts'
import { BRANCHES } from '../src/talents.ts'
import { WeaveTree, atWeave } from '../src/weaveTree.ts'

test('the Memory Weave is reached across the broad bridge, apart from the smithy and mill', () => {
  assert.deepEqual(SKILL_TREE, { x: 2.02, z: -7.12 })
  assert.deepEqual({ ...SKILL_SPOT }, { x: BRIDGES[0], y: -5.85, reach: 1.1 })
  assert.ok(atWeave({ x: BRIDGES[0], y: -4.8 }))
  assert.ok(!atWeave({ x: BRIDGES[0], y: -4.7 }))
  for (const site of ['forge', 'stash'] as const) {
    const [x, y] = doorstep(site)
    assert.ok(!atWeave({ x, y }))
  }
  for (let phase = 0; phase <= 4; phase++) {
    const p = { ...SKILL_SPOT }
    keepOut(p, () => phase)
    assert.deepEqual(p, SKILL_SPOT)
    const trunk = { x: SKILL_TREE.x, y: SKILL_TREE.z }
    keepOut(trunk, () => phase)
    assert.ok(trunk.y > SKILL_TREE.z + 0.6)
    assert.ok(atWeave(trunk))
  }
})

test('learned branches brighten in place, with no animation uploads or light pulse in reduced motion', () => {
  const scene = new T.Scene()
  const tree = new WeaveTree(scene, 0.05)
  const { root } = tree
  assert.ok(!root.visible)
  assert.deepEqual(root.position.toArray(), [SKILL_TREE.x, 0.05, SKILL_TREE.z])
  assert.equal(root.children.length, 3)
  const seeds = root.children.find(child => child instanceof T.InstancedMesh) as T.InstancedMesh
  const glow = root.children.find(child => child instanceof T.Mesh && !(child instanceof T.InstancedMesh)
    && child.material instanceof T.MeshBasicMaterial) as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
  const color = (i: number) => {
    const c = new T.Color()
    seeds.getColorAt(i, c)
    return c.getHex()
  }
  tree.update(true, 0, false, ['keen'])
  assert.ok(root.visible)
  assert.equal(seeds.count, BRANCHES.length)
  assert.equal(color(0), color(1))
  const locked = glow.material.color.r
  tree.update(true, 0, true, ['keen'])
  assert.ok(glow.material.color.r > locked)
  assert.equal(color(0), new T.Color(BRANCHES[0].color).getHex())
  assert.notEqual(color(1), color(0))
  const version = seeds.instanceMatrix.version
  const lit = glow.material.color.r
  tree.update(true, 1, true, ['keen'])
  assert.notEqual(glow.material.color.r, lit)
  tree.update(true, 1, true, ['keen'], true)
  assert.equal(glow.material.color.r, lit)
  tree.update(false, 2, true, ['dash'])
  assert.ok(!root.visible)
  assert.equal(seeds.instanceMatrix.version, version)
  tree.update(true, 3, true, ['dash'])
  assert.equal(color(1), new T.Color(BRANCHES[1].color).getHex())
  assert.equal(scene.children.length, 1)
  assert.ok(new T.Box3().setFromObject(root).max.y < 3)
})
