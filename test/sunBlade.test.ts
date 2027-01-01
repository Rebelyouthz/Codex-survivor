import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatOptions } from '../src/combat.ts'
import { SunBlade } from '../src/sunBlade.ts'
import { sunKit, sunTarget, sunDeath } from '../src/sunCombat.ts'
import { swordBeats } from '../src/swordChain.ts'

const forms = ['fourth','fifth','crosscut','spin'] as const
const input = {moveX:0,moveY:0,aimX:0,aimY:1,attack:true}

test('Giza plays all learned cuts at campaign tempo following the first eight-tick windup', () => {
  for (let length=3; length<=7; length++) for (const speed of [1,1.42,100]) {
    const gear: CombatOptions = {
      primary:'katana', attackSpeed:speed, skills:forms.slice(0,length-3), expedition:true,
      seed:2181, stations:speed>1 ? {home:{mode:'return',rank:3}} : {},
      bonuses:{katana:{speed:speed>1 ? 1.07 : 1,damage:1,magazine:0,precision:1}},
    }
    const sim = new CombatSim(gear)
    sim['spawnTimer'] = sim['nextRift'] = Infinity
    const blade = new SunBlade(gear)
    assert.equal(blade.length,length)
    let count = 0
    for (let i=0; i<680; i++) {
      const contact = blade.advance(1/60,true)
      if (i<8) { assert.ok(!contact); continue }
      sim.step(input)
      const event = sim.events.find(e => e.type === 'attack' && e.bladeStep)
      assert.equal(contact,!!event,'frame '+i)
      if (!event) continue
      assert.equal(blade.period,Math.round(event.bladePeriod!*60))
      assert.equal(blade.step,++count % length || length)
      const pose = blade.pose()!
      assert.equal(pose.bladeStep,event.bladeStep)
      assert.equal(pose.rising,blade.step===3)
      assert.equal(!!pose.stab,blade.step===5)
      assert.equal(pose.facingRight,blade.step%2===1)
      assert.equal(event.power,swordBeats[blade.step-1].weight)
    }
    assert.ok(count>=length)
  }
})

test('temple tap, gun switch and crossing never inherit a queued strike', () => {
  const b = new SunBlade({})
  const cuts:number[] = []
  for (let i=0;i<94;i++) {
    if (b.advance(1/60,i===0 || i>=28)) cuts.push(i)
    if(i===27) b.holster()
  }
  assert.deepEqual(cuts,[8,67])
  assert.equal(b.step,1)
  b.reset()
  for(let i=0;i<151;i++) assert.equal(b.advance(1/60,i===0),i===8)
  assert.ok(!b.active && !b.busy && !b.trail && !b.pose())
})

test('a centered temple opener deals 75% of the former phrase, with mirrored edge losses and a straight thrust', () => {
  const kit = sunKit({})
  const hit = (n:number,angle=0) => kit.damage(false,n,2,1,angle)
  assert.ok(Math.abs(hit(1)+hit(2)+hit(3)-107*.75)<1e-8)
  for(const [i,beat] of swordBeats.entries()) assert.equal(hit(i+1),hit(1)*beat.weight)
  assert.ok(hit(1,.4)<hit(1,-.4))
  assert.ok(hit(2,.4)>hit(2,-.4))
  assert.equal(hit(5,.4),hit(5,-.4))
  assert.equal(sunTarget('katana',6).zone,'leg')
  assert.equal(sunTarget('katana',7,false,.3).zone,'head')
  assert.equal(sunTarget('katana',7).zone,'core')
  for (const n of [6,7]) {
    const variants = new Set(Array.from({length:5}, (_,i) =>
      sunDeath('katana','physical',n,0,0,false,2,101,false,0,i).name))
    assert.equal(variants.size,5)
  }
})
