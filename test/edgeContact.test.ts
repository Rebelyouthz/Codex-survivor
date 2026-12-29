import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatEvent, type EnemyKind } from '../src/combat.ts'
import type { Breed } from '../src/bestiary.ts'
import { BLADE_STEP } from '../src/steel.ts'
import { castTrial } from '../src/trialPowers.ts'

function arena(rank = 1) {
  const sim = new CombatSim({ seed:17, expedition:true, autoPowers:{ aura:rank } })
  Object.assign(sim.player, { x:0, y:0, aimX:1, aimY:0 })
  return sim
}
function spawn(sim:CombatSim, kind:EnemyKind = 'grunt', breed?:Breed) {
  assert.ok(sim['spawnEnemy'](kind,2,0,breed))
  const e = sim['activeEnemies'].at(-1)!
  Object.assign(e,{ x:2, y:0, health:1000, maxHealth:1000, attackTimer:99 })
  return e
}
function pulse(sim:CombatSim) {
  sim.events.length = 0
  sim.tick++
  sim['nextPowerTick'].aura = 0
  sim['updatePowers']()
  return sim.events.filter(e=>e.type === 'hit' && e.source === 'aura')
}

test('Rune Guard cuts the facing support, skips missing limbs, jumps and live wings at every rank',()=>{
  for(let rank=1;rank<=8;rank++) {
    const s = arena(rank)
    const guard = spawn(s,'grunt','bones'), brute = spawn(s,'brute','goatman')
    const wing = spawn(s,'wing'), jumper = spawn(s,'grunt','hollow')
    const hunter = spawn(s,'ram')
    Object.assign(guard,{ telegraph:.4, chargeX:0, chargeY:1 })
    Object.assign(hunter,{hunter:true,guise:undefined})
    jumper.z = 1
    const hits = pulse(s)
    assert.equal(hits.length,3)
    assert.ok(hits.every(h=>h.zone === 'leg' && h.edge === 'ring' && h.z === .34 &&
      h.element === (rank < 3 ? 'physical' : 'electric') && h.strikeCount === 1))
    assert.ok(hits.some(h=>h.targetId===brute.id))
    assert.ok(hits.some(h=>h.targetId===hunter.id))
    assert.ok(hits.find(h=>h.targetId===guard.id)!.eccentricity! > 0)
    guard.lostLeg = 1
    wing.crippled = 1
    assert.ok(pulse(s).find(h=>h.targetId===guard.id)!.eccentricity! < 0)
    assert.equal(wing.health,1000)
    wing.z = 0
    assert.equal(pulse(s).find(h=>h.targetId===wing.id)!.zone,'head')
    assert.equal(jumper.health,1000)
  }
})

test('Shield Gap rejects rear damage, Firestorm retains its heat, Dragon Breath has no cutting edge',()=>{
  const s = arena(8), rear = spawn(s), front = spawn(s)
  rear.x = -2
  s['allocations'].aura = { form:true, force:0, tempo:0 }
  s['haloPulse'] = 2
  s.cardLevels.firestorm = 1
  const hits = pulse(s)
  assert.deepEqual(hits.map(h=>[h.targetId,h.element,h.zone]),[[front.id,'fire','leg']])
  assert.equal(rear.health,1000)
  s.events.length = 0
  s['castArcana']('emberfan',1)
  const breath = s.events.find(h=>h.type==='hit' && h.source==='spell')!
  assert.equal(breath.powerId,'aura')
  assert.equal(breath.zone,'core')
  assert.equal(breath.edge,undefined)
})

test('a pulse crosses distinct supporting spider legs, never the raised hooks, a missing knee or a worm leg',()=>{
  const s = arena()
  const spider = spawn(s,'ram'), worm = spawn(s)
  Object.assign(spider,{guise:undefined,hunter:false,telegraph:.2,chargeX:-1,chargeY:0})
  worm.denizen = 'worm'
  const legs = new Set<number>()
  for(let i=0;i<6;i++) {
    const hits = pulse(s)
    assert.equal(hits.find(e=>e.targetId===worm.id)!.zone,'core')
    const knee = hits.find(e=>e.targetId===spider.id)!
    const part = s.events.find(e=>e.type==='sever')!
    assert.equal(part.edge,'ring')
    assert.equal(knee.spiderLeg,part.spiderLeg)
    assert.equal(knee.x,part.x)
    legs.add(knee.spiderLeg!)
  }
  assert.deepEqual([...legs].sort(),[1,2,3,5,6,7])
  assert.equal(pulse(s).find(e=>e.targetId===spider.id)!.zone,'core')
  assert.equal(s.events.some(e=>e.type==='sever'),false)
})

test('Shears keeps both counter-rotating contacts at a crossing, stops at one lethal contact',()=>{
  for(const hp of [1000,1]) {
    const s = new CombatSim({ seed:17, expedition:true, autoPowers:{ blades:1 } })
    const e = spawn(s,'grunt','bones')
    s['allocations'].blades = {form:true,force:0,tempo:0}
    Object.assign(s.blades,{until:100,angle:Math.PI/2 - BLADE_STEP/2})
    Object.assign(e,{ x:0, y:2.3, health:hp })
    s['turnBlades']()
    const cuts = s.events.filter(h=>h.type==='hit')
    assert.ok(cuts.every(h=>h.edge==='knife' && h.powerId==='blades'))
    if(hp>1) {
      assert.deepEqual(cuts.map(h=>h.strikeCount),[1,2])
      assert.ok(cuts[0].dx*cuts[1].dx<0 && cuts[0].eccentricity!*cuts[1].eccentricity!<0)
    } else {
      assert.equal(cuts.length,1)
      const kill = s.events.filter(h=>h.type==='kill')
      assert.equal(kill.length,1)
      for(const field of ['edge','limbPoint','section','eccentricity'] as const) assert.equal(kill[0][field],cuts[0][field])
    }
  }
})

