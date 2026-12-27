import assert from 'node:assert/strict'
import test from 'node:test'
import { Progression, type RunResult } from '../src/progression.ts'
import { runXp } from '../src/session.ts'
import { RUN_LEVEL_XP } from '../src/workshop.ts'

function receipt(mode: 'quick' | 'endless', id: string, elapsed = 0, kills = 0, level = 1): RunResult {
  return {
    id, stage: 1, outcome: 'extract',
    run: { mode, time: Math.floor(elapsed), score: 0, kills, level, depth: mode === 'endless' ? 1 : 0 },
    xp: runXp({ kills, level, elapsed, stage: 1, phase: 1, route: false, status: 'active' }),
  }
}

for (const mode of ['quick', 'endless'] as const) {
  test(`${mode} saves empty extracts without granting a level, refreshing pets or spending campaign effort`, () => {
    const game = new Progression({
      stats: { victories: 1 }, hero: { xp: 159 },
      workshop: { sorties: 1, effort: { ticks: 2650, kills: 11, contact: true } },
      pets: [{ id: 'bird', species: 'corbie', stage: 'adult', assignment: 'expedition', spent: true }],
    })
    const before = game.state
    for (let n = 0; n < 14; n++) assert.ok(game.finishRun(receipt(mode, 'exit-' + n, n / 15)))
    const restored = new Progression(JSON.parse(JSON.stringify(game.state)))
    assert.equal(restored.finishRun(receipt(mode, 'exit-0')), false)
    const s = restored.state
    assert.equal(s.stats.extractions, 14)
    assert.deepEqual(s.hero, before.hero)
    assert.deepEqual(s.pets, before.pets)
    assert.deepEqual(s.workshop, before.workshop)
    assert.deepEqual(s.depleted, before.depleted)
    assert.equal(s.coins + s.echoes, 0)
  })

  test(`${mode} retries an empty loss once without a Death Echo or sidearm`, () => {
    let full = true
    const game = new Progression(undefined, () => {
      if (full) throw Error('disk full')
    })
    const loss = { ...receipt(mode, 'failed'), outcome: 'death' as const }
    const before = game.state
    assert.throws(() => game.finishRun(loss), /disk full/)
    assert.equal(game.state, before)
    full = false
    assert.ok(game.finishRun(loss))
    assert.equal(game.finishRun(loss), false)
    assert.equal(game.state.hero.xp + game.state.echoes, 0)
    assert.deepEqual(game.state.inventory, before.inventory)

    // A real defeat can come before Liv lands her first blow.
    const early = receipt(mode, 'lost', 9)
    assert.ok(game.finishRun({ ...early, outcome: 'death' }))
    assert.equal(game.state.hero.xp, early.xp)
    assert.equal(game.state.echoes, 1)
    assert.ok(game.state.blueprints.includes('pistol'))
  })

  test(`${mode} keeps earned XP and supplies separate from workshop eligibility`, () => {
    const game = new Progression()
    const short = receipt(mode, 'short', 19)
    assert.ok(game.finishRun({ ...short, secured: { wood: 2 }, loot: { wood: 3 } }))
    assert.equal(game.state.hero.xp, short.xp - RUN_LEVEL_XP)
    assert.equal(game.state.resources.wood, 5)
    const loss = receipt(mode, 'fought', 2, 1)
    assert.ok(game.finishRun({ ...loss, outcome: 'death' }))
    assert.equal(game.state.hero.xp, short.xp - RUN_LEVEL_XP + loss.xp)
    assert.equal(game.state.echoes, 1)
    assert.equal(game.state.workshop.sorties, 0)
    for (const run of [receipt(mode, 'time', 20), receipt(mode, 'kills', 10, 8, 2)]) {
      const before = game.state
      assert.ok(game.finishRun(run))
      assert.equal(game.state.hero.xp, before.hero.xp + run.xp)
      assert.equal(game.state.workshop.sorties, before.workshop.sorties + Number(mode === 'endless'))
    }
  })

  test(`${mode} pays for a hit, a level or an objective before the first kill`, () => {
    const game = new Progression()
    const hit = receipt(mode, 'hit', 0.9)
    for (const result of [
      { ...hit, run: { ...hit.run!, score: 9 } },
      receipt(mode, 'level', 8, 0, 2),
      { ...receipt(mode, 'objective', 10), fieldGoal: true },
    ]) {
      const before = game.state
      assert.ok(game.finishRun(result))
      assert.equal(game.state.hero.xp, before.hero.xp + result.xp)
      assert.equal(game.state.workshop.sorties, 0)
    }
  })
}

test('a Quick victory returned as an extract keeps its win XP without unlocking a campaign map', () => {
  const game = new Progression()
  const xp = runXp({ kills: 90, level: 8, elapsed: 114, stage: 1, phase: 3, route: false, status: 'victory' })
  assert.ok(game.finishRun({ ...receipt('quick', 'won', 114, 90, 8), xp }))
  assert.equal(game.state.hero.xp, xp)
  assert.equal(game.state.stats.victories, 0)
  assert.equal(game.state.unlockedStage, 1)
  assert.equal(game.state.workshop.sorties, 0)
})
