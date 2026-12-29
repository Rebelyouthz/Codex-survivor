import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Bleeding, Tissue, meteorContact, sectionOf } from '../src/anatomy.ts'
import { CombatSim, type CombatEvent, type WeaponId } from '../src/combat.ts'
import { planDemise } from '../src/demise.ts'

function arena(hp = 1000) {
  const sim = new CombatSim({seed: 346, primary:'pistol'})
  assert.ok(sim['spawnEnemy']('grunt',1))
  const e = sim['activeEnemies'].at(-1)!
  Object.assign(e,{x:sim.player.x + 2,y:sim.player.y,health:hp,maxHealth:hp,radius:.4})
  function hit(w: WeaponId, amount=10, element: CombatEvent['element']='physical') {
    const start = e.health
    sim['hit'](e,amount,w,element,1,0,'core',w,{born:sim.tick})
    return start - e.health
  }
  return {sim,e,hit}
}

test('two actual contacts keep their launch rank, separate entry counts and one shared lethal response',()=>{
  const {sim,e} = arena()
  sim.cardLevels.pistol = 3
  for (const a of [0,.025,.78]) sim['fireFriendly'](a,8,'pistol','physical')
  sim.cardLevels.pistol = 4
  for(let i=0;i<10;i++)sim['updateProjectiles']()
  const shots = sim.events.filter(ev=>ev.type==='hit' && ev.targetId===e.id)
  assert.deepEqual(shots.map(e=>e.strikeCount),[1,2])
  assert.deepEqual(shots.map(e=>e.rank),[3,3])
  assert.ok(shots.every(s=>s.section && s.tissue && s.limbPoint !== undefined))
  sim.tick++
  sim['hit'](e,2000,'pistol','physical',1,0,'head','pistol',{born:sim.tick,exitDistance:.55})
  const last = [...sim.events].reverse().find(e=>e.type==='hit')!, death = sim.events.find(e=>e.type==='kill')!
  assert.equal(last.strikeCount,1)
  for(const key of ['responseVariant','section','limbPoint','tissue','strikeCount','rank'] as const) {
    assert.notEqual(last[key],undefined,key)
    assert.equal(death[key],last[key],key)
  }
  assert.equal(death.exitX,undefined)
})

test('interleaved shots retain their own count, each site accumulates locally and a reused body starts clean',()=>{
  const t = new Tissue()
  const e = {weapon:'shotgun',zone:'leg',eccentricity:.8,trauma:.2} as CombatEvent
  t.record(e,7,undefined,.94)
  assert.equal(e.section,'foot')
  t.record(e,8,undefined,.92)
  assert.equal(e.strikeCount,1)
  t.record(e,7,undefined,.92)
  assert.equal(e.strikeCount,2)
  assert.ok(e.tissue! > .59)
  e.eccentricity = -.8
  t.record(e,7,undefined,.91)
  assert.ok(e.tissue! < .21)
  t.reset()
  t.record(e,7,undefined,.9)
  assert.equal(e.strikeCount,1)
  assert.equal(sectionOf('head',.98,'wendigo'),'horn')
  assert.equal(sectionOf('head',.98,'troll'),'crown')
  assert.deepEqual([.08,.3,.56,.81].map(meteorContact),['head','core','arm','leg'])
})

test('bleeds have independent expiries with no tail after tick 90 of the last wound',()=>{
  const b = new Bleeding()
  b.add(90)
  for(let i=0;i<60;i++)assert.equal(b.drain(),1)
  b.add(180)
  for(let i=0;i<30;i++)assert.equal(b.drain(),3)
  for(let i=0;i<60;i++)assert.equal(b.drain(),2)
  assert.equal(b.drain(),0)
  assert.equal(b.remaining,0)
})
test('actual damage paid controls lifesteal. No overkill, revival or dummy farming',()=>{
  const {sim,e,hit} = arena(4)
  sim.player.health=30
  hit('veindrinker',800)
  assert.ok(!e.active)
  assert.ok(Math.abs(sim.player.health-30.12)<1e-8)
  const b=arena()
  b.sim.player.health=20
  b.e.practiceDummy=true
  b.hit('veindrinker')
  assert.equal(b.sim.player.health,20)
  b.e.practiceDummy=false
  b.sim.player.health=0
  b.hit('veindrinker')
  assert.equal(b.sim.player.health,0)
})
test('native curses do not amplify their own first hit. Water combines with ice and expires on the exact tick',()=>{
  const a=arena(), b=arena()
  const near=(a:number,b:number)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b)
  near(a.hit('wraithbell'),b.hit('wraithbell'))
  a.hit('wraithbell')
  a.e.tracks?.clear()
  near(a.hit('pistol'),arena().hit('pistol')*1.12)
  a.sim.tick+=180
  a.e.tracks?.clear()
  near(a.hit('pistol'),arena().hit('pistol'))
  a.hit('tidecoil')
  near(a.hit('pistol',10,'ice'),arena().hit('pistol',10,'ice')*1.25)
  a.sim.tick+=180
  a.e.tracks?.clear()
  const iced=arena()
  iced.hit('pistol',10,'ice')
  near(a.hit('pistol',10,'electric'),iced.hit('pistol',10,'electric'))
})
