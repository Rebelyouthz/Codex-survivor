import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type InputFrame } from '../src/combat.ts'
import { MawGrip } from '../src/mawGrip.ts'

const still = {moveX:0, moveY:0, aimX:0, aimY:1, attack:false}
function encounter(cover=false) {
  const s=new CombatSim({seed:68, route:true, profileLevel:3, expedition:true, blastBlocked:()=>cover})
  const p=s.player
  Object.assign(p,{x:0,y:0,aimX:0,aimY:1,invulnerable:0})
  s['spawnEnemy']('grunt',4)
  const w=s['activeEnemies'][0], b=s.burrow
  b.x=0; b.y=2.35
  b.wake(w,'worm',102)
  s['spawnTimer']=10
  const g=b.grip
  let height=0
  function approach() {
    for(let i=0;i<70&&!g.active;i++){
      s['updateEnemies']()
      height=Math.max(height,w.z)
    }
    return height
  }
  function advance(ticks:number,input:Partial<InputFrame>={}) {
    for(let i=0;i<ticks;i++) s.step({...still,...input})
  }
  return {s,p,w,b,g,approach,advance}
}
test('a live jump leaves the floor and a player can avoid its committed line',()=>{
  for (const avoid of ['dash','side','wall','guard','vault']) {
    const {s,p,w,g,approach}=encounter(avoid==='wall')
    s['updateEnemies']()
    if(avoid==='dash') p.invulnerable=1
    if(avoid==='side') p.x=2.1
    if(avoid==='guard') p.blocking=true
    if(avoid==='vault') p.z=.9
    assert.ok(approach()>.78)
    assert.ok(!g.active,avoid)
    assert.ok(w.z<.01)
    if(avoid!=='guard') assert.equal(p.health,p.maxHealth)
  }
})
test('two fresh inputs fire one counter, pause hostile time and leave the loadout untouched',()=>{
  const {p,w,s,g,b,approach,advance}=encounter()
  const hp=p.health
  assert.ok(approach()>.78)
  assert.equal(g.phase,'cling')
  const before=[s.tick,p.magazine,p.reserve,p.weapon]
  advance(16,{attack:true,moveY:1})
  assert.ok(g.waiting)
  assert.equal(p.y,0)
  advance(1,{finish:true})
  advance(50,{finish:true})
  assert.equal(g.phase,'aim')
  assert.equal(s.kills,0)
  advance(1)
  advance(1,{finish:true})
  advance(2)
  assert.equal(s.kills,0)
  advance(1)
  assert.equal(s.kills,1)
  assert.equal(b.foe,undefined)
  assert.ok(!w.active)
  assert.equal(s.events.filter(e=>e.type==='kill'&&e.denizen==='worm'&&e.weapon==='pistol').length,1)
  assert.ok(s.events.some(e=>e.type==='attack'&&e.message==='maw-shot'))
  advance(35)
  assert.equal(s.kills,1)
  assert.equal(g.active,false)
  assert.deepEqual([s.tick,p.magazine,p.reserve,p.weapon],before)
  assert.equal(p.health,hp)
  advance(1)
  assert.equal(s.tick,Number(before[0])+1)
})
test('a missed tear causes one bite, a missed shot spares Liv. Both release a recoverable live worm',()=>{
  for(const torn of [false,true]){
    const {p,w,g,s,advance,approach}=encounter()
    const hp=p.health
    approach()
    advance(18)
    if (torn) advance(1,{finish:true})
    for(let n=0;n<250&&g.active;n++) advance(1)
    assert.ok(!g.active && w.active && w.attackTimer>2)
    assert.equal(p.health<hp,!torn)
    assert.equal(s.kills,0)
    assert.equal(w.z,0)
    assert.ok(Math.hypot(w.x,w.y)>1.3)
    const after=p.health
    advance(12)
    assert.equal(p.health,after)
  }
})
test('interruption clears the old target and an early press cannot leak to the next prompt',()=>{
  const {s,b,w,g,approach,advance}=encounter()
  approach()
  advance(25,{finish:true})
  assert.equal(g.phase,'cling')
  s['releaseEnemy'](w)
  assert.equal(g.active,false)
  assert.equal(b.foe,undefined)
  const second=new MawGrip()
  second.begin(1,true)
  for(let n=0;n<135;n++) second.advance(false)
  second.advance(true)
  assert.equal(second.phase,'tear')
})
