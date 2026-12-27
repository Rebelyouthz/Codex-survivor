import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CombatSim } from '../src/combat.ts'
import { SPECIES, STANDOFF, type Breed } from '../src/bestiary.ts'
import { MotionLibrary, Pose, Skeleton } from '../src/motion.ts'
import { characterPose, strikePose } from '../src/characterMotion.ts'
import { lastAttack, describeAttack } from '../src/lessonAttack.ts'

const idle = { moveX:0, moveY:0, aimX:1, aimY:0, attack:false }
function duel(id: Breed, distance: number, seed: number) {
  const spec = SPECIES[id]
  const sim = new CombatSim({route:true, expedition:true, stage:spec.stage, profileLevel:4, seed, maxHealth:900})
  sim['spawnTimer'] = sim['nextBeast'] = sim['nextRift'] = 1e6
  sim['spawnEnemy'](spec.kind,distance,0,id)
  const foe = sim.enemies.find(e => e.active)!
  Object.assign(foe,{x:sim.player.x+distance, y:sim.player.y, attackTimer:0})
  sim.step(idle)
  return {sim,foe}
}

test('the Oracle keeps casting distance, only weighing a bracer sweep once in reach', () => {
  const [fan, sweep] = SPECIES.frostseer.strikes
  assert.equal(STANDOFF.frostseer, fan.range)
  assert.ok(sweep.range < sweep.reach && sweep.reach < 2)
  for (const seed of [1,8192]) {
    const {sim,foe} = duel('frostseer',5.5,seed)
    assert.equal(foe.strike,0)
    for (let frame=0; frame<fan.windup*60; frame++) sim.step(idle)
    assert.equal(sim.projectiles.filter(p => p.active && !p.friendly && p.element==='ice').length,5)
    assert.equal(duel('frostseer',10,seed).foe.strike,undefined)
  }
  assert.equal(duel('frostseer',1.45,1).foe.strike,1)
  assert.equal(duel('frostseer',1.45,8192).foe.strike,0)
})

test('the bracer has one physical impact and an open recovery, never a hidden follow-up shot', () => {
  const sweep = SPECIES.frostseer.strikes[1]
  const {sim,foe} = duel('frostseer',1.45,1)
  const move = lastAttack(foe,false)!
  assert.deepEqual(move,{type:'strike',breed:'frostseer',strike:1})
  assert.equal(describeAttack(move).warning,sweep.windup)
  assert.equal(foe.telegraph,sweep.windup)
  for (let frame=1; frame<sweep.windup*60; frame++) {
    sim.step(idle)
    assert.equal(sim.player.health,sim.player.maxHealth)
    assert.ok(foe.telegraph>0)
  }
  sim.step(idle)
  const hit = sim.events.filter(e => e.type==='attack' && e.breed==='frostseer')
  assert.equal(hit.length,1)
  assert.equal(hit[0].strike,'arc')
  assert.equal(hit[0].strikeReach,sweep.reach)
  const after = sim.player.health
  assert.ok(after < sim.player.maxHealth)
  for(let i=0; i<Math.floor(sweep.recovery*60)-1; i++) {
    sim.step(idle)
    assert.equal(foe.strike,1)
    assert.equal(foe.telegraph,0)
    assert.ok(!sim.projectiles.some(p => p.active && !p.friendly))
    assert.equal(sim.player.health,after)
  }
  sim.step(idle)
  sim.step(idle)
  assert.equal(foe.strike,undefined)
  assert.ok(foe.attackTimer>1)
})

