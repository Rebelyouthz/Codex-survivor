import test from 'node:test'
import { drawTrace, plotCall } from '../src/callTrace.ts'
import assert from 'node:assert/strict'
import { BUILDINGS, Progression } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { PETS, PET_SPECIES, type PetSpecies } from '../src/pets.ts'
import { fullWatch, pawPrint } from '../src/nightWatch.ts'
import { type CallForm } from '../src/nightCalls.ts'
import { FEATS, playFeat, aimCall, ghostAt, quietFeat, type FeatTools } from '../src/feats.ts'
import { CombatSim } from '../src/combat.ts'

const buildings = Object.fromEntries(Object.entries(BUILDINGS).map(([id,b])=>[id,b.phases.length]))
const ranks = {oven:1, garden:1, loft:1, beacon:1}
function game(species:PetSpecies, level=8, watch=fullWatch, form?:string) {
  return new Progression({ buildings, workshop:{sorties:24}, homestead:{ nights:20, ranks, watch },
    pets:[{ species, id:'p', level, stage:'adult', assignment:'expedition', form }] })
}

test('two and four different nights teach alternatives only to the right species at the right level, including saves and stale choices',()=>{
  for (const species of PET_SPECIES) {
    const ledger = pawPrint(species,'beacon') | pawPrint(species,'oven')
    const g = game(species,4,ledger)
    const old = g.state
    assert.equal(g.sing('p','hearth',old),false)
    assert.ok(g.sing('p','trail',old))
    assert.equal(g.sing('p',undefined,old),false)
    assert.equal(heroKit(new Progression(g.state)).pet?.form,'trail')
    assert.ok(g.sing('p',undefined,g.state))
    assert.equal(heroKit(g).pet?.form,undefined)
    assert.equal(game(species,6,fullWatch,'hearth').state.pets[0].form,undefined)
    assert.equal(game(species,7,ledger,'hearth').state.pets[0].form,undefined)
    assert.equal(game(species,7,fullWatch,'outside').state.pets[0].form,undefined)
    assert.equal(game(species,7,fullWatch,'hearth').state.pets[0].form,'hearth')
    for(const friend of PET_SPECIES) if (friend!==species)
      assert.equal(game(friend,10,ledger,'trail').state.pets[0].form,undefined)
  }
})
test('real pet casts lock the aim and do not spend a second charge when the call stays held',()=>{
  for(const species of PET_SPECIES) {
    const profile = game(species)
    assert.ok(profile.sing('p','trail',profile.state))
    const sim = new CombatSim({...heroKit(profile),expedition:true,stage:1,seed:101})
    sim.callCharge=1
    const input={aimX:.6,aimY:.8,moveX:0,moveY:0,attack:false,call:true}
    for(let i=0;i<6;i++) sim.step(i?{...input,aimX:-.6}:input)
    assert.equal(sim.call.form,'trail',species)
    assert.ok(Math.abs((sim.call.aimX??0)-.6)<1e-6,species)
    assert.equal(sim.call.t,6)
    assert.equal(sim.callCharge,0)
    assert.equal(sim.call.id,PETS[species].call)
  }
})

type Hit = [number,number,number,number,number]
function cast(species:PetSpecies, form?:CallForm, x=1,y=0) {
  const instance = quietFeat()
  instance.id = PETS[species].call
  aimCall(instance,form,x,y)
  const {ticks}=FEATS[instance.id]
  const hits:Hit[]=[], holds:Hit[]=[], bolts:number[][]=[], warnings:Hit[]=[]
  const ghosts:Hit[]=[]
  const bodies=[{id:1,x:4,y:0,active:true,health:100,maxHealth:100},{id:2,x:-3,y:0,active:true,health:100,maxHealth:100}]
  const tools: FeatTools = {
    x:0,y:0,random:()=>0,foes:()=>bodies,
    strike(a,b,r,d){ hits.push([instance.t,a,b,r,d]);return 0 },
    hold(a,b,r,h){ holds.push([instance.t,a,b,r,h]) },
    bolt(body,damage,jumps){bolts.push([instance.t,body.id,damage,jumps])},
    spirit(){assert.fail('unexpected projectile')},
    sign(id,a,b,r,beat){ warnings.push([instance.t,a,b,r,beat]) },
  }
  for(let t=0;t<ticks;t++){
    playFeat(instance,tools)
    assert.equal(instance.t,t+1)
    if(species==='mossling'||species==='corbie') {
      const first=species==='mossling'?0:(t/6)%3
      const count=species==='mossling'?7:9
      const period=species==='mossling'?1:3
      for(let j=first;t%6===0&&j<count;j+=period){
        const g=ghostAt({...instance,t},j,0,0,{x:0,y:0,z:0})
        ghosts.push([t,g.x,g.y,j,g.z])
      }
    }
  }
  assert.equal(instance.id,'')
  return {hits,holds,bolts,warnings,ghosts}
}

