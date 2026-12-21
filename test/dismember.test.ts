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

test('most blade kills preserve the silhouette and only appropriate joints can sever', () => {
  const styles = new Set<string>()
  for (const kind of ['grunt', 'shooter', 'brute', 'ram', 'wing', 'seer', 'boss'] as const) {
    for (const zone of ['core', 'leg', 'head', 'arm'] as const) {
      let parted = 0
      const poses = new Set<string>()
      for (let seed = 0; seed < 20; seed++) {
        const pose = fallStyle(kill(kind, zone), true, seed)
        poses.add(pose)
        styles.add(pose)
        if (CLEAVES.some((c) => c === pose)) parted++
        if (pose === 'sever') assert.ok(zone === 'arm' || zone === 'leg')
        if (pose === 'behead') assert.ok(zone === 'head' || zone === 'arm')
      }
      assert.ok(parted >= 2 && parted <= 4, kind + ' ' + zone)
      assert.ok(poses.size >= 4, kind + ' ' + zone)
    }
  }
  for (const pose of [...CLEAVES, 'hinge', 'ragged', 'sever', 'stumble', 'spiral', 'kneel'])
    assert.ok(styles.has(pose), pose)
  assert.equal(fallStyle({ ...kill('grunt', 'head'), source: 'air' }, true, 5), 'behead')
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
