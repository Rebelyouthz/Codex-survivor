import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { SKILL_SPOT, SKILL_TREE, doorstep, keepOut, clearedPlots, campFootprint } from '../src/campLayout.ts'
import { atSera, atWeave, WeaveTree } from '../src/weaveTree.ts'
import { BUILDINGS } from '../src/progression.ts'

test('the Cabin raises the same study in order and reset removes every finished detail', () => {
  const view = new WeaveTree(new T.Scene())
  const [stone, lamp, branches] = view.root.children as T.Mesh[]
  const shell = stone.geometry
  const completed = BUILDINGS.home.phases.length
  let previous = 0
  for (let phase = 0; phase <= completed; phase++) {
    const open = phase === completed
    view.update(true, 0, open, [], true, phase)
    assert.equal(stone.geometry, shell)
    assert.ok(shell.drawRange.count > previous)
    assert.ok(shell.drawRange.count <= shell.index!.count)
    previous = shell.drawRange.count
    assert.equal(lamp.visible, open)
    assert.equal(branches.visible, open)
  }
  assert.equal(previous, shell.index!.count)
  view.update(true, 0, false, [], true, 0)
  assert.ok(shell.drawRange.count < previous)
  assert.ok(!lamp.visible && !branches.visible)
  assert.ok(campFootprint(SKILL_TREE.x, SKILL_TREE.z) & clearedPlots({ home: 1 }))
})

test('Sera and the Skill Tree have separate accessible places beside the bridge', () => {
  const porch = { x: SKILL_TREE.x + 1.27, y: SKILL_TREE.z + 1.04 }
  const p = { ...porch }
  keepOut(p, () => 4)
  assert.deepEqual(p, porch)
  assert.ok(atSera(p) && !atWeave(p))
  assert.ok(!atSera(SKILL_SPOT) && atWeave(SKILL_SPOT))
  for (const site of ['forge', 'stash'] as const) {
    const [x,y] = doorstep(site)
    assert.ok(!atSera({x,y}))
  }
})

test('the two shared corners of the smithy and study settle on the first collision tick', () => {
  for (let x = .4; x < 2; x += .05) for (let y = -9; y < -6; y += .05) {
    const p = { x, y }
    keepOut(p, () => 4)
    const resolved = { ...p }
    keepOut(p, () => 4)
    assert.ok(Math.hypot(p.x - resolved.x, p.y - resolved.y) < 1e-6)
  }
})
