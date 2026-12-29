import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { powerMetric } from '../src/cardMetrics.ts'
import { powerWeight } from '../src/refinement.ts'
import type { TrialPower } from '../src/trialArms.ts'
import { castTrial, trialProfile } from '../src/trialPowers.ts'

const cards = [
  'razorwing','soulfang','tidefork','voidloom','cindercoil',
  'bloodmill','redtithe','floodgate','nightveil','blightpool',
] as const

function arena(id: TrialPower, form = false) {
  const sim = new CombatSim({seed:17,autoPowers:{[id]:1}})
  const g = sim['ground']
  g.form = () => form
  function add(x: number, y = 0, health = 1000, radius = .2) {
    assert.ok(sim['spawnEnemy']('grunt',1))
    const e = sim['activeEnemies'].at(-1)!
    Object.assign(e,{x:g.player.x+x,y:g.player.y+y,radius,health,maxHealth:health,attackTimer:999})
    return e
  }
  return {sim,g,add}
}

// Keep the real target selection and physics, isolate damage from build bonuses.
function trace(id: TrialPower, form = true, sig = 0, tech = 0, echo = 0) {
  const {g,add} = arena(id,form)
  const p = trialProfile(id,1,1,false,false,sig,tech,echo,form)
  const hits: {target:Enemy,scale:number}[] = []
  const signs: {cast:boolean,x:number,y:number}[] = []
  g.path = (_,path) => path === 'signature' ? sig : path === 'technique' ? tech : echo
  g.strike = (target,damage) => hits.push({target,scale:Number((damage/p.damage).toFixed(4))})
  g.sign = (_,x,y,_r,_dx,_dy,_element,cast) => signs.push({cast,x,y})
  function fire() {
    assert.equal(castTrial(id,1,g),p.wait)
    assert.equal(signs.filter(s=>s.cast).length,1)
  }
  const scales = (e: Enemy) => hits.filter(h=>h.target===e).map(h=>h.scale)
  return {g,add,fire,scales,hits,signs,p}
}

test('real hits retain card, affinity, independent projectile order and their effects', () => {
  const affinities = ['bleed','siphon','water','hex',undefined] as const
  for (const [i,id] of cards.entries()) {
    const {sim,g,add} = arena(id,true)
    sim.player.health = 40
    const e = add(1.5,0,1000,id === 'tidefork' ? .95 : .2)
    castTrial(id,1,g)
    const hits = sim.events.filter(h=>h.type==='hit')
    const affinity = affinities[i%5]
    assert.deepEqual(hits.map(h=>h.strikeCount),id === 'tidefork' || id === 'razorwing' ? [1,2,3]
      : id === 'cindercoil' ? [1,2] : [1],id)
    assert.ok(hits.every(h=>h.powerId===id && h.affinity===affinity),id)
    if (affinity === 'bleed') assert.equal(e.bleeding?.remaining,90,id)
    if (affinity === 'siphon') assert.ok(Math.abs(sim.player.health-40-(1000-e.health)*.03)<1e-8,id)
    if (affinity === 'water') assert.equal(e.wetUntil,sim.tick+180,id)
    if (affinity === 'hex') assert.equal(e.hexUntil,sim.tick+180,id)
    if (id === 'cindercoil' || id === 'blightpool')
      assert.equal(hits[0].element,id === 'cindercoil' ? 'fire' : 'poison')
  }
})

test('Razor Wing counts each blade at a crossing, stops if the pool slot was reused', () => {
  const a = trace('razorwing')
  const centre = a.add(1.5), side = a.add(2.5,1), gap = a.add(2.5)
  a.fire()
  assert.equal(a.signs.length,3)
  assert.deepEqual(a.scales(centre),[1,.45,.35])
  assert.deepEqual(a.scales(side),[1])
  assert.deepEqual(a.scales(gap),[])
  const b = trace('razorwing')
  b.add(1.5)
  let contacts = 0
  b.g.strike = e => { contacts++; e.generation++ }
  b.fire()
  assert.equal(contacts,1)
})

test('Tide Fork opens two flanking lanes, with one push even at a three-jet overlap', () => {
  const a = trace('tidefork',true,1)
  const stride = .63 + 1.45*a.p.radius
  const centre = a.add(1.5), side = a.add(2,stride), outer = a.add(3,-2*stride)
  const wide = a.add(4,0,1000,.95), missed = a.add(8)
  a.fire()
  assert.equal(a.signs.length,5)
  assert.deepEqual(a.scales(centre),[1.4])
  assert.deepEqual(a.scales(side),[1])
  assert.deepEqual(a.scales(outer),[1])
  assert.deepEqual(a.scales(wide),[1.4,.35,.35])
  assert.equal(wide.knockX,3.3)
  assert.deepEqual(a.scales(missed),[])
})

