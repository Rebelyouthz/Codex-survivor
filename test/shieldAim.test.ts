import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

const frame = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false, block: true }
function duel() {
  const sim = CombatSim.guardLesson({ type: 'projectile', speed: 8, radius: 0.1, z: 0.4, damage: 15, element: 'fire' })
  const p = sim.player
  const shot = sim.projectiles.find((s) => s.active)!
  shot.x = p.x - 3
  shot.vx = 8
  return { sim, p, shot }
}

test('guard ignores passing shots, short-lived fire and allied projectiles in a volley', () => {
  for (const [offset, life, friendly] of [
    [1.1, 2, false],
    [0, 0.02, false],
    [0, 2, true],
  ] as const) {
    const { sim, p } = duel()
    sim['spawnProjectile'](p.x + 1.6, p.y + offset, 0.4, -1, 0, 20, 10, friendly, 'enemy', 'fire', 0.1, life, 1)
    sim.step(frame)
    assert.ok(p.aimX < -0.99)
  }
})
test('first actual contact wins including projectile radius and final partial lifetime', () => {
  const { sim, p, shot } = duel()
  sim['spawnProjectile'](p.x + 1.6, p.y + p.radius + 0.12, 0.4, -1, 0, 20, 10, false, 'enemy', 'fire', 0.18, 0.15, 1)
  sim.step(frame)
  assert.ok(p.aimX > 0.99)
  assert.equal(shot.friendly, false)
  const next = duel()
  next.shot.x = next.p.x - next.p.radius - next.shot.radius - 0.09
  next.shot.life = 0.001
  next.sim.step(frame)
  assert.ok(next.sim.events.some((e) => e.type === 'parry'))
})
test('turns accumulate against opposing stick input and manual aim resumes when clear', () => {
  const { sim, p, shot } = duel()
  shot.vx = -8
  sim.step(frame)
  assert.ok(p.aimX > 0.99)
  shot.vx = 8
  sim.step(frame)
  assert.ok(p.aimX > 0.9 && p.aimX < 1)
  for (let i = 0; i < 10; i++) sim.step(frame)
  assert.ok(p.aimX < -0.99)
  shot.vx = -8
  sim.step(frame)
  assert.ok(p.aimX > 0.99)
})
test('footwork predicts crossing the firing line and guard meets the shot head on', () => {
  const { sim, p, shot } = duel()
  shot.y = p.y + 0.85
  sim.step(frame)
  assert.ok(p.aimX > 0.99)
  sim['moveVY'] = 2
  sim.step({ ...frame, block: false, moveY: 1 })
  sim.step({ ...frame, moveY: 1 })
  assert.ok(p.aimX < -0.99)
  assert.ok(Math.abs(p.aimY) < 0.001)
})