test('all ten alternate calls have distinct footprints, fixed lifetimes and no extra waves, every ghost hits on its own path',()=>{
  const keys=new Set<string>()
  for(const species of PET_SPECIES){
    const base=cast(species)
    for (const choice of [undefined, 'trail', 'hearth'] as const) {
      const {hits,ghosts}=cast(species,choice)
      assert.equal(hits.length,base.hits.length)
      assert.ok(hits.length && hits.every(values=>values.every(Number.isFinite)))
      keys.add(JSON.stringify(hits))
      if(ghosts.length)for(const [t,x,y] of hits) {
        assert.ok(ghosts.some(g=>g[0]===t&&g[1]===x&&g[2]===y))
      }
    }
  }
  assert.equal(keys.size,15)
})
test('the frost gate freezes the two middle spots first and every marked place erupts 26 ticks later, including a rotated aim',()=>{
  for(const [x,y] of [[1,0],[0,-1],[3,4],[0,0]])for(const form of ['hearth','trail'] as const) {
    const {hits,holds,warnings} = cast('knucker',form,x,y)
    assert.equal(hits.length,4)
    for(const [i,h] of hits.entries()){
      const w=warnings.find(v=>v[0]===h[0]-26 && v[4]===1)!
      assert.deepEqual(h.slice(1,4),w.slice(1,4))
      assert.deepEqual(h.slice(0,4),holds[i].slice(0,4))
      const [dx,dy]=[x||y?x/Math.hypot(x,y):0,x||y?y/Math.hypot(x,y):1]
      assert.ok(Math.abs(h[1]*dx+h[2]*dy-(form==='hearth'?3:(i+1)*2.5))<1e-5)
    }
    if(form==='hearth')assert.ok(Math.hypot(hits[0][1],hits[0][2])<Math.hypot(hits[2][1],hits[2][2]))
  }
})
test('a forward storm selects the front line and a guard storm selects the pursuer, howls generalise with the same aim',()=>{
  const {bolts} = cast('sparkwing','trail')
  assert.equal(bolts.length,12)
  assert.ok(bolts.every(b=>b[1]===1&&b[3]===2))
  assert.ok(cast('sparkwing','hearth').bolts.every(b=>b[1]===2&&b[3]===0))
  assert.deepEqual(cast('grim','trail').holds.map(h=>h[1]),[3,6,9])
  assert.deepEqual(cast('grim','hearth').holds.map(h=>h[1]),[0,0,0])
})

test('the trace uses the real cast duration, reach, warning, contact count and jump limits in all fifteen forms',()=>{
  for (const species of PET_SPECIES) for(const form of [undefined, 'trail','hearth'] as const) {
    const pet=heroKit(game(species,9,fullWatch,form)).pet!
    const trace=plotCall(pet,Math.PI/2)
    assert.equal(trace.length,FEATS[PETS[species].call].ticks)
    assert.ok(trace.spots.every(p=>p.tick<trace.length && Number.isFinite(p.x+p.y+p.radius)))
    assert.equal(trace.spots.filter(s=>s.warning).length,species==='knucker'?4:0)
    if(species==='mossling'||species==='corbie')assert.equal(trace.loops.length,species==='mossling'?7:9)
    if(species==='sparkwing'){
      assert.equal(trace.spots.length,12)
      if(form!=='hearth')assert.ok(trace.arcs.length>0)
      for(const spot of trace.spots){
        const links=trace.arcs.filter(a=>a.tick===spot.tick)
        assert.ok(links.length<=(form==='trail'?2:form?0:1))
        assert.ok(links.every(link=>trace.hits.has(link.to) && trace.hits.has(link.from)))
        if(links.length===2)assert.equal(new Set(links.flatMap(link=>[link.from,link.to])).size,3)
      }
    }else assert.equal(trace.arcs.length,0)
    if(species==='grim'&&form==='trail')assert.deepEqual(trace.spots.map(p=>p.x),[3,6,9])
    const repeat=plotCall(pet,Math.PI/2)
    assert.deepEqual(repeat,trace)
  }
})

test('the frozen final drawing keeps every distinct spring when warnings have faded',()=>{
  for (const form of ['trail','hearth'] as const) {
    const trace=plotCall(heroKit(game('knucker',9,fullWatch,form)).pet!,0)
    const rings:number[][]=[]
    const ctx=new Proxy({canvas:{width:282},arc(x:number,y:number,r:number){rings.push([x,y,r])}}, {
      get:(o,key)=>Reflect.get(o,key)??(()=>{}),
    }) as unknown as CanvasRenderingContext2D
    drawTrace(ctx,trace,trace.length,0,'#4fe3e8',14)
    for(const spring of trace.spots.filter(s=>!s.warning)){
      const matches=rings.filter(([x,y,r])=>spring.x===x && spring.y===y && spring.radius===r)
      assert.equal(matches.length,2,'one coloured surface and one outline at each spring')
    }
  }
})
