import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { FliesView } from '../src/fliesView.ts'
import { DevilBats } from '../src/devilBat.ts'
import { hunterFall } from '../src/hunt.ts'
import { breakMask } from '../src/hunterDamage.ts'

const hit: CombatEvent = {
  weapon:'shotgun', source:'shotgun', element:'physical', zone:'core',
  type:'hit', power:20, dx:1, dy:0, x:1, y:0, z:1, responseVariant:0,
}

test('Skinwalker uses the same tight volley for a shoulder break and a thrown fall',()=>{
  const shell: CombatEvent = {...hit,zone:'arm',pelletTravel:8}
  assert.equal(hunterFall(shell),'fold')
  assert.equal(breakMask(shell,1),0)
  for(const near of [{...shell,grouping:3},{...shell,pelletTravel:2}]) {
    assert.equal(hunterFall(near),'blast')
    assert.ok(breakMask(near,1))
  }
  const fire: CombatEvent = {...shell,weapon:'sunjaw',source:'sunjaw',element:'fire',pelletTravel:3}
  assert.equal(hunterFall({...fire,openedPayload:false}),'wither')
  assert.equal(hunterFall({...fire,openedPayload:true}),'blast')
  assert.equal(breakMask({...fire,openedPayload:false},-1),0)
  assert.ok(breakMask({...fire,openedPayload:true},-1))
  assert.equal(breakMask({...fire,openedPayload:true,lingering:true},-1),0)
})

test('insect bodies take a local hit from a distant pellet and break under a close volley on the correct side',t=>{
  const sim=new CombatSim({seed:113})
  const flies=new FliesView()
  t.after(()=>flies.dispose())
  for(const bug of ['spitter','gorefly'] as const) {
    const e=sim['hatch'](bug,2,1)!
    function sample(patch: Partial<CombatEvent>) {
      const shot={...hit,bug,targetId:e.id,targetGeneration:e.generation,...patch}
      flies.clear()
      flies['time']=1
      flies.hit(shot)
      for(let i=0;i<5;i++){flies.begin(1/60);flies.live(e,sim,1/60,false)}
      const lean=flies['lean'][e.id].clone()
      flies.fell({...shot,type:'kill'})
      const pieces=flies['pieces'].filter(p=>p.life>p.age)
      const wing=pieces.find(p=>p.wings&&!p.parts)
      const shell=pieces.find(p=>p.parts&1)!
      return {lean,count:pieces.length,wing:wing?.wings,offset:wing?.middle.x,x:shell.speed.x}
    }
    const near=sample({pelletTravel:1,eccentricity:.6})
    const far=sample({pelletTravel:8,eccentricity:.6})
    const left=sample({pelletTravel:1,eccentricity:-.6})
    assert.ok(near.lean.angleTo(far.lean)>.03)
    assert.ok(near.x>far.x && near.count>=4 && far.count===1)
    assert.equal(near.wing,12)
    assert.equal(left.wing,3)
    assert.ok(near.offset!>0 && left.offset!<0)
    const round: Partial<CombatEvent>={weapon:'pistol',source:'pistol'}
    const round1=sample(round), round8=sample({...round,rank:8})
    assert.ok(round8.x>round1.x && round1.lean.angleTo(round8.lean)>.005)
    for(let responseVariant=0;responseVariant<5;responseVariant++){
      assert.ok(sample({...round,responseVariant}).count<=2)
    }
    const burn=sample({...round,lingering:true,element:'fire'})
    assert.equal(burn.x,0)
    assert.equal(burn.count,1)
  }
})

test('barbs transfer extra energy into the wrist and the airborne body on a deployed bat',t=>{
  const sim=new CombatSim({seed:113})
  sim['spawnEnemy']('wing',2,0,'mothman')
  const e=sim.enemies.find(enemy=>enemy.active)!
  const bats=new DevilBats()
  t.after(()=>bats.dispose())
  function sample(openedPayload:boolean) {
    bats.clear()
    const frame=()=>{bats.begin();bats.live(e,0,1/60,true,0)}
    frame()
    const shot:CombatEvent={...hit,weapon:'thornjack',source:'thornjack',targetId:e.id,
      targetGeneration:e.generation,openedPayload}
    bats.hit(shot)
    for(let i=0;i<6;i++)frame()
    const wrist=bats.mesh.geometry.getAttribute('hinges').getY(0)
    bats.fell({...shot,type:'kill'},6,0)
    return {wrist,speed:bats['falls'].find(d=>d.life)!.velocity.x}
  }
  const plain=sample(false),barb=sample(true)
  assert.ok(Math.abs(plain.wrist-barb.wrist)>.02)
  assert.ok(barb.speed>plain.speed)
})
