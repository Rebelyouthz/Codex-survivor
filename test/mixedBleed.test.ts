import test from 'node:test'
import assert from 'node:assert/strict'
import { Bleeding } from '../src/anatomy.ts'
import { CombatSim } from '../src/combat.ts'
import { bleed, drainBleed } from '../src/relicArts.ts'

function arena() {
  const sim = new CombatSim({ seed:17, route:true, stage:1, expedition:true })
  assert.ok(sim['spawnEnemy']('grunt',1.4,0,'bones'))
  const enemy = sim['activeEnemies'].at(-1)!
  return { sim, enemy }
}

test('small late wounds cannot steal Sawthorn, katana or automatic kill credit', () => {
  for (const [main, power, small, cuts, bullets, powers] of [
    ['sawthorn', undefined, 'katana', 0, 1, 0],
    ['katana', undefined, 'sawthorn', 1, 0, 0],
    ['katana', 'razorwing', 'katana', 0, 0, 1],
  ] as const) {
    const { sim, enemy } = arena()
    enemy.health = .04
    bleed(enemy, 9, main, power)
    bleed(enemy, .001, small)
    sim['updateEnemies']()
    assert.equal(sim.kills,1)
    assert.deepEqual([sim.tally.cuts,sim.tally.bullets,sim.tally.powers],[cuts,bullets,powers])
    assert.equal(enemy.bleedWeapon,main)
    assert.equal(enemy.bleedPower,power)
    assert.equal(sim.hunt.head,0)
    assert.equal(sim.hunt.bladed,0)
  }
})

test('mixed ownership never changes damage, even across ring wraps and a long rapid volley', () => {
  const aggregate = new Bleeding(), mixed = new Bleeding()
  for (let tick = 0; tick < 540; tick++) {
    if (tick < 450) {
      for (let shot = 0; shot < 3; shot++) {
        const amount = (tick * 3 + shot + 1) / 17
        aggregate.add(amount)
        mixed.add(amount,shot ? 'katana' : 'sawthorn',shot === 2 ? 'razorwing' : undefined)
      }
    }
    assert.equal(mixed.drain(),aggregate.drain())
    assert.equal(mixed.remaining,aggregate.remaining)
  }
  assert.equal(mixed.remaining,0)
  assert.equal(mixed.drain(),0)
})

test('owner changes only as its own 90-tick contributions expire, including a tie and a fresh pool', () => {
  const { enemy } = arena()
  bleed(enemy,90,'katana','razorwing')
  for (let i=0;i<60;i++) assert.equal(drainBleed(enemy),1)
  bleed(enemy,90,'katana')
  assert.equal(drainBleed(enemy),2)
  assert.equal(enemy.bleedPower,'razorwing')
  bleed(enemy,90,'katana','razorwing')
  bleed(enemy,135,'sawthorn')
  // Two independent 1.0 doses of Razorwing beat the fresh 1.5 dose until tick 90.
  for (let i=61;i<90;i++) {
    assert.equal(drainBleed(enemy),4.5)
    assert.equal(enemy.bleedPower,'razorwing')
  }
  for (let i=90;i<150;i++) {
    assert.equal(drainBleed(enemy),3.5)
    assert.equal(enemy.bleedWeapon,'sawthorn')
    assert.equal(enemy.bleedPower,undefined)
  }
  assert.equal(drainBleed(enemy),2.5)
  assert.equal(drainBleed(enemy),0)
  bleed(enemy,45,'pistol')
  assert.equal(drainBleed(enemy),.5)
  assert.equal(enemy.bleedWeapon,'pistol')
  assert.equal(enemy.bleedPower,undefined)
})

test('Blood Mill keeps one share across weapon switches, even after a manual dose joins', () => {
  const { sim, enemy } = arena()
  bleed(enemy,45,'katana','bloodmill')
  bleed(enemy,45,'pistol','bloodmill')
  bleed(enemy,135,'sawthorn')
  bleed(enemy,90,'sawthorn','bloodmill')
  enemy.health = 3.4
  sim['updateEnemies']()
  assert.equal(sim.kills,1)
  assert.equal(enemy.bleedPower,'bloodmill')
  assert.deepEqual([sim.tally.cuts,sim.tally.bullets,sim.tally.powers],[0,0,1])
})
