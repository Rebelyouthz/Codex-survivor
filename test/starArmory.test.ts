import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatEvent, type WeaponId } from '../src/combat.ts'
import { CONSTELLATION_WEAPONS, type ConstellationWeapon } from '../src/fieldWeapons.ts'
import { Progression } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { pattern } from '../src/workshop.ts'
import { planDemise } from '../src/demise.ts'
import { fieldSample } from '../src/fieldSound.ts'
import { audioClips } from '../src/audioIndex.ts'
import { roundShape } from '../src/fieldBallistics.ts'
import { hawkBonus } from '../src/fieldTalismans.ts'

const still = {moveX:0,moveY:0,aimX:1,aimY:0}
const nearly = (a: number,b: number) => assert.ok(Math.abs(a-b) < .00001, a+' vs '+b)
function lane(id: WeaponId, distances: number[]) {
  const s = new CombatSim({primary:id,seed:125})
  s['spawnTimer'] = Infinity
  for (const x of distances) {
    assert.ok(s['spawnEnemy']('grunt',5))
    Object.assign(s['activeEnemies'].at(-1)!,{x:s.player.x+x, y:s.player.y, health:900,maxHealth:900,held:10})
  }
  return s
}

function volley(id: ConstellationWeapon, tuned = false, last = false, swap = false) {
  const s = lane(id, id==='arcfork' ? [2,3,4,5,6] : id==='sunjaw' ? [4.1] : [2,5.25,8])
  if (tuned) s['pathRanks'][id] = {signature:1, technique:1}
  if (last) s.player.magazine = s['magazines'][id] = 1
  const hits: CombatEvent[]=[]
  for(let i=0; i<20; i++){
    s.step({...still,attack:i===0})
    if (i===0 && swap) {
      // The weapon in Liv's hand cannot rewrite a round already in flight.
      s['pathRanks'][id] = {}
      s['equip']('katana')
      s.player.x -= 2
    }
    hits.push(...s.events.filter(e=>e.type==='hit').map(e=>({...e})))
  }
  return hits
}

test('even unlimited expedition marks cannot teach a Constellation recipe or grant its card', () => {
  const game = new Progression({
    buildings:{forge:4,hearth:3,home:4},workshop:{sorties:999,parts:500},
    resources:{wood:100,ore:100,scrap:100,stone:100,essence:100},
  })
  const sim = new CombatSim(heroKit(game))
  for (const id of CONSTELLATION_WEAPONS) {
    assert.equal(sim['manualUnlocked'](id),false)
    assert.equal(pattern(game.state,id).known,false)
    assert.equal(game.forge(id),false)
    assert.match(pattern(game.state,id).hint,/Star Gems/)
  }
})

test('Storm Tines discharges the last cell through distinct targets, capped at four jumps', () => {
  assert.deepEqual(volley('arcfork').map(e=>e.power),[20,18])
  assert.deepEqual(volley('arcfork',false,true).map(e=>e.power),[20,18,16.2,14.58])
  const full = volley('arcfork',true,true,true)
  assert.deepEqual(full.map(e=>e.power),[20,18,16.2,14.58,13.122])
  assert.equal(new Set(full.map(e=>e.targetId)).size,5)
  assert.ok(full.slice(1).every(e=>e.source==='round-arc' && e.element==='electric'))
})

test('Sunjaw measures each ember from the muzzle and Thorn Jack opens independently on each pass', () => {
  const cold = volley('sunjaw')
  const hot = volley('sunjaw',true,false,true)
  assert.ok(cold.length && hot.length)
  assert.ok(cold.every(e=>e.pelletTravel!>2.4 && e.power===11))
  assert.ok(hot.every(e=>e.pelletTravel!<3.6 && e.element==='fire'))
  for (const e of hot) nearly(e.power,14.85)
  assert.deepEqual(volley('thornjack').map(e=>e.power),[49,36.75])
  const opened = volley('thornjack',true,false,true)
  assert.equal(opened.length,3)
  nearly(opened[0].power,49)
  nearly(opened[1].power,49*.75*1.4)
  nearly(opened[2].power,49*.75*.85*1.4)
})

