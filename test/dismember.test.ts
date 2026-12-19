import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim, type CombatEvent, type EnemyKind } from '../src/combat.ts'
import { CLEAVES, fallStyle } from '../src/reaction.ts'

const kill = (enemyKind: EnemyKind, zone: CombatEvent['zone'] = 'core'): CombatEvent => ({
  type: 'kill',
  x: 0,
  y: 0,
  z: 0.9,
  dx: 1,
  dy: 0,
  power: 40,
  weapon: 'katana',
  element: 'physical',
  zone,
  enemyKind,
  source: 'katana',
})

test('the katana cuts every foe, three different ways for ordinary foes', () => {
  const seen = new Set<string>()
  for (let seed = 0; seed < 9; seed++) seen.add(fallStyle(kill('grunt'), true, seed))
  assert.deepEqual([...seen].sort(), [...CLEAVES].sort())
  assert.equal(fallStyle(kill('shooter', 'head'), true, 4), 'behead')
  for (const kind of ['wing', 'seer'] as const) assert.equal(fallStyle(kill(kind), false, 1), 'cleave')
  // Big foes only crack or fold open, they never fall cleanly apart.
  for (const kind of ['brute', 'boss', 'ram'] as const)
    for (let seed = 0; seed < 4; seed++) assert.ok(['hinge', 'cleave'].includes(fallStyle(kill(kind), false, seed)))
  // Other weapons keep their own deaths.
  assert.equal(fallStyle({ ...kill('grunt'), weapon: 'smg' }, true, 0), 'kneel')
  assert.equal(fallStyle({ ...kill('grunt'), weapon: 'katana', element: 'electric' }, true, 0), 'shock')
})

test('a grazing shot tears a wing off a flyer, which spirals down and fights on foot', () => {
  const sim = new CombatSim({ seed: 21, expedition: true, maxHealth: 900 })
  const step = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
  sim.step(step)
  const flyer = sim.enemies.find((enemy) => enemy.active)!
  Object.assign(flyer, { kind: 'wing', x: 4, y: 0, z: 1.05, radius: 0.41, health: 60, maxHealth: 60, crippled: 0 })
  for (const enemy of sim.enemies) if (enemy !== flyer) enemy.active = false
  const hit = (sim as unknown as { hit: (...args: unknown[]) => void }).hit.bind(sim)
  hit(flyer, 20, 'pistol', 'physical', 1, 0, 'arm', 'pistol', { x: 3.7, y: 0.35 })
  assert.ok(flyer.active && flyer.health > 0, 'the wing absorbs the shot')
  assert.notEqual(flyer.crippled, 0)
  assert.ok(sim.events.some((event) => event.type === 'sever' && event.message === 'wing'))
  // It falls out of the air.
  for (let tick = 0; tick < 90 && flyer.z > 0; tick++) sim.step(step)
  assert.equal(flyer.z, 0)
  // On the ground it closes in and strikes in melee instead of shooting.
  const start = Math.hypot(flyer.x - sim.player.x, flyer.y - sim.player.y)
  let hurt = false
  for (let tick = 0; tick < 600 && !hurt; tick++) {
    sim.step(step)
    for (const event of sim.events) if (event.type === 'hurt') hurt = true
  }
  assert.ok(Math.hypot(flyer.x - sim.player.x, flyer.y - sim.player.y) < start)
  assert.ok(hurt, 'it reaches the hero and strikes')
  assert.ok(sim.projectiles.every((projectile) => projectile.friendly || !projectile.active))
})
