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

test('five meteor releases compress only the struck side, with a gentler load at the rim',()=>{
  for (const [zone,limb] of [['arm',3],['leg',5],['core',0],['head',1]] as const) {
    const names = new Set<string>()
    for(let i=0;i<5;i++){
      const e = {powerId:'meteor',source:'power',weapon:'pistol',element:'fire',zone,
        x:0,y:0,z:1,dx:1,dy:0,responseVariant:i,limbPoint:.39,eccentricity:.55,blastRadiusFraction:.04} as CombatEvent
      const centre=planDemise(e,{height:1.9,inside:'blood'},99,2)
      const rim=planDemise({...e,blastRadiusFraction:.9},{height:1.9,inside:'blood'},99,2)
      assert.ok(centre.cuts.some(x=>x.limb===limb))
      assert.equal(centre.compact?.limb,limb)
      assert.ok(centre.compact!.ratio<rim.compact!.ratio)
      assert.equal(centre.crush,0)
      names.add(centre.name)
    }
    assert.equal(names.size,5)
  }
})

test('a grazing projectile reaches an exposed hand, misses a lost one and cannot drill an invented torso',()=>{
  for (const missing of [false,true]) {
    const {sim,e}=arena()
    e.breed='acolyte'
    e.lostArm=missing ? -1 : 0
    const shot=sim['fireFriendly'](0,20,'rifle','physical')!
    shot.radius=.009
    shot.y=e.y+e.radius*1.23
    shot.hitsRemaining=3
    for(let i=0;i<12;i++)sim['updateProjectiles']()
    const hit=sim.events.find(v=>v.type==='hit' && v.targetId===e.id)
    if (missing) assert.equal(hit,undefined)
    else {
      assert.equal(hit?.section,'hand')
      assert.equal(hit?.eccentricity,-1)
      assert.equal(hit?.exitX,undefined)
    }
  }
})

test('outer horn is hittable once, while a human at the same offset remains outside the shot',()=>{
  for (const breed of ['goatman','acolyte'] as const) {
    const {sim,e}=arena()
    e.breed=breed
    e.armCut=.1
    e.armSide=-1
    const shot=sim['fireFriendly'](0,230,'rifle','physical')!
    shot.radius=.007
    shot.y=e.y+e.radius*1.12
    for(let i=0;i<12;i++)sim['updateProjectiles']()
    const hit=sim.events.find(v=>v.type==='hit' && v.targetId===e.id)
    if (breed==='goatman'){
      assert.equal(hit?.section,'horn')
      assert.ok(e.crownCut! < .9)
      const follow=sim['fireFriendly'](0,30,'rifle','physical')!
      follow.radius=.007
      follow.y=e.y+e.radius*1.12
      for(let i=0;i<12;i++)sim['updateProjectiles']()
      assert.equal(sim.events.filter(v=>v.type==='hit' && v.targetId===e.id).length,1)
    } else assert.equal(hit,undefined)
  }
})

test('the cartridge travels with the projectile after a loadout change',()=>{
  const {sim,e}=arena()
  sim['origin'].weaponAmmo={pistol:'dumdum'}
  sim['fireFriendly'](0,12,'pistol','physical')
  sim['origin'].weaponAmmo={pistol:'armor'}
  for(let i=0;i<12;i++) sim['updateProjectiles']()
  assert.equal(sim.events.find(v=>v.type==='hit' && v.targetId===e.id)?.round,'dumdum')
})

function firingLine(primary: 'pistol' | 'shotgun') {
  const sim = new CombatSim({seed:4, primary})
  sim['allocations'][primary] = {form:true,force:0,tempo:0}
  Object.assign(sim.player,{aimX:1,aimY:0})
  for (const x of [2,3.6,5.2]) {
    assert.ok(sim['spawnEnemy']('grunt',2,0,'bones'))
    Object.assign(sim['activeEnemies'].at(-1)!,{x,y:0,health:10000,maxHealth:10000,radius:.4})
  }
  return sim
}

