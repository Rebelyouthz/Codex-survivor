import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, SYNERGIES, VAULT, FIELD_CARDS } from '../src/combat.ts'
import { groundPaths } from '../src/groundPaths.ts'

const fresh = () => new CombatSim({ primary: 'pistol', seed: 22 })
function choice(id: string, level: number) {
  const def = [...SYNERGIES, ...VAULT].find((c) => c.id === id)!
  return { ...def, level, nextLevel: level + 1 }
}
function pick(sim: CombatSim, id: string, key: 'p1' | 'p2' | 'p3' | 'p4' | 'p5') {
  const level = sim.cardLevels[id] || 1
  sim.cardLevels[id] = level
  sim.cardChoices = [choice(id, level)]
  sim.status = 'cards'
  assert.ok(sim.chooseCard(id, key), id)
}
function foe(run: CombatSim, x: number, y = 0) {
  assert.ok(run['spawnEnemy']('grunt', 2, 0))
  const enemy = run['activeEnemies'].at(-1)!
  enemy.x = run.player.x + x
  enemy.y = run.player.y + y
  enemy.health = enemy.maxHealth = 10000
  return enemy
}
function near(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 1e-6, actual + ' != ' + expected)
}

test('all terrain and synergy repeat picks have five choices and individual caps', () => {
  const ids = [...SYNERGIES, ...FIELD_CARDS].map((c) => c.id)
  assert.deepEqual([...groundPaths.keys()].sort(), ids.sort())
  for (const id of ids) {
    const run = fresh()
    const options = run.optionsFor(choice(id, 1), true)
    assert.equal(new Set(options.map((o) => o.title)).size, 5, id)
    pick(run, id, 'p1')
    pick(run, id, 'p1')
    assert.deepEqual(
      run.optionsFor(choice(id, 3), true).map((o) => o.id),
      ['p2', 'p3', 'p4', 'p5'],
      id,
    )
  }
})
test('terrain pull upgrades affect only the Lode source, and clocks use shorter intervals', () => {
  const run = fresh()
  pick(run, 'lode', 'p2')
  pick(run, 'lode', 'p3')
  pick(run, 'lode', 'p5')
  pick(run, 'fault', 'p1')
  const enemy = foe(run, 1)
  run['areaPower']('rift', run.player.x, run.player.y, 3, 8, 'physical')
  near(enemy.knockX, -4.8)
  run['areaPower']('rift', run.player.x, run.player.y, 3, 8, 'physical', undefined, 'lode')
  near(enemy.knockX, -4.8 * 1.12)
  assert.ok(enemy.slowed)
  near(run.readClock('lode', { phase: 'steady', total: 0, left: 0 }).total, 0.75)
  near(run.readClock('fault', { phase: 'steady', total: 0, left: 0 }).total, 7)
})
test('Conductor hits four targets after its first fork and chills only those targets', () => {
  const run = fresh()
  pick(run, 'conductor', 'p1')
  pick(run, 'conductor', 'p5')
  const targets = [1, 2, 3, 4, 5].map((x) => foe(run, x))
  run['waterfallPower'](targets[0], 1)
  assert.equal(targets.filter((e) => e.chill >= 0.6).length, 4)
})
test('Shatterpoint refreezes and amplifies a frozen target on an electric hit', () => {
  const run = fresh()
  pick(run, 'shatterpoint', 'p1')
  pick(run, 'shatterpoint', 'p4')
  const enemy = foe(run, 1)
  run['hit'](enemy, 10, 'pistol', 'ice', 1, 0, 'core', 'pistol')
  const health = enemy.health
  run['hit'](enemy, 10, 'pistol', 'electric', 1, 0, 'core', 'pistol')
  near(health - enemy.health, 10 * (1.7 + 0.05 * (run.cardLevels.shatterpoint - 1) + 0.06))
  assert.ok(enemy.chill >= 0.6)
})
test('Windfall crown expands near the end of the trunk', () => {
  const run = fresh()
  const enemy = foe(run, 3)
  enemy.y += 0.9 + enemy.radius
  const strike = () => run.timberImpact(run.player.x, run.player.y, 1, 0, 3)
  assert.equal(strike(), 0)
  pick(run, 'windfall', 'p3')
  pick(run, 'windfall', 'p5')
  assert.equal(strike(), 1)
  assert.ok(enemy.slowed)
})
test('shared cooldown reduction stacks with the matching elemental synergy only', () => {
  const run = fresh()
  pick(run, 'convergence', 'p2')
  pick(run, 'firestorm', 'p5')
  near(run['powerRecovery']('nova', 2), 0.98)
  near(run['powerRecovery']('meteor', 2), 0.98 * 0.96)
  near(run['powerRecovery']('lightning', 2), 0.98)
  pick(run, 'storm-tide', 'p1')
  near(run['powerRecovery']('lightning', 2), 0.98 * 0.96)
  near(run['powerRecovery']('meteor', 2), 0.98 * 0.96)
})
