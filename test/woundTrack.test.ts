import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { CombatSim, type CombatEvent, type WeaponId } from '../src/combat.ts'
import { WoundTrack, channelRadius, crownLoss, followUp, intensity, pressureAt, widening } from '../src/woundTrack.ts'
import { planDemise } from '../src/demise.ts'
import { SPECIES, BREEDS } from '../src/bestiary.ts'
import { World } from '../src/world.ts'
import { breakMask } from '../src/hunterDamage.ts'

test('same region and entry angle widen a channel, other sides and new lives start clean', () => {
  const track = new WoundTrack()
  assert.equal(track.strike('arm',1,0,.1),1)
  assert.equal(track.strike('arm',1,0,-.1),1)
  assert.equal(track.strike('arm',1,0,.13),2)
  assert.equal(track.strike('arm',-1,0,.1),1)
  assert.equal(track.strike('head',1,0,.1),1)
  for (let i=0;i<20;i++) track.strike('head',1,0,.1)
  assert.equal(track.strike('head',1,0,.1),5)
  assert.equal(followUp('standard',5),1.12)
  track.clear()
  assert.equal(track.strike('head',1,0,.1),1)
})

test('physical follow-ups affect live health, not just text, and retain the correct lethal ammo', () => {
  const sim = new CombatSim({ seed: 11, primary: 'pistol', weaponAmmo: { pistol: 'dumdum' } })
  sim['spawnEnemy']('grunt',2,0,'dogman')
  const e = sim.enemies.find(enemy => enemy.active)!
  e.health = e.maxHealth = 100
  const fire = (power:number) => sim['hit'](e,power,'pistol','physical',1,0,'head','pistol')
  fire(10)
  const first = 100 - e.health
  fire(10)
  assert.ok(Math.abs((100-e.health)-first*2.03)<1e-5)
  fire(150)
  const kill = sim.events.find(t => t.type === 'kill')!
  assert.equal(kill.grouping,3)
  assert.equal(kill.round,'dumdum')
  assert.ok(crownLoss(kill) > .3)
  sim['spawnEnemy']('grunt',2,0,'dogman')
  assert.ok(e.active)
  fire(1)
  assert.equal(sim.events.filter(t=>t.type==='hit').at(-1)?.grouping,1)
})

const fatal: CombatEvent = {
  type: 'kill', enemyKind:'grunt', weapon: 'pistol', element: 'physical', zone:'head',
  x:0,y:0,z:1.5,dx:1,dy:0,power:10,trauma:.45,rank:1,grouping:1,round:'standard',
}

test('light rounds cannot amputate a living limb or detach an entire head by random seed', () => {
  const sim = new CombatSim({seed: 43})
  sim['spawnEnemy']('grunt',2,0,'dogman')
  const e = sim.enemies.find(t=>t.active)!
  e.health = 90
  e.maxHealth = 160
  sim['hit'](e,48,'pistol','physical',1,0,'arm','pistol')
  assert.ok(e.active && !e.lostArm)
  for (const zone of ['arm','leg','head','core'] as const) for (let seed=0;seed<80;seed++) {
    const blow = {...fatal,zone}
    const d = planDemise(blow,SPECIES.dogman,seed,2)
    assert.equal(d.cuts.length,0)
    assert.equal(d.burst,0)
    assert.equal(breakMask(blow,1),0)
  }
  for (const blow of [{...fatal,grouping:4},{...fatal,round:'dumdum' as const}]) {
    const d = planDemise(blow,SPECIES.dogman,5,3)
    assert.ok(d.cuts[0]?.at >= .5 && d.cuts[0]?.at < 1)
    assert.ok(breakMask(blow,1) >= 64)
  }
})

test('arsenal and bestiary cross-product stays finite at every contact zone', () => {
  for (const breed of BREEDS) for (const weapon of Object.keys(channelRadius) as WeaponId[])
    for (const zone of ['arm','head','leg','core'] as const) {
      const blow = {...fatal, zone, weapon, source:weapon, breed, rank:8}
      const d = planDemise(blow,SPECIES[breed],31,2)
      assert.ok([d.forward,d.up,d.spin,d.tumble,d.burst,...d.cuts.map(c=>c.at)].every(Number.isFinite))
      assert.ok(intensity(blow)>intensity(fatal))
    }
  assert.ok(widening({...fatal,round:'dumdum'},true) > widening(fatal,true))
  assert.ok(widening({...fatal,round:'armor'},true) < widening(fatal,true))
  assert.equal(pressureAt(0),0)
  for (let i=1;i<=100;i++) assert.ok(pressureAt(i/100)>pressureAt((i-1)/100))
})

test('splatters respect actual prop geometry, do not damage it, and stay capped', () => {
  const scene = new THREE.Scene(), world = new World(scene)
  const prop = new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial())
  prop.position.set(1,.5,0)
  world['root'].add(prop)
  world['destructible'](prop,'rock',1,.5)
  const stain = (h:number)=>world.stainCover(0,0,h,1,0,2,new THREE.Color('red'))
  stain(2)
  assert.equal(prop.children.length,0)
  for(let i=0;i<20;i++) stain(.4)
  assert.equal(prop.children.length,8)
  assert.ok(prop.children.every(mark=>mark.position.x<-.49))
  world.clearStains()
  assert.ok(prop.children.every(mark=>!mark.visible))
  world.impact(0,0,2,0,1)
  assert.ok(prop.visible)
  world.impact(0,0,2,0,1)
  assert.ok(!prop.visible)
  world.dispose()
})

test('scatter can land near an earlier hit without being identical or leaking through a respawn',()=>{
  const t=new WoundTrack()
  const run=()=>Array.from({length:16},()=>[t.strike('arm',.4,0,.2,9), t.scatter])
  const first=run()
  assert.equal(new Set(first.map(x=>x[1])).size,16)
  assert.ok(first.some(x=>x[0]>1) && first.filter(x=>x[0]===1).length>1)
  t.clear()
  assert.deepEqual(run(), first)
})

test('shotgun arm damage progresses locally and never regenerates on a weak follow-up',()=>{
  const sim = new CombatSim({seed: 43})
  sim['spawnEnemy']('grunt',2,0,'dogman')
  const e = sim.enemies.find(t=>t.active)!
  e.health=e.maxHealth=100
  for(const cut of [1,.54,.41,.24]){
    sim['hit'](e,9,'shotgun','physical',1,0,'arm','shotgun')
    assert.equal(e.armCut,cut)
  }
  assert.ok(e.lostArm)
  sim['hit'](e,1,'pistol','physical',1,0,'arm','pistol')
  assert.equal(e.armCut,.24)
})
