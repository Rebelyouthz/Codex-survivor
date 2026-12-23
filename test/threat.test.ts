import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import { runXp } from '../src/session.ts'
import { normalizeThreat, THREAT_MAX, threatHealth, threatPay, upgradeCost } from '../src/threat.ts'

const win = (game: Progression, stage: number, threat: number) =>
  game.finishRun({ id: Math.random().toString(36), outcome: 'victory', stage, threat, xp: 10, loot: {} })

test('a map opens its next threat only when it is won at the highest one open', () => {
  const game = new Progression()
  assert.deepEqual(game.state.threat, [0, 0, 0, 0])
  win(game, 1, 0)
  assert.deepEqual(game.state.threat, [1, 0, 0, 0])
  win(game, 1, 0)
  assert.deepEqual(game.state.threat, [1, 0, 0, 0], 'an old level opens nothing')
  win(game, 1, 1)
  assert.deepEqual(game.state.threat, [2, 0, 0, 0])
  win(game, 1, 9)
  assert.deepEqual(game.state.threat, [3, 0, 0, 0], 'a level that is not open counts as the highest open')
  game.finishRun({ id: 'lost', outcome: 'death', stage: 1, threat: 3, xp: 10, loot: {} })
  assert.deepEqual(game.state.threat, [3, 0, 0, 0])
})

test('threat survives a save, and an old save gets the levels it has earned', () => {
  const game = new Progression()
  win(game, 1, 0)
  assert.deepEqual(new Progression(structuredClone(game.state)).state.threat, [1, 0, 0, 0])
  const old = structuredClone(new Progression().state) as unknown as Record<string, unknown>
  delete old.threat
  old.unlockedStage = 3
  assert.deepEqual(new Progression(old as never).state.threat, [1, 1, 0, 0])
  assert.deepEqual(normalizeThreat([99, -2, 'x']), [THREAT_MAX, 0, 0, 0])
})

test('higher threat makes tougher foes on the maps and nowhere else', () => {
  const foe = (threat: number, more: object = {}) => {
    const sim = new CombatSim({ seed: 5, stage: 1, route: true, threat, ...more })
    for (let i = 0; i < 60 * 20 && !sim.enemies.some((e) => e.active); i++) {
      sim.player.health = sim.player.maxHealth
      sim.step({ x: 0, y: 0, aimX: 1, aimY: 0, fire: false } as never)
    }
    const first = sim.enemies.find((e) => e.active)
    assert.ok(first)
    return first.maxHealth
  }
  const plain = foe(0)
  assert.ok(Math.abs(foe(4) / plain - threatHealth(4)) < 0.06)
  assert.equal(new CombatSim({ seed: 5, endless: true, threat: 6 }).threat, 0)
  assert.equal(new CombatSim({ seed: 5, route: true, threat: 60 }).threat, THREAT_MAX)
})

test('pay grows with the threat', () => {
  const run = { kills: 200, level: 20, elapsed: 400, phase: 3, stage: 1, status: 'victory' }
  assert.ok(Math.abs(runXp({ ...run, threat: 5 } as never) / runXp(run as never) - threatPay(5)) < 0.02)
  const coins = (threat: number) => {
    const game = new Progression()
    for (let i = 0; i < threat; i++) win(game, 1, i)
    const before = game.state.coins
    win(game, 1, threat)
    return game.state.coins - before
  }
  assert.ok(coins(5) > coins(0))
})

test('the first upgrades cost one part each, later ones more', () => {
  assert.deepEqual([0, 1, 2, 3, 5, 6, 9].map(upgradeCost), [1, 1, 1, 2, 2, 3, 4])
})
