import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { Passage, paths, trailScale } from '../src/paths.ts'
test('threat is earned on each trail, stored on the attempt and paid only once beyond room two', () => {
  let game = new Progression({ unlockedStage: 4 })
  assert.ok(!game.beginPath(1, 'skip', 1))
  for (let i = 0; i < 5; i++) {
    const id = 'run' + i
    const prior = game.state.paths.fragments
    assert.ok(!game.beginPath(1, 'jump', i + 1))
    assert.ok(game.beginPath(1, id, i))
    for (let n = 0; n < 3; n++) {
      assert.ok(game.bankRoom(id, n))
      game = new Progression(game.state)
      assert.equal(game.state.paths.tier, i)
      assert.equal(game.state.paths.fragments, prior + n + 1 + (n === 2 ? i : 0))
      assert.ok(!game.bankRoom(id, n))
    }
    assert.ok(!game.beginPath(2, 'other'))
    assert.ok(game.takeStone(id, 0))
    assert.equal(game.state.paths.clears[0], i + 1)
  }
  assert.ok(!game.beginPath(2, 'cross', 1))
  assert.ok(!game.beginPath(1, 'bad', NaN))
  assert.ok(game.beginPath(1, 'base'))
  assert.equal(game.state.paths.tier, 0)
})
test('all twelve budgets scale in place, no extra bodies, no vault scaling', () => {
  for (let stage = 1; stage <= 4; stage++)
    for (let tier = 0; tier <= 4; tier++) {
      const trail = new Passage(stage, false, tier)
      for (let room = 0; room < 3; room++) {
        assert.equal(trail.units.length, 44 + room * 12)
        assert.equal(
          trail.units.reduce((total, e) => total + e.hp, 0),
          Math.round(paths[stage - 1].hp[room] * 0.89 * trailScale(tier)),
        )
        trail.crossed = true
        assert.equal(trail.advance(), room !== 2)
      }
      assert.equal(new Passage(stage, true, tier).tier, 0)
    }
})
test('old saves keep the last provable win and unfinished attempts keep their room receipts', () => {
  const old = new Progression({ unlockedStage: 4, paths: { stage: 3, dies: 2, run: 'old', rooms: 3 } })
  assert.deepEqual(old.state.paths.clears, [0, 0, 1, 0])
  const early = new Progression({ unlockedStage: 4, paths: { stage: 2, dies: 2, run: 'early', rooms: 2 } })
  assert.deepEqual(early.state.paths.clears, [0, 0, 0, 0])
})
