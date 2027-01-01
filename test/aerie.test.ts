import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression, type RunResult } from '../src/progression.ts'
import { campaignFrom, chapterCount, chapterLimit, campaignScene } from '../src/campaign.ts'
import { SOCOTRA, eyries, flightLog, nestLevel, readyToFly } from '../src/aerie.ts'
import { CombatSim } from '../src/combat.ts'
import { missionRecord, crossingReturn } from '../src/missionRecord.ts'
import { chapterKey, rewardsSince, scenes, victoryScene } from '../src/story.ts'
import { bookOpen, pageRecord, rescued, voyageIndex } from '../src/voyage.ts'
import { crossingAt, voyageSites } from '../src/voyageSites.ts'
import { lootIcon } from '../src/rewards.ts'

const receipt = (stage: number, won = true, id = 'aerie'): RunResult => ({
  stage, id:id+stage, outcome:won ? 'victory' : 'death', threat:0, xp:45,
  run:{mode:('map'+stage) as 'map1',time:392,kills:512,score:39185,level:19,depth:3},
  activity:{seconds:362,contact:true},fieldGoal:true,relay:won,vein:true,
  passage:{index:SOCOTRA+stage-1,signals:won ? 3 : 2,rescued:won},
})
function cleared() {
  const p = new Progression({memories:['a4-won']})
  assert.ok(p.chooseVoyage('aerie','liv'))
  return p
}
test('no flight from a new game, an old route, a forged stamp or an interrupted log', () => {
  const win = { trips:1, time:250, kills:40, signals:3, level:4 }
  const header = { voyage:'aerie',log:{pages:[],aerie:[win,{...win,signals:2},win],care:3,mounted:true} }
  const locked = campaignFrom(header,3)
  assert.equal(locked.voyage,undefined)
  assert.equal(bookOpen(locked,'aerie'),false)
  const c = campaignFrom(header,4)
  assert.equal(chapterCount(c),1)
  assert.equal(c.log?.aerie?.length,2)
  assert.equal(readyToFly(c),false)
  assert.equal(c.log?.mounted,undefined)
  assert.equal(voyageIndex(c,3),undefined)
  assert.throws(()=>new CombatSim({route:true,campaign:c,stage:3}), /unavailable/)
  const p = cleared()
  assert.equal(p.finishRun(receipt(2)),false)
  assert.equal(p.finishRun({...receipt(1),passage:{index:0,signals:3,rescued:true}}),false)
  assert.equal(p.finishRun({...receipt(1),passage:{index:18,signals:2,rescued:true}}),false)
  assert.equal(p.tendNest(0),false)
  assert.equal(p.rideDragon(true),false)
  assert.ok(p.finishRun(receipt(1,false,'attempt')))
  assert.equal(flightLog(p.state.campaign),0)
  assert.equal(voyageIndex(p.state.campaign,2),undefined)
  assert.equal(new Progression(p.state).state.campaign.log?.aerie?.[0].trips,1)
})

function deliver() {
  let p = cleared()
  for (const index of eyries) {
    const n = index - SOCOTRA + 1
    const before = p.state, c = before.campaign
    assert.equal(chapterLimit(c),n)
    assert.equal(voyageIndex(c,n),index)
    assert.equal(voyageSites(c)?.[n-1],crossingAt(index))
    assert.ok(victoryScene(c,n))
    for (const beat of ['entry','veil','vault','boss','won'] as const) {
      const scene = scenes[campaignScene(c,chapterKey(n,beat))]
      assert.equal(scene.vista,index)
      assert.ok(scene.lines.length >= 2)
    }
    const s = new CombatSim({route:true,stage:n,expedition:true,campaign:c,wardenFinales:true})
    assert.equal(s.sounding?.index,index)
    assert.equal(s.dragon,false)
    assert.equal(s.objectives[0].label,crossingAt(index).signals[0][0])
    assert.ok(p.finishRun(receipt(n)))
    const after = p.state
    assert.match(crossingReturn(c,after.campaign,n)!,/Nest/)
    assert.equal(pageRecord(after.campaign,n)?.time,392)
    assert.equal(victoryScene(after.campaign,n),undefined)
    assert.equal(missionRecord(after,n).stamp,14+n)
    const reward = rewardsSince(before,after).find(r=>r.key==='sky-'+n)
    assert.ok(reward)
    assert.notEqual(lootIcon(reward.key),lootIcon('gift'))
    assert.equal(p.finishRun(receipt(n)),false)
    assert.equal(p.tendNest(n),false)
    assert.ok(p.tendNest(n-1))
    assert.equal(p.tendNest(n-1),false)
    p = new Progression(p.state)
    assert.equal(nestLevel(p.state.campaign),n)
    assert.equal(p.state.campaign.log?.care,n)
    assert.equal(rescued(p.state.campaign),0)
    assert.equal(p.state.campaign.log?.watch,undefined)
    assert.equal(p.state.records.map1.time,0)
    assert.ok(p.state.memories.includes('aerie-a'+n+'-won'))
  }
  return p
}

