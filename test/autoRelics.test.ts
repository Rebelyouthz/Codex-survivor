import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type SurvivorPowerId } from '../src/combat.ts'
import { AUTO_RELICS, type AutoRelic } from '../src/autoRelics.ts'
import { cardType } from '../src/cardPortrait.ts'
import { combinedAuto, unisons } from '../src/mastery.ts'
import { planDemise } from '../src/demise.ts'
import { SPECIES } from '../src/bestiary.ts'
import { reaction } from '../src/reaction.ts'
import { TERRAIN_CARDS } from '../src/terrainPowers.ts'

function arena(id: AutoRelic, rank = 1, tuned = 0) {
  const sim = new CombatSim({ seed:63, expedition:true, profileLevel:4, autoPowers:{ [id]:rank }, tuning:{ [id]:tuned } })
  sim.tick = 120
  return sim
}
function target(sim: CombatSim, x: number, y = 0, health = 5000) {
  sim['spawnEnemy']('grunt',2)
  const foe = sim['activeEnemies'].at(-1)!
  Object.assign(foe,{ x,y,health,maxHealth:5000,radius:.3 })
  return foe
}
function advance(sim: CombatSim, frames: number) {
  for (let i=0; i<frames; i++) {
    sim['updatePowers']()
    sim.tick++
  }
  return sim.events.filter(e => e.type === 'hit')
}
const near = (a: number,b: number) => assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b)
test('every automatic relic has a live path to the exact damage and cooldown shown on its card', () => {
  for (const card of AUTO_RELICS) {
    const {id} = card
    assert.equal(cardType(card),'auto')
    let previous = 0
    for (let rank=1; rank<=8; rank++) {
      const sim = arena(id,rank)
      const offer = { ...card,level:rank,nextLevel:rank+1 }
      if (rank<8) {
        const paths = sim.optionsFor(offer,true).map(p=>p.id)
        for (const path of ['focus','hunt','cycle','signature','technique','echo'] as const) assert.ok(paths.includes(path),id)
      }
      const preview = sim['tabletPower'](id)
      assert.ok(preview.damage > previous)
      previous = preview.damage
      assert.equal(advance(sim,1).length,0)
      assert.equal(sim.autoRelics.active.length,0)
      target(sim,2)
      const hits = advance(sim,64)
      const cast = sim.events.filter(e=>e.type === 'power' && e.powerPhase === 'cast')
      assert.equal(cast.length,1)
      assert.equal(cast[0].powerId,id)
      assert.equal(hits.length,id==='sunwheel' ? 2 : 1)
      assert.equal(hits[0].powerId,id)
      near(hits[0].power,preview.damage)
      assert.equal(preview.interval,Number((sim['powerWait'][id]/60).toFixed(2))+' s')
      assert.equal(sim.autoRelics.active.length,0)
      const strong = arena(id,rank,2)
      target(strong,2)
      near(advance(strong,64)[0].power,preview.damage*1.16)
    }
  }
})

test('the disc can be steered home and overlapping spikes never shotgun a single target', () => {
  const disc = arena('sunwheel')
  const nearFoe = target(disc,2), farFoe = target(disc,3.25,2)
  advance(disc,22)
  disc.player.y = 4
  const hits = advance(disc,32)
  assert.deepEqual(hits.map(e=>e.targetId),[nearFoe.id,farFoe.id])
  near(hits[1].power,hits[0].power*.65)
  const fan = arena('bonefan',5,1)
  fan['pathRanks'].bonefan = { signature:1,technique:1 }
  const first = target(fan,.24)
  advance(fan,1)
  assert.equal(fan.autoRelics.active.length,9)
  assert.equal(fan.autoRelics.active[0].spec.pierce,3)
  assert.equal(advance(fan,25).filter(e=>e.targetId===first.id).length,1)
})

test('hooks respect heavy armour, beetles seek wounds and rays favour the healthiest in line', () => {
  const hooks = arena('frostchain',4)
  hooks['allocations'].frostchain = { form:true,force:0,tempo:0 }
  const light = target(hooks,2), heavy = target(hooks,3)
  heavy.kind = 'brute'
  assert.equal(advance(hooks,16).length,2)
  assert.ok(light.chill>1.4 && heavy.chill>1.4)
  assert.ok(light.knockX<0 && light.held>.3)
  assert.equal(heavy.held,0)
  const brood = arena('scarab')
  const untouched = target(brood,1), a = target(brood,3,1,700), b = target(brood,6,-1,1250)
  advance(brood,1)
  b.generation++
  assert.deepEqual(advance(brood,45).map(e=>e.targetId),[a.id])
  assert.equal(untouched.health,5000)
  assert.equal(b.health,1250)
  assert.equal(a.statusElement,'poison')
  const beam = arena('prismray')
  target(beam,1,2,500)
  const front = target(beam,3,0,500), rear = target(beam,6)
  assert.deepEqual(advance(beam,16).map(e=>e.targetId).sort(),[front.id,rear.id])
})

test('each mastered pair opens a slot, changes the live attack and clears at a passage', () => {
  for (const { id } of AUTO_RELICS) {
    const partner = unisons.find(pair=>pair[0]===id)![1] as SurvivorPowerId
    const sim = arena(id,8)
    sim['activePowerLevels'][partner] = sim.cardLevels[partner] = 7
    assert.equal(sim.automaticCount,2)
    sim['activePowerLevels'][partner] = sim.cardLevels[partner] = 8
    assert.equal(combinedAuto(sim.cardLevels,partner)?.[0],id)
    assert.equal(sim.automaticCount,1)
    target(sim,3)
    advance(sim,1)
    assert.ok(sim.autoRelics.active[0].spec.pair)
    assert.ok(sim.terrainPowers.active[0].p.paired)
    sim['clearForms']()
    assert.equal(sim.autoRelics.active.length,0)
  }
})

test('each new power owns a recoil and more than one fatal response independent of the held weapon', () => {
  const reactions = new Set<string>()
  for (const {id} of [...AUTO_RELICS,...TERRAIN_CARDS]) {
    const event = { type:'kill', weapon:'pistol', powerId:id, enemyKind:'grunt',zone:'core' } as const
    const sample = { ...event, x:0,y:0,z:0,power:25,dx:1,dy:0,element:'physical' as const }
    reactions.add(JSON.stringify(reaction(sample)))
    const names = new Set<string>()
    for (let seed=0;seed<25;seed++) {
      const result = planDemise(sample,SPECIES.lizard,seed,1)
      names.add(result.name)
      assert.deepEqual(result,planDemise({...sample,weapon:'katana'},SPECIES.lizard,seed,1))
    }
    assert.ok(names.size>=2,id)
  }
  assert.equal(reactions.size,AUTO_RELICS.length+TERRAIN_CARDS.length)
})
