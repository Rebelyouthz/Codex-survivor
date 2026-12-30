import test from 'node:test'
import assert from 'node:assert/strict'
import { FliesView } from '../src/fliesView.ts'
import { CombatSim } from '../src/combat.ts'
import { bleed } from '../src/relicArts.ts'
import { breakMask } from '../src/hunterDamage.ts'
import { hunterFall, hunterImpulse } from '../src/hunt.ts'
import { impactBeat, fallStyle, reaction } from '../src/reaction.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { planDemise } from '../src/demise.ts'
import { reactionClip } from '../src/meshImpacts.ts'

function delayed(weapon: 'rocket'|'shotgun'|'katana'|'mortar', element: 'fire'|'poison'|'physical') {
  const s=new CombatSim({route:true,expedition:true,profileLevel:4,primary:weapon,seed:104})
  s.tick=2100
  s['spawnEnemy']('ram',4)
  const e=s.enemies.find(e=>e.active)!
  assert.ok(e.hunter)
  s['cardLevels'].linger=1
  e.health=9.01
  s['hit'](e,9,weapon,element,1,0,'core',weapon==='rocket'||weapon==='mortar'?'explosion':weapon)
  assert.ok(e.health>0)
  s.events.length=0
  s['updateEnemies']()
  const k=s.events.find(e=>e.type==='kill')!
  assert.ok(k.hunter)
  assert.equal(s.kills,1)
  assert.equal(k.weapon,weapon)
  assert.equal(k.source,element==='physical'?'bleed':weapon==='rocket'||weapon==='mortar'?'explosion':weapon)
  return k
}

test('Skinwalker collapses on a status tick instead of repeating a blast or losing another limb',()=>{
  for (const [weapon,element] of [['rocket','fire'],['shotgun','fire'],['mortar','poison'],['shotgun','physical'],['katana','physical']] as const) {
    const k=delayed(weapon,element)
    assert.equal(breakMask(k,1),0,weapon)
    assert.equal(hunterFall(k),element==='physical'?'kneel':'wither')
    assert.deepEqual(hunterImpulse(k).slice(3),[0,0])
    // A real direct hit retains the original response.
    if (weapon==='rocket') {
      const immediate={...k,lingering:undefined,dx:1}
      assert.equal(hunterFall(immediate),'blast')
      assert.ok(breakMask(immediate,1))
    }
  }
})

test('slow and stacked bleed deaths give kill credit with no extra shot, camera kick, or poison',()=>{
  const s=new CombatSim({seed:82})
  s['spawnEnemy']('grunt',2,0,'dogman')
  const e=s.enemies.find(e=>e.active)!
  e.health=.01
  bleed(e,9,'shotgun','razorwing')
  s['updateEnemies']()
  const fatal=s.events.find(e=>e.type==='kill')!
  assert.equal(fatal.powerId,'razorwing')
  assert.equal(s.tally.powers,1)
  for(const k of [delayed('rocket','physical'),fatal]) {
    assert.equal(k.source,'bleed')
    assert.equal(impactBeat([k]),undefined)
    assert.equal(reaction(k).lift,0)
    const contact=new ContactMotion()
    contact.read(k,0,0,3)
    assert.equal(contact.transfer,0)
    assert.ok(['kneel','fall','stumble'].includes(fallStyle(k,true,0)))
    const plan=planDemise(k,{height:1.75,inside:'blood'},5,2)
    assert.ok(plan.clip && plan.hold>0)
    assert.equal(plan.char+plan.venom+plan.up+plan.burst+plan.cuts.length,0)
    const row=[0,1,2,3,4].map(responseVariant=>reactionClip('field','death',{...k,responseVariant}))
    assert.equal(new Set(row).size,5)
    assert.ok(row.includes('bleed')&&!row.includes('blast'))
  }
})


test('a delayed kill lets the fly fall as one body with only its remaining wing',t=>{
  const swarm=new FliesView()
  t.after(()=>swarm.dispose())
  const status=delayed('rocket','fire')
  for(const bug of ['gorefly','spitter'] as const) {
    swarm.clear()
    swarm.fell({...status,bug,hunter:false,lostWing:1})
    const parts=swarm['pieces'].filter(f=>f.life>f.age)
    assert.equal(parts.length,1,bug)
    assert.equal(parts[0].wings,12)
    assert.ok(parts[0].speed.y<=0)
  }
})
