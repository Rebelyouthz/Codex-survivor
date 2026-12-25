import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, VAULT } from '../src/combat.ts'
import { traitPaths } from '../src/traitPaths.ts'

const keys = ['p1', 'p2', 'p3', 'p4', 'p5'] as const
function pick(run: CombatSim, id: string, paths: readonly (typeof keys)[number][] = keys) {
  const card = VAULT.find((c) => c.id === id)!
  for (const path of paths) {
    const level = run.cardLevels[id] ?? 1
    run.status = 'cards'
    run.cardChoices = [{ ...card, level, nextLevel: level + 1 }]
    assert.ok(run.chooseCard(id, path), id + ' ' + path)
  }
}

test('all ten vault traits offer five improvements on repeat with a cap of two per route', () => {
  assert.equal(traitPaths.size, 10)
  const run = new CombatSim()
  for (const id of traitPaths.keys()) {
    const card = VAULT.find((c) => c.id === id)!
    assert.deepEqual(run.optionsFor({ ...card, level: 0, nextLevel: 1 }), [])
    const options = run.optionsFor({ ...card, level: 1, nextLevel: 2 })
    assert.deepEqual(
      options.map((o) => o.id),
      keys,
    )
    assert.equal(new Set(options.map((o) => o.title)).size, 5)
    pick(run, id, [...keys, 'p1'])
    assert.deepEqual(
      run.optionsFor({ ...card, level: 7, nextLevel: 8 }).map((o) => o.id),
      keys.slice(1),
    )
  }
})

test('Second Wind saves once, protects and restores mobility', () => {
  const run = new CombatSim()
  pick(run, 'second-wind')
  Object.assign(run.player, { health: 1, dashCooldown: 2 })
  run['hurt'](999, false)
  assert.equal(run.player.invulnerable, 3)
  assert.equal(run.player.dashCooldown, 1)
  assert.equal(run.charge, 3)
  assert.equal(run.storedHealth, 10)
  assert.ok(run.player.health >= 67 && run.player.health <= 68)
  run.player.invulnerable = 0
  run['hurt'](999, false)
  assert.equal(run.player.health, 0)
})

test('Suture and Two Breaths stack their perfect reload effects', () => {
  const run = new CombatSim({ loadout: ['pistol'] })
  pick(run, 'suture')
  pick(run, 'two-breaths')
  Object.assign(run.player, { health: 10, guard: 0, dashCooldown: 1, magazine: 0, reloadTimer: 0.01 })
  run['magazines'].pistol = 0
  run['reloadAttempt'] = 'lock'
  run['advanceTimers']()
  assert.equal(run.player.health, 19.2)
  assert.equal(run.player.guard, 12)
  assert.ok(run.player.dashCooldown < 0.75)
  assert.equal(run['breathUntil'] - run.tick, 68)
})

test('Last Rivet rewards crossing half once, execution starts Frenzy', () => {
  const run = new CombatSim()
  pick(run, 'executioner')
  pick(run, 'last-rivet')
  pick(run, 'frenzy')
  Object.assign(run.player, { health: 55, guard: 0, dashCooldown: 1 })
  run['spawnEnemy']('brute', 9)
  const foe = run['activeEnemies'][0]!
  Object.assign(foe, { maxHealth: 100, health: 69 })
  const hit = (damage: number) => run['hit'](foe, damage, 'katana', 'physical', 1, 0, 'core', 'katana')
  hit(18)
  assert.ok(foe.health < 50)
  assert.equal(run.player.guard, 10)
  hit(34)
  assert.equal(run.player.guard, 10)
  assert.equal(run.player.health, 56)
  assert.equal(run['frenzyTime'], 3.5)
  assert.equal(run['frenzyStacks'], 2)
})

test('Longshot and Steady Hand boost projectiles, Flux Core rewards low HP and early ranks', () => {
  const run = new CombatSim({ loadout: ['pistol'] })
  pick(run, 'still-hand')
  pick(run, 'horizon')
  pick(run, 'reserve-core')
  assert.equal(run.steadyTicks, 21)
  const fire = () => run['fireFriendly'](0, 10, 'pistol', 'physical')!
  const shot = fire()
  const speed = shot.vx
  assert.ok(shot.radius > 0.075 && shot.life > 0.83)
  run['stillTicks'] = run.steadyTicks
  assert.equal(fire().vx, speed * 1.08)
  const normal = run['powerRecovery']('aura', 5)
  run.player.health = 10
  assert.ok(run['powerRecovery']('aura', 5) < normal)
  assert.ok(run['powerRecovery']('aura', 1) < run['powerRecovery']('aura', 5))
})

test('Scavenger counts XP and coin pickups independently', () => {
  const run = new CombatSim()
  pick(run, 'scavenger')
  run.player.health = 10
  for (let i = 0; i < 17; i++) {
    run['spawnPickup'](0, 0, i < 12 ? 'xp' : 'coin', i < 12 ? 12 : 1)
    run['activePickups'][0]!.landed = true
    run['updatePickups']()
    if (i === 0) assert.equal(run.xp, 19)
  }
  assert.equal(run.player.health, 11)
  assert.equal(run.spoils.coins, 6)
})
