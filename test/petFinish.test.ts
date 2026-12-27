import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { PET_SPECIES } from '../src/pets.ts'

for (const species of PET_SPECIES) test(species + ' only finishes a kill, then returns control without an extra hit', () => {
  for (const lethal of [true,false]) {
    const sim = new CombatSim({ seed: 39, pet: {species, level:2, grade:1, traits:[]} })
    sim['spawnEnemy']('grunt',2)
    const foe = sim['activeEnemies'][0]
    foe.health = foe.maxHealth = lethal ? 1 : 10000
    const pet = sim.pet!
    assert.ok(pet)
    for (let frame=0;frame<220 && !pet.finish;frame++) pet.step(sim['pack'],frame/60)
    assert.equal(pet.finish,lethal ? 1 : 0)
    assert.equal(sim.kills,lethal ? 1 : 0)
    for (let i=0;i<32;i++) pet.step(sim['pack'],4+i/60)
    assert.equal(pet.finish,0)
    assert.equal(sim.kills,lethal ? 1 : 0)
  }
})
