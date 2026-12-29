import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

function range(breed: 'goatman' | 'bones' = 'goatman') {
  const sim = new CombatSim({seed:4, primary:'rifle', ammo:'armor'})
  assert.ok(sim['spawnEnemy']('grunt',2,0,breed))
  const e = sim['activeEnemies'].at(-1)!
  Object.assign(e,{x:2,y:0,health:1e6,maxHealth:1e6,radius:.4})
  function shot(offset:number, critical=false, radius=.007) {
    const p = sim['fireFriendly'](0,1,'rifle','physical')!
    p.y = offset * e.radius
    p.critical = critical
    p.radius = radius
    sim.tick++
    const start = sim.events.length
    for(let i=0;i<12 && p.active;i++) sim['updateProjectiles']()
    return sim.events.slice(start).find(v=>v.type==='hit')
  }
  return {e,shot}
}

test('central headshots stay on the skull after a horn breaks, without changing the critical multiplier',()=>{
  const {e,shot} = range()
  e.crownCut = .84
  const parts = new Set()
  for(let i=0;i<32;i++) {
    const hit = shot(0,true)!
    assert.equal(hit.zone,'head')
    assert.notEqual(hit.section,'horn')
    assert.ok(hit.power >= 1.22)
    parts.add(hit.section)
  }
  assert.ok(parts.size >= 3)
})

test('the body chord cannot roll a severed arm or leg, the opposite side stays hittable',()=>{
  const {e,shot} = range()
  e.lostArm = e.lostLeg = -1
  assert.equal(shot(.82)?.zone,'core')
  assert.equal(shot(-.82)?.zone,'arm')
  let right = 0
  for(let i=0;i<48;i++) {
    assert.notEqual(shot(.05)?.zone,'leg')
    if (shot(-.05)?.zone==='leg') right++
  }
  assert.ok(right>0)
})

test('an exposed foot follows a locked strike when Liv flanks the windup',()=>{
  const {e,shot} = range()
  const length = Math.hypot(.72,.87)
  Object.assign(e,{strike:0,telegraph:.2,strikeX:.72/length,strikeY:.87/length})
  const hit = shot(length)!
  assert.equal(hit.section,'foot')
  assert.equal(hit.eccentricity,1)
  assert.ok(Math.abs(hit.y - length*e.radius)<1e-6)
  assert.equal(hit.exitX,undefined)
  e.lostLeg = 1
  assert.equal(shot(length),undefined)
})

test('a horn hit stays on the swept surface rather than snapping inside the skull',()=>{
  const {e,shot} = range()
  e.lostArm = -1
  const hit = shot(1.12)!
  assert.equal(hit.section,'horn')
  assert.ok(Math.abs(hit.y - 1.12*e.radius) <= .007)
  assert.equal(hit.exitX,undefined)
  e.crownCut = .84
  assert.equal(shot(1.12),undefined)
})

test('an armor projectile exits along its actual chord, a tangential graze makes no false through-hole',()=>{
  const {e,shot} = range()
  const hit = shot(.6,false,.075)!
  assert.equal(hit.round,'armor')
  assert.ok(Math.abs(hit.y-.6*e.radius)<1e-7)
  assert.ok(Math.abs(hit.exitY!-hit.y)<1e-7)
  assert.ok(Math.abs(hit.exitX!-hit.x-1.6*e.radius)<1e-7)
  const graze = shot(1.05,false,.075)!
  assert.equal(graze.zone,'arm')
  assert.equal(graze.exitX,undefined)
})

test('remaining arm contacts stay on the surviving stump, never on a hand already removed',()=>{
  const {e,shot} = range()
  Object.assign(e,{armSide:-1,armCut:.22})
  for (let i=0;i<16;i++) {
    const hit = shot(.82)!
    assert.equal(hit.zone,'arm')
    assert.ok(hit.limbPoint! * .77 <= e.armCut!)
  }
})

test('an angled piercing path preserves both surface points on the same ray',()=>{
  const sim = new CombatSim({seed:4,primary:'rifle',ammo:'armor'})
  assert.ok(sim['spawnEnemy']('grunt',2,0,'bones'))
  const e = sim['activeEnemies'].at(-1)!
  const dx = .6, dy = .8
  Object.assign(e,{x:2*dx-.2*dy, y:2*dy+.2*dx, radius:.4})
  sim['fireFriendly'](Math.atan2(dy,dx),1,'rifle','physical')
  for(let i=0;i<12;i++) sim['updateProjectiles']()
  const hit = sim.events.find(v=>v.type==='hit')!
  for(const [x,y] of [[hit.x,hit.y],[hit.exitX!,hit.exitY!]]) {
    assert.ok(Math.abs(x*dy-y*dx)<1e-7)
    assert.ok(Math.abs(Math.hypot(x-e.x,y-e.y)-e.radius)<1e-7)
  }
})

test('grouped head contacts retain the original local wound on horned and ordinary bodies',()=>{
  for (const breed of ['goatman','bones'] as const) {
    const {shot}=range(breed)
    const samples = new Map<number,number>()
    const sections = new Set()
    for (let i=0;i<32;i++) {
      const hit=shot(0,true)!
      assert.equal(hit.limbPoint,(hit.scatter!+1)*.5)
      const id=hit.woundId!
      if(samples.has(id)) assert.equal(hit.limbPoint,samples.get(id))
      samples.set(id,hit.limbPoint!)
      sections.add(hit.section)
    }
    assert.ok(samples.size<32 && sections.size>=2,breed+" "+samples.size+" "+[...sections])
  }
})