test('the ice sweep tracks early, locks, then allows a sidestep or a parry', () => {
  const sweep = SPECIES.frostseer.strikes[1]
  const {sim,foe} = duel('frostseer',1.45,1)
  sim.player.y += .2
  for (let i=0;i<Math.floor(sweep.windup*60)-10;i++) sim.step(idle)
  const bearing = foe.strikeY!
  assert.ok(bearing>0)
  sim.player.x = foe.x
  sim.player.y = foe.y+1.4
  for(let i=0;i<18;i++) sim.step(idle)
  assert.equal(foe.strikeY,bearing)
  assert.equal(sim.player.health,sim.player.maxHealth)
  const other = duel('frostseer',1.45,1)
  for(let i=0; i<Math.floor(sweep.windup*60);i++) other.sim.step(idle)
  Object.assign(other.sim.player,{blocking:true,aimX:1,aimY:0})
  other.sim['parryTimer']=.12
  other.sim['stalk'](other.foe,SPECIES.frostseer)
  assert.ok(other.foe.stagger!>.5)
  assert.equal(other.foe.strike,undefined)
  assert.equal(other.sim.player.health,other.sim.player.maxHealth)
})

test('the bracer comes from the side, reaches forward at contact and crosses the centre in recovery', () => {
  const file = (name:string) => readFileSync(new URL('../public/media/'+name,import.meta.url))
  const bytes = file('bestiary.bin')
  const library = new MotionLibrary(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength) as ArrayBuffer)
  const model = file((SPECIES.frostseer.body ?? 'frostseer')+'.glb')
  const {joints,parents} = JSON.parse(model.subarray(20,20+model.readUInt32LE(12)).toString()).scenes[0].extras
  const rig = new Skeleton(joints,parents,library.rest)
  const {clip} = SPECIES.frostseer.strikes[1]
  const {contact} = library.clips[clip]
  for (const mirror of [false,true]) {
    const wrist = 3*(mirror ? 9 : 14)
    const sample = (time:number) => {
      const pose = library.sample(clip,time,new Pose(),mirror)
      strikePose(pose,'frostseer',clip,time,contact,mirror,1)
      characterPose(pose,'frostseer',0,0,1,0,1,rig)
      const positions = new Float32Array(joints.length*3)
      rig.solve(pose,new Float32Array(joints.length*4),positions)
      return {forward:positions[wrist]-positions[0], side:(positions[wrist+2]-positions[2])*(mirror ? -1 : 1)}
    }
    const ready = sample(contact*.63), hit = sample(contact), follow = sample(contact+.1)
    assert.ok(ready.side > .15)
    assert.ok(hit.forward > .28 && hit.forward > ready.forward+.13)
    assert.ok(Math.abs(hit.side)<.1)
    assert.ok(follow.side < -.06)
  }
})

test('all twelve regional attacks can be selected in live combat, with a matching warning and impact', () => {
  // Seed the two selectors in the overlap where either attack is legal.
  // Pounces are only available outside the inner no-leap radius.
  const ranges = {
    vampire:[1.35,3.8], goatman:[2,2], ashguard:[1.6,1.6],
    devil:[2.1,2.1], rimejaw:[4.6,1.72], frostseer:[4,1.45],
  }
  for(const id of Object.keys(ranges) as (keyof typeof ranges)[]) {
    for(const [index,distance] of ranges[id].entries()) {
      const {sim,foe} = duel(id,distance,index === 0 ? 8192 : 1)
      const strike = SPECIES[id].strikes[index]
      const name = id+'/'+strike.clip
      assert.equal(foe.strike,index,name)
      assert.equal(foe.telegraph,strike.windup,name)
      let contacts = 0
      for(let frame=1; frame <= Math.floor((strike.windup+strike.recovery)*60); frame++) {
        sim.step(idle)
        for(const e of sim.events) {
          if(e.type !== 'attack' || e.breed !== id) continue
          assert.equal(e.strike,strike.shape,name)
          assert.equal(e.strikeReach,strike.reach,name)
          assert.ok(Math.abs(frame/60-strike.windup) <= 1/60 + 1e-6,name)
          contacts++
        }
      }
      assert.equal(contacts,1,name)
      assert.ok(sim.player.health < sim.player.maxHealth,name+' reaches a stationary target')
    }
  }
})
