import assert from 'node:assert/strict'
import test from 'node:test'
import { Between } from '../src/between.ts'
import { CombatSim } from '../src/combat.ts'
import { LiveSlots } from '../src/liveSlots.ts'

test('iterating a wrapped effect pool includes later splashes exactly once in slot order', () => {
  const effects = new LiveSlots(1100)
  for (const id of [1099, 64, 32, 63, 31, 31, 0]) effects.add(id)
  const seen: number[] = []
  for (let i = effects.next(0); i >= 0; i = effects.next(i + 1)) {
    seen.push(i)
    if (i === 32) {
      effects.remove(i)
      effects.remove(64)
      effects.add(1)
      effects.add(33)
      effects.add(1023)
    }
  }
  assert.deepEqual(seen, [0, 31, 32, 33, 63, 1023, 1099])
  assert.equal(effects.next(1), 1)
  effects.clear()
  assert.equal(effects.next(0), -1)
  const full = new LiveSlots(2048)
  full.add(2047)
  assert.equal(full.next(0), 2047)
  assert.equal(full.next(2048), -1)
})

test('interpolated shots match a full pool scan through firing, expiry and slot reuse', () => {
  const sim = new CombatSim({ seed: 82, primary: 'pistol' })
  const between = new Between(sim)
  sim.player.invulnerable = 60
  const born = new Map<number, number>()
  let reused = false, moving = false
  for (let i = 0; i < 480; i++) {
    between.remember()
    sim.step({ attack: true, moveX: 0, moveY: 0, aimX: 1, aimY: 0 })
    const shots = sim.projectiles.filter((p) => p.active)
    const slots: number[] = []
    for (let slot = sim.nextProjectile(0); slot >= 0; slot = sim.nextProjectile(slot + 1)) slots.push(slot)
    assert.deepEqual(slots, shots.map((p) => p.id))
    assert.equal(sim.projectileCount, shots.length)
    const x = shots.map((p) => p.x)
    between.show(0.5)
    shots.forEach((p, index) => {
      if (born.has(p.id) && born.get(p.id) !== p.bornTick) {
        reused = true
        assert.equal(p.x, x[index])
      }
      born.set(p.id, p.bornTick)
      if (p.x !== x[index]) moving = true
    })
    between.restore()
    assert.deepEqual(shots.map((p) => p.x), x)
  }
  assert.ok(reused && moving)
})