test('Dead Reckoning inherits the fired round and rank, a fresh trigger uses the new loadout',()=>{
  const sim = firingLine('pistol')
  sim['origin'].weaponAmmo = {pistol:'dumdum'}
  sim.cardLevels.pistol = 3
  sim['ricochet'] = true
  sim['attack']()
  sim['origin'].weaponAmmo = {pistol:'armor'}
  sim.cardLevels.pistol = 7
  for(let i=0;i<14;i++) sim['updateProjectiles']()
  const hits = sim.events.filter(e=>e.type==='hit')
  assert.deepEqual(hits.map(e=>[e.round,e.rank]),[['dumdum',3],['dumdum',3]])
  assert.notEqual(hits[0].targetId,hits[1].targetId)
  assert.ok(Math.abs(hits[1].power - .45*hits[0].power) < 1e-8)
  sim['attackTimer'] = 0
  sim['attack']()
  for(let i=0;i<14;i++) sim['updateProjectiles']()
  const fresh = sim.events.filter(e=>e.type==='hit').slice(hits.length)
  assert.equal(fresh.length,2)
  assert.ok(fresh.every(e=>e.round==='armor' && e.rank===7))
})

test('Wedge replaces first-pass resistance with 50%, keeps pass upgrades and resumes normal resistance',()=>{
  for(const upgraded of [false,true]) {
    const sim = firingLine('shotgun')
    if (upgraded) {
      sim['pathRanks'].shotgun = {through:1}
      sim['pathRanks'].pierce = {p2:1}
    }
    sim['attack']()
    const slug = sim['activeProjectiles'].find(p=>p.charged)!
    const start = slug.damage, energy:number[] = []
    for(let i=0;i<14 && slug.active;i++) {
      const remaining = slug.hitsRemaining
      const power = slug.damage
      sim['updateProjectiles']()
      if (remaining !== slug.hitsRemaining) energy.push(power/start)
    }
    const gain = 1.15 * 1.05
    const expected = upgraded ? [1,.5*gain,.5*gain*.85*gain] : [1,.5]
    assert.equal(energy.length,expected.length)
    energy.forEach((value,i)=>assert.ok(Math.abs(value-expected[i]) < 1e-8))
  }
})

test('all five passive cards apply to a real hit without boosting the shot that first sets the mark',()=>{
  const {sim,e,hit}=arena()
  sim.player.health=30
  for (const id of ['scarlet-thread','hollow-heart','rimeheart','drowned-pearl','witch-oath']) sim.cardLevels[id]=1
  const base=arena().hit('pistol')
  const dealt=hit('pistol')
  assert.ok(Math.abs(dealt-base)<1e-6)
  assert.ok(sim.player.health>30 && sim.player.health<31)
  assert.ok(e.chill>0 && e.wetUntil!>sim.tick && e.curseUntil!>sim.tick && e.bleeding?.remaining===90)
  e.tracks?.clear()
  const empowered=hit('pistol',10,'electric')
  assert.ok(empowered>arena().hit('pistol',10,'electric')*1.25)
})

test('the visual queue cap never disables local injury or drops the next hit into a pooled event',()=>{
  const {sim,e}=arena()
  e.breed='goatman'
  while(sim.events.length<512) sim['emit']('hit',1,1,1)
  const last=sim.events.at(-1)!
  sim['hit'](e,260,'rifle','physical',1,0,'head','rifle',{born:sim.tick,point:.95})
  assert.equal(e.crownCut,.84)
  assert.equal(sim.events.length,512)
  assert.equal(last.section,undefined)
  sim.events.length=0
  sim['hit'](e,6,'pistol','physical',1,0,'leg','pistol',{born:sim.tick,point:.87})
  const next=sim.events.find(v=>v.type==='hit')!
  assert.equal(next.section,'foot')
  assert.equal(next.strikeCount,1)
})
