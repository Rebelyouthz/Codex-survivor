import { test } from 'node:test'
import assert from 'node:assert/strict'
import { courts, tepeApproach, gates, tepeHeight, tepeMove, tepeSpace, tepeDeposits } from '../src/tepePlan.ts'
import { FieldWork } from '../src/field.ts'
import { CombatSim } from '../src/combat.ts'

test('straight paths to the Prism Stone and out to the ridge remain open, across a six-riser sill', () => {
  const sim = new CombatSim({ route:true, stage:2, seed:4 })
  const stone = sim.objectives[0], door = sim.objectives[3]
  const p = sim.player
  let peak = 0, previous = 0
  for (const to of [stone, door]) {
    const sx = p.x, sy = p.y
    for (let i=1;i<=360;i++) {
      const x = sx+(to.x-sx)*i/360, y = sy+(to.y-sy)*i/360
      p.x = x
      p.y = y
      tepeMove(p)
      assert.ok(Math.hypot(p.x-x,p.y-y)<1e-6)
      const h = tepeHeight(x,y)
      assert.ok(Math.abs(h-previous)<.026)
      peak = Math.max(peak,h)
      previous = h
    }
    assert.equal(previous,0)
  }
  assert.ok(peak>.55)
})

test('four breaks each way, solid pillars, and the same wood after a second furnishing', () => {
  for (const q of courts) {
    for(const angle of gates) for (let r=.7;r<1.38;r+=.04) {
      const u = q.rx*r*Math.sin(angle), v = q.rz*r*Math.cos(angle)
      const x = q.x+q.c*u+q.s*v, y = q.z-q.s*u+q.c*v
      const walker = {x,y,radius:.38}
      tepeMove(walker)
      assert.deepEqual(walker,{x,y,radius:.38})
    }
    for (const side of [-1,1]) {
      const u=side*2.7*q.scale, v=-1.6*q.scale
      const x = q.x+q.c*u+q.s*v, y = q.z-q.s*u+q.c*v
      const walker = {x,y,radius:.38}
      tepeMove(walker)
      assert.ok(Math.hypot(x-walker.x,y-walker.y)>.94)
      assert.equal(tepeSpace(x,y,.4),false)
    }
    assert.equal(tepeSpace(q.x+q.s*q.rz,q.z+q.c*q.rz,1),false)
  }
  const {nodes} = new FieldWork(false,1)
  const kinds = nodes.map(n => n.kind)
  tepeDeposits(nodes)
  const first = structuredClone(nodes)
  tepeDeposits(nodes)
  assert.deepEqual(nodes,first)
  assert.deepEqual(nodes.map(n => n.kind),kinds)
  assert.ok(nodes.every(n => tepeSpace(n.x,n.y,.47)))
})

test('pursuit goes through the court entrances from either side without crossing the stonework', () => {
  for(const q of courts) for (const inward of [true,false]) {
    const target = inward ? {x:q.x,y:q.z} : {x:0,y:0}
    const radius = inward ? 12 : 5
    for (let i=0;i<24;i++) {
      const a=i*Math.PI/12
      const enemy = {x:q.x+radius*Math.sin(a),y:q.z+radius*Math.cos(a),radius:.38}
      for (let n=0;n<1000;n++) {
        const d = Math.hypot(target.x-enemy.x,target.y-enemy.y)
        if (d<.2) break
        enemy.x += (target.x-enemy.x)*.04/d
        enemy.y += (target.y-enemy.y)*.04/d
        tepeMove(enemy,target)
      }
      assert.ok(Math.hypot(enemy.x-target.x,enemy.y-target.y)<.2)
    }
  }
})

test('the actual direction arrow leads to the stone from all bearings, past walls and uprights',()=>{
  for(const q of courts)for(let i=0;i<64;i++){
    const angle=i*Math.PI/32
    const walker={x:q.x+13*Math.sin(angle),y:q.z+13*Math.cos(angle),radius:.38}
    const target={x:q.x,y:q.z}
    for(let n=0;n<550;n++){
      if(Math.hypot(walker.x-target.x,walker.y-target.y)<1.15)break
      const next=tepeApproach(walker,target)
      const length=Math.hypot(walker.x-next.x,walker.y-next.y)
      const f=.073/Math.max(.073,length)
      walker.x+=(next.x-walker.x)*f
      walker.y+=(next.y-walker.y)*f
      tepeMove(walker)
    }
    assert.ok(Math.hypot(walker.x-target.x,walker.y-target.y)<1.15,'gate '+i+' '+JSON.stringify(walker))
  }
})

test('the approach altar stays reachable even when furnished before the scenery is built', () => {
  for (const seed of [101, 102, 103, 104, 105, 106]) {
    const sim = new CombatSim({ route: true, stage: 2, seed, expedition: true, profileLevel: 20 })
    const altar = sim.altars.find((a) => a.phase === 1)!
    assert.ok(tepeSpace(altar.x, altar.y, .5), 'unreachable altar for seed ' + seed)
  }
})
