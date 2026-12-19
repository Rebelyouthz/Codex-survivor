import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { attunement, artifacts, gradeOf } from '../src/coffer.ts'
import { rewardsSince } from '../src/story.ts'
import { lootIcon } from '../src/rewards.ts'
const base = { buildings: { hearth: 3, forge: 4 }, hero: { level: 4 }, resources: { scrap: 150, essence: 120 } }
test('seven deliveries survive reloads, missed days and duplicate or backwards clock claims', () => {
  assert.equal(new Progression().claimSupply(1), false)
  let p = new Progression(base)
  for (let i = 1; i <= 7; i++) {
    assert.ok(p.claimSupply(i * 2))
    p = new Progression(p.state)
    assert.equal(p.claimSupply(i * 2), false)
    assert.equal(p.claimSupply(i * 2 - 1), false)
  }
  assert.deepEqual(p.state.coffer.chests, [1, 2, 2, 1, 1, 0])
  assert.equal(p.state.coffer.keys, 7)
  assert.ok(p.claimSupply(18))
  assert.equal(p.state.coffer.chests[0], 2)
})
test('artifact drops can bind, combine in pairs, temper and ascend to Mythical', () => {
  const p = new Progression({ ...base, coffer: { keys: 4, chests: [4] } })
  const start = p.bonuses()
  for (const roll of [0, 0.12, 0.26]) assert.ok(p.openChest(0, roll))
  assert.ok(p.equipArtifact(0))
  assert.ok(p.bonuses().health < start.health && p.bonuses().damage > start.damage)
  assert.ok(p.equipArtifact(1))
  assert.equal(attunement(p.state.coffer).pair, 0)
  assert.equal(p.equipArtifact(2), false)
  for (let i = 1; i < 24; i++) assert.ok(p.temperArtifact(0))
  assert.equal(gradeOf(p.state.coffer.ranks[0]), 5)
  assert.equal(p.temperArtifact(0), false)
  assert.deepEqual(new Progression(p.state).state.coffer, p.state.coffer)
  assert.ok(p.equipArtifact(1))
  assert.equal(attunement(p.state.coffer).pair, -1)
  assert.equal(new Set(artifacts.map((_, i) => lootIcon('artifact-' + i))).size, 10)
})
test('three equal chests merge, invalid rolls never burn a key, rewards include new artifacts', () => {
  const p = new Progression({ ...base, coffer: { keys: 3, chests: [3] } })
  assert.ok(p.mergeChests(0))
  assert.equal(p.mergeChests(0), false)
  assert.equal(p.openChest(1, 1), false)
  assert.equal(p.openChest(1, NaN), false)
  const before = p.state
  assert.ok(p.openChest(1, 0.25))
  assert.equal(p.state.coffer.keys, 2)
  assert.ok(rewardsSince(before, p.state).some((r) => r.key === 'artifact-2' && r.rarity === 'Uncommon'))
  assert.equal(p.openChest(1, 0), false)
})
test('no artifacts before level 4, profile and milestones grant once even after reload', () => {
  const p = new Progression({ buildings: base.buildings })
  p.claimSupply(1)
  assert.ok(p.openChest(0, 0))
  assert.ok(!p.state.coffer.ranks.some(Boolean))
  assert.ok(p.finishRun({ outcome: 'death', id: 'aa', xp: 1000 }))
  assert.equal(p.state.coffer.chests[2], 1)
  assert.ok(p.awardMilestone(15))
  const q = new Progression(p.state)
  assert.equal(q.awardMilestone(15), false)
  assert.equal(q.finishRun({ outcome: 'death', id: 'aa', xp: 1000 }), false)
  assert.equal(q.state.coffer.keys, 2)
})