test('the three crossings, their endings and care survive real save round trips, without promoting other books',()=>{
  const p = deliver()
  const c = p.state.campaign
  assert.ok(readyToFly(c) && c.log?.mounted)
  assert.equal(voyageIndex(c,4),undefined)
  assert.equal(chapterLimit(c),3)
  assert.equal(bookOpen(c,'eclipse'),false)
  assert.equal(p.rideDragon(false),true)
  assert.equal(p.rideDragon(false),false)
  const next = new Progression(p.state)
  assert.equal(next.state.campaign.log?.mounted,undefined)
  assert.ok(next.chooseCampaign('sera',false))
  assert.ok(next.rideDragon(true))
  assert.equal(flightLog(next.state.campaign),3)
  assert.equal(chapterCount(next.state.campaign),0)
  const before = next.state
  assert.ok(next.chooseVoyage('aerie','liv'))
  assert.ok(next.finishRun(receipt(1,true,'replay')))
  assert.equal(rewardsSince(before,next.state).some(r=>r.key.startsWith('sky-')),false)
})

test('a bonded dragon takes off on a real dash, returns to earth and cannot chain free flights',()=>{
  const c = deliver().state.campaign
  const s = new CombatSim({campaign:c,stage:1,route:true,expedition:true,profileLevel:8,maxHealth:999})
  s['spawnTimer'] = 1e5
  s['nextRift'] = 1e5
  const idle = {moveX:0,moveY:0,aimX:1,aimY:0,attack:false}
  s.step({...idle,dash:true,dashX:1})
  assert.equal(s.flightAge,0)
  assert.ok(s['spawnEnemy']('grunt',8))
  const enemy = s.enemies.find(e => e.active)!
  enemy.x=s.player.x+6
  enemy.y=s.player.y
  enemy.health=enemy.maxHealth=10000
  const bursts = []
  for(let i=1;i<=240;i++){
    s.step(idle)
    if(i===46) assert.equal(s.flightLift,1)
    if(s.wingFire===s.tick) bursts.push(i)
  }
  assert.deepEqual(bursts,[48,112,176])
  assert.ok(enemy.health<10000)
  assert.equal(s.flightLift,0)
  s.step({...idle,dash:true})
  assert.equal(s.flightAge,-1)
  assert.equal(s.wingReady,false)
  assert.equal(new CombatSim({campaign:c,perimeter:true}).dragon,false)
})

test('a level in flight pauses the fire and saddle clocks, including the exact breath frame',()=>{
  const campaign = deliver().state.campaign
  for (const levelAt of [40,48,58,140]) {
    const s = new CombatSim({campaign,stage:1,route:true,expedition:true,profileLevel:8,maxHealth:999})
    s['spawnTimer'] = s['nextRift'] = 1e5
    const idle = {moveX:0,moveY:0,aimX:1,aimY:0,attack:false}
    s.step({...idle,dash:true,dashX:1})
    const bursts = []
    let chose = false
    for (let i=1;i<=360;i++) {
      if (i===levelAt) s.xp=s.xpRequired
      if (s.status==='cards') {
        s.chooseCard(s.cardChoices[0].id)
        chose=true
      }
      const surge = s.status==='surge', flame=s.flameAge
      s.step(idle)
      if (surge) assert.equal(s.flameAge,flame)
      if (s.wingFire===s.tick) bursts.push(s.flightAge)
    }
    assert.ok(chose)
    assert.deepEqual(bursts,[48,112,176])
    assert.equal(s.flightLift,0)
  }
})

test('all nine signals complete without a crew route, including the two replies at Heaven’s Gate',()=>{
  const campaign = deliver().state.campaign
  for (const stage of [1,2,3]) {
    const s = new CombatSim({stage,campaign,route:true,expedition:true})
    const work = s.sounding!
    for (let i=0;i<3;i++) {
      const o = s.objectives[i]
      let answered = false
      for (let tick=0;tick<1100 && o.progress<o.target;tick++) {
        const reply = work.steppingOut
        if (stage===3 && i===2 && reply) answered=true
        work.tick(o,{x:o.x+(reply?3:0),y:o.y},tick,1)
      }
      assert.equal(o.progress,o.target,o.label)
      assert.equal(work.signals,i+1)
      assert.equal(work.course,undefined)
      if (stage===3 && i===2) assert.equal(answered,true)
    }
  }
})

test('breath stops at cover, the exposed flank still takes damage and survey probes never harvest',()=>{
  const campaign = deliver().state.campaign
  const probes:number[]=[]
  const s = new CombatSim({campaign,stage:1,route:true,expedition:true,profileLevel:8,maxHealth:999,
    traceScenery:(_x,_y,_u,_v,power)=>{probes.push(power); return .5},
    blastBlocked:(_x,y,_u,v)=>Math.abs(y-v)<.4})
  const p=s.player
  p.aimX=1
  p.aimY=0
  s['takeoff']=s.tick-48
  for(let i=0;i<2;i++) assert.ok(s['spawnEnemy']('grunt',8))
  const foes=s.enemies.filter(e=>e.active)
  for(const [index, foe] of foes.entries()) {
    foe.x=p.x+5
    foe.y=p.y+index
    foe.health=foe.maxHealth=10000
  }
  s['dragonBreath']()
  assert.equal(foes[0].health,10000)
  assert.ok(foes[1].health<10000)
  assert.equal(s.wingReach,3.25)
  assert.deepEqual(probes,[0])
})