test('a Forked briar launch resolves two, one or zero real cutters at 62 percent each without bullet channels',()=>{
  for (const [offset,count] of [[0,2],[.5,1],[1.3,0]]) {
    const s = new CombatSim({seed:17,primary:'sawthorn'})
    s['pathRanks'].sawthorn = {signature:1}
    const e = spawn(s,'grunt','bones')
    Object.assign(e,{y:offset,radius:.4})
    Object.assign(s.player,{aimX:1,aimY:0})
    s['attack']()
    for(let i=0;i<10;i++) s['updateProjectiles']()
    const hits = s.events.filter(h=>h.type==='hit')
    assert.equal(hits.length,count)
    assert.ok(Math.abs(1000-e.health-24*.62*count)<1e-8)
    assert.ok(hits.every(h=>h.edge==='hook' && !h.round && !h.perforated && h.affinity==='bleed'))
    if(count===2) {
      assert.deepEqual(hits.map(h=>h.strikeCount),[1,2])
      assert.ok(hits[0].eccentricity!*hits[1].eccentricity!<0)
    }
  }
})

test('Blood Mill and Razor Wing retain their actual cut and dose independently of the held gun',()=>{
  for(const id of ['bloodmill','razorwing'] as const) {
    const s = arena()
    const e = spawn(s,'grunt','bones')
    s['allocations'][id]={form:true,force:0,tempo:0}
    castTrial(id,1,s['ground'])
    const hits: CombatEvent[] = s.events.filter(h=>h.type==='hit')
    assert.equal(hits.length,id==='bloodmill'?1:3)
    assert.ok(hits.every(h=>h.edge===(id==='bloodmill'?'saw':'cross') && h.affinity==='bleed'))
    if(id==='bloodmill') assert.equal(hits[0].zone,'leg')
    else assert.ok(hits[0].eccentricity!*hits[1].eccentricity!<0)
    assert.equal(e.bleeding?.remaining,90)
  }
})

test('katana repeat strokes keep the local contact even as the hit reaction cycles',()=>{
  const s = arena(), e = spawn(s,'grunt','bones')
  e.x = 1.4
  e.y = .3
  for(let i=0;i<5;i++) s['swing'](2,false,false,1,0,'crosscut',1)
  const hits = s.events.filter(h=>h.type==='hit')
  assert.equal(new Set(hits.map(h=>h.responseVariant)).size,5)
  assert.equal(new Set(hits.map(h=>h.limbPoint)).size,1)
  assert.ok(hits[4].tissue! > hits[0].tissue!)
  e.y = -.3
  s['swing'](2,false,false,1,0,'crosscut',1)
  assert.notEqual(s.events.filter(h=>h.type==='hit').at(-1)!.limbPoint,hits[0].limbPoint)
})

test('a remaining stump above the ring is not a second leg and a boss never loses a support',()=>{
  const s = arena(8), e = spawn(s,'grunt','bones'), boss = spawn(s,'boss')
  Object.assign(e,{lostLeg:1,legSide:-1,legCut:.19})
  Object.assign(boss,{health:100,maxHealth:100})
  const hits = pulse(s)
  assert.equal(hits.find(h=>h.targetId===e.id)!.zone,'core')
  assert.equal(hits.find(h=>h.targetId===boss.id)!.zone,'leg')
  assert.equal(boss.legCut,1)
  assert.equal(!!boss.lostLeg,false)
})

test('a lingering power cannot borrow the held katana to complete Sawtooth',()=>{
  for (const id of ['ravens','blades'] as const) {
    const s = arena()
    const e = spawn(s,'grunt','bones')
    s['pathRanks'][id] = {echo:1}
    s['hit'](e,10,'katana','physical',1,0,'core',id,{ powerId:id })
    assert.ok(e.wound)
    e.health = .01
    s['updateEnemies']()
    assert.equal(s.tally.powers,1)
    assert.equal(s.tally.cuts,0)
    assert.equal(s.events.find(a=>a.type==='kill')?.edge,undefined)
  }
})

test('overlapping slow wounds pay the largest surviving source without refreshing its damage',()=>{
  const s = arena()
  const e = spawn(s,'grunt','bones')
  s['addWound'](e,9,'pistol','blades')
  s['addWound'](e,.01,'katana')
  assert.equal(e.woundPower,'blades')
  for(let i=0;i<60;i++) s['updateEnemies']()
  assert.ok(e.wound! > 0 && e.wound! < 4)
  const prior = e.wound!
  s['addWound'](e,4,'katana')
  assert.equal(e.wound,prior+4)
  assert.equal(e.woundWeapon,'katana')
  assert.equal(e.woundPower,undefined)
  s['addWound'](e,.001,'pistol','ravens')
  e.health=.001
  s['updateEnemies']()
  assert.equal(s.tally.cuts,1)
  assert.equal(s.tally.powers,0)
})
