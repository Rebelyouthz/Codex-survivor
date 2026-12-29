import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim } from '../src/combat.ts'

function spawn(sim: CombatSim) {
  sim['spawnEnemy']('grunt', 6, 0)
  const foe = sim['activeEnemies'].at(-1)!
  foe.health = foe.maxHealth = 1000
  return foe
}

function finishTick(sim: CombatSim) {
  sim['activeEnemies'].at(-1)!.health = .01
  sim.events.length = 0
  sim['updateEnemies']()
  const deaths = sim.events.filter(e => e.type === 'kill')
  assert.equal(deaths.length, 1)
  assert.equal(deaths[0].lingering, true)
  return deaths[0]
}

test('a late burn or poison kill retains its source without awarding the borrowed pistol', () => {
  for (const source of ['pet', 'garb', 'level'] as const) {
    const sim = new CombatSim({ primary: 'pistol', pet: { species: 'grim', traits: [], grade: 1, level: 2 } })
    const foe = spawn(sim)
    if (source === 'pet') sim['pack'].hit(foe, 1, 'fire', 1, 0)
    else sim['hit'](foe, 1, 'pistol', source === 'garb' ? 'poison' : 'fire', 1, 0, 'core', source)
    const death = finishTick(sim)
    assert.equal(death.source, source)
    assert.equal(sim.tally.bullets, 0)
    assert.equal(sim.hunt.sidearm, 0)
    assert.equal(sim.hunt.poison, Number(source === 'garb'))
    assert.equal(sim.tally.burned, Number(source !== 'garb'))
  }
})

test('the last elemental application owns the tick, even after a physical hit', () => {
  for (const source of ['bloom', 'pool', 'spell', 'pistol'] as const) {
    const sim = new CombatSim({ primary: 'rifle' })
    const foe = spawn(sim)
    sim['hit'](foe, 1, 'rifle', 'fire', 1, 0, 'core', 'aura', { powerId: 'aura' })
    sim['trapHit'](foe, 'bloom', 1, 0, .1, 'fire')
    if (source === 'pool') sim['hit'](foe, 1, 'mortar', 'poison', 0, 0, 'leg', source)
    if (source === 'spell') sim['hit'](foe, 1, 'pistol', 'fire', 1, 0, 'core', source, { powerId: 'meteor' })
    if (source === 'pistol') sim['hit'](foe, 1, 'pistol', 'fire', 1, 0, 'core', source)
    sim['hit'](foe, 1, 'rifle', 'physical', 1, 0, 'core', 'rifle')
    const death = finishTick(sim)
    assert.equal(death.source, source)
    assert.equal(death.weapon, source === 'pool' ? 'mortar' : source === 'bloom' ? 'enemy' : 'pistol')
    assert.equal(death.powerId, source === 'spell' ? 'meteor' : undefined)
    assert.equal(sim.trapKills, Number(source === 'bloom'))
    assert.equal(sim.tally.powers, Number(source === 'spell'))
    assert.equal(sim.hunt.sidearm, Number(source === 'pistol'))
  }
})

test('a late burn carries the original source into the Warden finale without paying a kill', () => {
  const sim = new CombatSim({ route: true, stage: 2, wardenFinales: true })
  sim['spawnEnemy']('boss', 4)
  const boss = sim['activeEnemies'].at(-1)!
  sim['hit'](boss, 1, 'pistol', 'fire', 1, 0, 'core', 'pet')
  boss.health = .01
  sim['updateEnemies']()
  assert.equal(sim.finale?.blow.source, 'pet')
  assert.equal(sim.finale?.blow.element, 'fire')
  assert.equal(sim.kills, 0)
})

test('recycled foes and events forget delayed status ownership', () => {
  const sim = new CombatSim()
  const foe = spawn(sim)
  sim['hit'](foe, 1, 'pistol', 'fire', 1, 0, 'core', 'spell', { powerId: 'meteor' })
  const death = finishTick(sim)
  const next = spawn(sim)
  assert.equal(next, foe)
  assert.equal(next.statusSource, undefined)
  assert.equal(next.statusWeapon, undefined)
  assert.equal(next.statusPower, undefined)
  sim.events.length = 0
  sim['kill'](next, 'pistol', 'fire', 1, 0, 'head', undefined, 'mirror')
  const direct = sim.events.find(e => e.type === 'kill')!
  assert.equal(direct, death)
  assert.equal(direct.lingering, undefined)
  assert.equal(direct.source, 'mirror')
})
