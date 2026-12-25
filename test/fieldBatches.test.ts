import { test } from 'node:test'
import assert from 'node:assert/strict'
import { FieldBatches, ROCKS, SITES, TREES } from '../src/fieldBatches.ts'
import { FieldWork } from '../src/field.ts'
import { Progression } from '../src/progression.ts'

test('only moving or newly visible field groups rewrite their instance slots', () => {
  const { nodes } = new FieldWork(true)
  const buildings = { ...new Progression().state.buildings }
  const batches = new FieldBatches(nodes)
  const tree = nodes.find((n) => n.kind === 'wood')!
  const ore = nodes.find((n) => n.kind === 'ore')!
  const update = () =>
    batches.changes(nodes, buildings, true, undefined, 0, { left: -100, right: 100, near: -100, far: 100 })
  assert.equal(update(), TREES | ROCKS | SITES)
  assert.equal(update(), 0)
  tree.yaw += 0.5
  assert.equal(update(), TREES)
  tree.fallAge = 0.5
  ore.progress++
  assert.equal(update(), TREES | ROCKS)
  ore.cooldown = 4
  assert.equal(update(), ROCKS)
  ore.cooldown--
  assert.equal(update(), 0)
  buildings.forge = 1
  assert.equal(update(), SITES)
  buildings.forge = 2
  assert.equal(update(), 0)
  buildings.forge = 0
  ore.cooldown = 0
  assert.equal(update(), SITES | ROCKS)
  assert.equal(new FieldBatches([]).changes([], buildings, true, undefined, 0), TREES | ROCKS | SITES)
})
test('visibility edges, tree palettes and a change behind the camera invalidate the correct batch', () => {
  const nodes = new FieldWork(false).nodes.filter((n) => n.kind === 'wood').slice(0, 1)
  const tree = nodes[0]!
  const batches = new FieldBatches(nodes)
  const buildings = new Progression().state.buildings
  const update = (right: number, live = true, leaves?: number[]) =>
    batches.changes(nodes, buildings, live, leaves, 0, { left: tree.x, right, near: tree.y, far: tree.y })
  update(tree.x)
  assert.equal(batches.visible(0), true)
  assert.equal(update(tree.x - 0.01), TREES)
  assert.equal(batches.visible(0), false)
  tree.pulse = 0.3
  assert.equal(update(tree.x - 0.01), 0)
  assert.equal(update(tree.x), TREES)
  assert.equal(update(tree.x), 0)
  assert.equal(update(tree.x, false), TREES)
  const autumn = [0, 1, 2, 3]
  assert.equal(update(tree.x, true, autumn), TREES)
  assert.equal(update(tree.x, true, autumn), 0)
  assert.equal(update(tree.x, true), TREES)
})