test('Cinder Coil follows its spiral, the second coil covers a gap in the first', () => {
  for (const form of [false,true]) {
    const a = trace('cindercoil',form,0,0,1)
    const centre = a.add(1.5)
    const inner = a.add(1.5,a.p.radius*.25,100,.05)
    const outer = a.add(1.5,a.p.radius*.75,100,.05)
    a.fire()
    assert.equal(a.signs.length,form ? 2 : 1)
    assert.deepEqual(a.scales(centre),form ? [1,.5] : [1])
    assert.deepEqual(a.scales(inner),[1])
    assert.deepEqual(a.scales(outer),form ? [1.35] : [])
  }
})

test('Blood Mill has a hollow hub before mastery, Blight Pool applies one dose at overlapping petals', () => {
  for (const form of [false,true]) {
    const a = trace('bloodmill',form)
    const near = a.add(1.5), middle = a.add(1.5+a.p.radius), far = a.add(1.5+2*a.p.radius)
    a.fire()
    assert.deepEqual(a.scales(near),[1])
    assert.deepEqual(a.scales(middle),form ? [.6] : [])
    assert.deepEqual(a.scales(far),[1])
    const b = trace('blightpool',form,0,1,1)
    b.add(1.5)
    const shared = b.add(1.5+.75*b.p.radius)
    b.fire()
    assert.equal(b.signs.length,6)
    assert.deepEqual(b.scales(shared),form ? [1.35] : [1])
    assert.equal(shared.slowed,b.g.tick+54)
  }
})

test('a moving chain, a stationary altar and strongest-first bites use separate target priorities', () => {
  const a = trace('voidloom',true,0,0,1)
  const first = a.add(1,0,100), second = a.add(5,0,500), third = a.add(9,0,900)
  a.add(2,0,200)
  a.fire()
  assert.deepEqual(a.hits.map(h=>h.target.id),[first.id,second.id,third.id])
  assert.deepEqual(a.scales(third),[1.45])
  assert.equal(second.held,.45)
  const b = trace('redtithe')
  const weakest = b.add(3,0,10), close = b.add(5,0,700), distant = b.add(6,0,900)
  b.fire()
  assert.deepEqual(b.hits.map(h=>h.target.id),[weakest.id,close.id])
  assert.equal(weakest.slowed,b.g.tick+75)
  assert.deepEqual(b.scales(distant),[])
  const c = trace('soulfang')
  c.add(1,0,100)
  const best = c.add(4,0,800), next = c.add(2,0,600)
  c.fire()
  assert.deepEqual(c.hits.map(h=>h.target.id),[best.id,next.id])
})

test('Night Veil slows its core and pushes the rim, Floodgate only pushes light foes', () => {
  const a = trace('nightveil')
  const core = a.add(2), rim = a.add(4,0,300)
  a.fire()
  assert.equal(core.slowed,a.g.tick+48)
  assert.equal(rim.knockX,4)
  assert.deepEqual(a.scales(core),[1.5])
  assert.deepEqual(a.scales(rim),[1])
  const b = trace('floodgate',true,0,0,1)
  const small = b.add(1.5), large = b.add(5)
  large.kind = 'brute'
  b.fire()
  assert.equal(small.knockX,8.8)
  assert.equal(large.knockX,0)
  assert.deepEqual(b.scales(large),[1.35])
})

test('all ten profiles improve through rank eight without losing their timing or tuning', () => {
  for (const id of cards) {
    let damage = 0, wait = Infinity
    for (let rank=1; rank<=8; rank++) {
      const n = powerWeight(rank)
      const p = trialProfile(id,n,1,false,false,0,0,0,false)
      const tuned = trialProfile(id,n,1,true,true,0,0,0,false)
      assert.ok(p.damage>damage && p.wait<wait && p.wait>0,id)
      assert.equal(tuned.damage,p.damage*1.16,id)
      assert.equal(tuned.radius,p.radius*1.2,id)
      const preview = powerMetric(id,rank,{
        levels:{},path:()=>1,form:true,mask:3,area:1.2,multiplier:1.12,recovery:.85,
      })
      const enhanced = trialProfile(id,n,1.2,true,true,1,1,1,true)
      assert.equal(preview.damage,enhanced.damage*1.12,id)
      assert.equal(preview.interval,Number((Math.round(enhanced.wait*.85)/60).toFixed(2)) + ' s',id)
      assert.match(preview.metric,/\d+ damage/,id)
      assert.ok(preview.facts.find(([key])=>key==='Effect')?.[1],id)
      damage = p.damage
      wait = p.wait
    }
  }
})