test('all three weapons have a separate round, available sound and five distinct fatal reactions',()=>{
  const all = new Set<string>()
  const samples = new Set<string>()
  for(const id of CONSTELLATION_WEAPONS){
    assert.equal(roundShape(id,'standard'),id)
    assert.ok(audioClips.includes(fieldSample(id)))
    samples.add(fieldSample(id))
    const kill = {...volley(id)[0]!,type:'kill' as const, zone:'core' as const}
    const names = new Set<string>()
    for(let i=1;i<=128;i++) names.add(planDemise(kill,{height:1.75,inside:'blood'},i*26413,3).name)
    assert.equal(names.size,5,id)
    for (const name of names) all.add(name)
  }
  assert.equal(samples.size,3)
  assert.equal(all.size,15)
})

test('Hawk Eye applies once across range and health, never propagates to automatic powers',()=>{
  const s=lane('pistol',[6])
  const enemy=s['activeEnemies'][0]
  s.cardLevels.hawkeye=1
  const hit = (power?:'saltspire') => {
    s['hit'](enemy,10,'pistol','physical',1,0,'core','pistol',power ? {powerId:power}:undefined)
    return s.events.filter(e=>e.type==='hit').at(-1)!.power
  }
  nearly(hit(),10.6)
  nearly(hit('saltspire'),10)
  enemy.health=810
  enemy.x=s.player.x+1
  nearly(hawkBonus(1,undefined,enemy,s.player.x,s.player.y,false),0)
  enemy.kind='brute'
  nearly(hawkBonus(1,{p1:1,p3:1,p4:1,p5:1},enemy,s.player.x,s.player.y,true),.2)
  enemy.health=1
  enemy.x=s.player.x+5.5
  nearly(hawkBonus(1,{p2:1},enemy,s.player.x,s.player.y,false),.06)
})

import { BUILDINGS, CHALLENGES } from '../src/progression.ts'
import { stars } from '../src/stars.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { Pose } from '../src/motion.ts'
import { reactionClip } from '../src/meshImpacts.ts'
import { catalogueView } from '../src/cardAccess.ts'

test('each purchase unlocks exactly one manual, blueprint and protected Legendary, even after reload',()=>{
  const buildings=Object.fromEntries(Object.entries(BUILDINGS).map(([k,b])=>[k,b.phases.length]))
  const p=new Progression({buildings,unlockedStage:4,threat:[1,1,1,1],ledger:{claimed:CHALLENGES.map(g=>g.id)}})
  for(const id of CONSTELLATION_WEAPONS) {
    const budget = stars(p.state).balance
    assert.ok(p.buyStar(id))
    assert.ok(!p.buyStar(id))
    const after = new Progression(p.state)
    const kit = heroKit(after)
    assert.equal(stars(after.state).balance,budget-60)
    const copies=after.state.inventory.items.filter(i=>i.kind===id)
    assert.equal(copies.length,1)
    assert.equal(copies[0].rarity,'Legendary')
    assert.ok(copies[0].protected)
    assert.ok(kit.unlockedManuals.includes(id))
    assert.ok(new CombatSim(kit)['manualUnlocked'](id))
    assert.ok(pattern(after.state,id).known)
    assert.equal(catalogueView(after.state).find(row=>row.c.id===id)?.status,'Unlocked')
  }
})

test('the actual trigger on impact drives five library choices and a different joint impulse',()=>{
  const shot = volley('sunjaw',true,false,true)[0]
  assert.equal(shot.openedPayload,true)
  assert.ok(volley('sunjaw').every(e=>e.openedPayload===false))
  const barbs = volley('thornjack',true,false,true)
  assert.deepEqual(barbs.map(e=>e.openedPayload),[false,true,true])
  const motion = new ContactMotion()
  const limbs = new Float32Array(6).fill(1)
  function sample(input: CombatEvent) {
    const out = new Pose()
    motion.read(input,-1,.3,14)
    motion.pose(out,.48,1,limbs,true)
    assert.ok(out.q.every(Number.isFinite))
    return out.q
  }
  for(const contact of [shot,barbs[1],volley('arcfork')[0]]) {
    const e={...contact,zone:'core' as const}
    for(const pool of ['field','temple'] as const) for(const task of ['hit','death'] as const) {
      assert.equal(new Set([0,1,2,3,4].map(responseVariant=>reactionClip(pool,task,{...e,responseVariant}))).size,5)
    }
    if (e.openedPayload) assert.notDeepEqual(sample(e),sample({...e,openedPayload:false}))
    const stale=sample({...e,lingering:true})
    assert.deepEqual(stale,new Pose().q)
  }
})
