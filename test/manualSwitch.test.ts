import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, WEAPON_SPECS, type CombatOptions } from '../src/combat.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function range(gear: CombatOptions) {
  const sim = new CombatSim({ seed: 927, expedition: true, profileLevel: 5, skills: ['harness'], ...gear })
  sim['spawnTimer'] = sim['nextRift'] = Infinity
  sim.urns.length = 0
  return sim
}
function post(sim: CombatSim, x: number) {
  assert.ok(sim['spawnEnemy']('grunt', x, 0))
  const e = sim['activeEnemies'].at(-1)!
  Object.assign(e, { x, y: 0, stun: 60, held: 60, health: 1e6, maxHealth: 1e6 })
  return e
}

test('switching drawn weapons cancels the old tap. A fresh tap still gets the full draw', () => {
  for (const [first, next] of [['longbow','sunspike'], ['sunspike','longbow']] as const) {
    const sim = range({ starter: first, reserveWeapon: next, unlockedManuals: [first, next] })
    sim.step({ ...idle, swap: true })
    sim.step({ ...idle, attack: true })
    for (let i = 0; i < 7; i++) sim.step(idle)
    assert.ok(sim.spearCharge > 0)
    sim.step({ ...idle, swap: true })
    assert.equal(sim.currentWeapon, next)
    for (let i = 0; i < 15; i++) sim.step(idle)
    const capacity = WEAPON_SPECS[next].magazine
    assert.equal(sim.player.magazine, capacity, next)
    sim.step({ ...idle, attack: true })
    for (let i = 0; i < 11; i++) sim.step(idle)
    assert.equal(sim.player.magazine, capacity)
    sim.step(idle)
    assert.equal(sim.player.magazine, capacity - 1)
  }
})

test('the delayed blade strike carries its equipped rune after swapping to a fire pistol', () => {
  const sim = range({ starter: 'pistol', unlockedManuals: ['pistol'], bladeElement: 'ice', weaponAmmo: { pistol: 'fire' } })
  sim.charge = 12
  sim.step({ ...idle, special: true })
  sim.step({ ...idle, swap: true })
  post(sim, 1.5)
  while (sim.tick < 28) sim.step(idle)
  assert.equal(sim.attackElement, 'fire')
  const hit = sim.events.find(e => e.type === 'hit' && e.weapon === 'katana')
  assert.equal(hit?.element, 'ice')
})

test('a nail burst inherits its triggering projectile, not the blade held at impact', () => {
  const sim = range({ starter: 'nailer', unlockedManuals: ['nailer'], bladeElement: 'ice' })
  sim.step({ ...idle, swap: true })
  const foe = post(sim, 7)
  let shots = 0
  for (let i = 0; i < 100; i++) {
    Object.assign(foe, { x: 7, y: 0, knockX: 0, knockY: 0 })
    sim.step({ ...idle, attack: shots < 5, swap: shots === 5 && sim.currentWeapon === 'nailer' })
    if (sim.events.some(e => e.type === 'attack')) shots++
    const burst = sim.events.find(e => e.type === 'hit' && e.source === 'nails')
    if (!burst) continue
    assert.equal(sim.currentWeapon, 'katana')
    assert.equal(burst.element, 'physical')
    return
  }
  assert.fail('the fifth nail never detonated')
})
