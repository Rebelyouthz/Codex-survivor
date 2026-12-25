import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, VAULT, isField } from '../src/combat.ts'
import { lootIcon } from '../src/rewards.ts'
import { cardMetric } from '../src/presentation.ts'
const ids = ['still-hand', 'two-breaths', 'last-rivet', 'conductor', 'glass-path', 'windfall']
const discoveries = ids.map((id) => ({ id, rarity: 'Rare' as const }))
const kinds = (s: CombatSim) =>
  s['deck']()
    .eligible.filter((c) => ids.includes(c.id))
    .map((c) => c.id)
    .sort()
test('vault unlocks are filtered by the current gun, dash, scenery and Waterfall', () => {
  const bare = new CombatSim({
    seed: 4,
    expedition: true,
    profileLevel: 1,
    starter: 'katana',
    loadout: ['katana'],
    discoveries,
  })
  assert.deepEqual(kinds(bare), ['last-rivet'])
  const s = new CombatSim({
    seed: 4,
    expedition: true,
    profileLevel: 4,
    starter: 'pistol',
    loadout: ['pistol'],
    unlockedManuals: ['pistol'],
    discoveries,
    sweepScenery() {},
    autoPowers: { waterfall: 1 },
  })
  assert.deepEqual(kinds(s), [...ids].sort())
  for (const id of ids) {
    const def = VAULT.find((c) => c.id === id)!
    const card = { ...def, level: 0, nextLevel: 1, worth: 0 }
    assert.ok(!lootIcon(id).includes('undefined'))
    assert.match(cardMetric(card, {}), /[0-9]/)
    assert.equal(isField(id), ids.indexOf(id) >= 3)
  }
  Object.assign(s.cardLevels, { 'glass-path': 1, windfall: 1 })
  assert.ok(!kinds(s).includes('conductor'))
  assert.ok(kinds(s).includes('windfall'))
})
function line() {
  const sim = new CombatSim({ seed: 15, expedition: true, starter: 'katana' })
  for (let i = 0; i < 5; i++) {
    sim['spawnEnemy']('grunt', 2, 0)
    const e = sim['activeEnemies'].at(-1)!
    Object.assign(e, { x: sim.player.x + 0.65 * i + 0.1, y: sim.player.y, health: 1000, maxHealth: 1000 })
  }
  return sim
}
test('three overlapping glass shards can only wound a target once', () => {
  const s = line()
  s.cardLevels['glass-path'] = 1
  s['breakGlass'](s.player.x, s.player.y, 0.08, 0)
  const near = s['activeEnemies'][0],
    far = s['activeEnemies'][4]
  assert.ok(near.health < 1000 && near.health >= 1000 - 14 * s['damageScale'] - 0.01)
  assert.equal(far.health, 1000)
})
test('Storm Rod caps follow-up hits and never reaches a dry target', () => {
  const s = line()
  s.cardLevels.conductor = 1
  const group = s['activeEnemies']
  group[4].y += 5
  s['waterfallPower'](group[0], 1)
  assert.equal(group[4].health, 1000)
  assert.equal(group.filter((e) => e.health < 1000 - 17 * s['damageScale'] - 0.1).length, 3)
})
