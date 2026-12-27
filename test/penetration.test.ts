import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

test('one to four passes use rank, not rounding a rarity bonus or stacking past the cap', () => {
  for (const rank of [0, 1, 2, 3, 4, 5, 8]) {
    const sim = new CombatSim({primary:'pistol'})
    sim.cardLevels.pierce = rank
    sim.quality.pierce = rank * 0.18
    const first = sim['fireFriendly'](0, 100, 'pistol', 'physical')!
    assert.equal(first.hitsRemaining, 1 + Math.min(4, rank))
  }
  const sim = new CombatSim({primary:'machineGun', skills:['piercer'], ammo:'armor'})
  sim.cardLevels.pierce = 8
  assert.equal(sim['fireFriendly'](0, 100, 'machineGun', 'electric')!.hitsRemaining, 5)
})

test('a line of targets sees cumulative resistance and only actual through-hits have exits', () => {
  const sim = new CombatSim({primary:'pistol'})
  sim.cardLevels.pierce = 4
  for (let i=0; i<6; i++) {
    sim['spawnEnemy']('grunt', 6, 0)
    const target = sim['activeEnemies'].at(-1)!
    Object.assign(target, {x: 1.6+i*1.35, y:0, health:900, maxHealth:900})
  }
  const shot = sim['fireFriendly'](0,100,'pistol','physical')!
  const start = shot.damage
  const damage:number[] = []
  for (let i=0; i<48 && shot.active; i++) {
    const before = shot.hitsRemaining
    const power = shot.damage
    sim['updateProjectiles']()
    if (before !== shot.hitsRemaining) damage.push(power/start)
  }
  const expected = [1, .75, .75*.85, .75*.85*.925, .75*.85*.925*.925]
  assert.equal(damage.length, 5)
  damage.forEach((value,i)=>assert.ok(Math.abs(value-expected[i])<1e-8))
  const hits = sim.events.filter(e=>e.type==='hit')
  assert.equal(new Set(hits.map(e=>e.targetId)).size,5)
  for(const [i,hit] of hits.entries()){
    if(i===4) assert.equal(hit.exitX, undefined)
    else assert.ok(hit.exitX! > hit.x && Math.abs(hit.exitY! - hit.y) < 1e-5)
  }
})
