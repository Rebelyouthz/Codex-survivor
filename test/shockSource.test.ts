import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

function arena() {
  const sim = new CombatSim({primary:'pistol',seed:912})
  sim.cardLevels.shock=1
  const foes=[0,2,4].map(y=>{
    sim['spawnEnemy']('grunt',6,0)
    const foe=sim['activeEnemies'].at(-1)!
    Object.assign(foe,{x:1.6,y,health:900,maxHealth:900})
    return foe
  })
  return {sim,foes}
}

test('electric ammo and Shock have distinct paths; conductivity is local and can never re-arm a jump',()=>{
  const {sim,foes:[a,b,c]}=arena()
  sim.cardLevels['electric-shot']=3
  b.wetUntil=120
  const shot=sim['fireFriendly'](0,100,'pistol',sim.attackElement)!
  for(let i=0;i<60 && shot.active;i++) sim['updateProjectiles']()
  sim['updatePowers']()
  const hits=sim.events.filter(e=>e.type==='hit')
  assert.deepEqual(hits.map(e=>e.targetId),[a.id,b.id,c.id,b.id,c.id])
  assert.deepEqual(hits.map(e=>e.source),['pistol','round-arc','round-arc','shock','shock'])
  const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
  near(hits[1].power,hits[0].power*.9*1.25)
  near(hits[2].power,hits[0].power*.81)
  near(hits[3].power,14*1.25)
  near(hits[4].power,14*.89)
  assert.equal(sim['shockSource'],null)
  assert.equal(sim['shockCharge'],0)
})

test('only manual attacks advance the three-hit counter, and an isolated target cannot arc to itself',()=>{
  const {sim,foes:[a,b,c]}=arena()
  b.x=c.x=40
  const contact=(source:string)=>sim['hit'](a,2,'pistol','physical',1,0,'core',source)
  for(const id of ['level','garb','pet','pool','explosion','conductor']) contact(id)
  assert.equal(sim['shockCharge'],0)
  assert.equal(sim['shockSource'],null)
  contact('pistol')
  contact('pistol')
  assert.equal(sim['shockCharge'],2)
  contact('pistol')
  assert.ok(sim['shockSource'])
  sim['updatePowers']()
  assert.ok(!sim.events.some(e=>e.type==='hit' && e.source==='shock'))
})

test('a visual borrowed from Meteor never transfers its focused damage or burn duration to Cinder Step or a spell',()=>{
  const {sim,foes:[a]}=arena()
  sim['pathRanks'].meteor={focus:3,technique:1}
  sim['areaPower']('meteor',a.x,a.y,1,100,'fire',undefined,'cinder-step')
  assert.equal(a.health,800)
  assert.equal(a.statusTime,1.2)
  sim['hit'](a,100,'pistol','fire',1,0,'core','spell',{powerId:'meteor'})
  assert.equal(a.health,700)
  assert.equal(a.statusTime,1.2)
  sim['areaPower']('meteor',a.x,a.y,1,100,'fire')
  assert.equal(a.health,564)
  assert.ok(Math.abs(a.statusTime-1.8)<1e-5)
})
