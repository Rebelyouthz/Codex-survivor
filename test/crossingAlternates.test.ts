import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { HEROES, type CampaignHero } from '../src/campaign.ts'
import { CombatSim } from '../src/combat.ts'
import { voyageAction } from '../src/afterworldChart.ts'
import { fieldPins } from '../src/expeditionMap.ts'
import { FieldWork } from '../src/field.ts'
import { journalText } from '../src/fieldJournal.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { bearings } from '../src/signalChoice.ts'
import { type Course } from '../src/voyageChoice.ts'
import { newTape, recording, tapeLabel } from '../src/voyageReply.ts'
import { rescued, voyagePrefix } from '../src/voyage.ts'
import { scenes } from '../src/story.ts'
import { instrument } from '../src/afterSignals.ts'
import { voyageRank } from '../src/voyageRanks.ts'

const complete = { signals: 3, kills: 461, level: 21, time: 433, trips: 1 }

function enter(index: number, hero: CampaignHero, compass: boolean) {
  const phase = bearings[index]!.phase
  const theLog = { pages: Array(8).fill(complete), carrying: compass ? 0 : undefined }
  const p = new Progression({ memories: ['a4-won'], campaign: { log: theLog } })
  assert.ok(p.chooseVoyage(index < 4 ? 'soundings' : 'eclipse',hero))
  const sim = new CombatSim({ route:true, expedition:true, stage:index%4+1, seed:843, profileLevel:19, campaign:p.state.campaign })
  for (let i=0;i<phase-1;i++) sim.objectives[i].complete = sim.objectives[i+3].complete = true
  const work = sim.sounding!
  sim.phase = phase
  work.signals = phase - 1
  const goal = sim.activeObjective!
  const {x,y} = goal
  const stand = (u:number,v:number,steps=1) => {
    for(let n=0;n<steps&&!goal.complete;n++) {
      sim.player.x = x+u
      sim.player.y = y+v
      sim.tick++
      sim.interact()
      assert.equal(sim.interact(),false)
    }
  }
  for (let n=0;n<240 && !work.choiceTitle;n++) stand(0,0)
  assert.ok(work.choice)
  assert.equal(work.course,undefined)
  const action = voyageAction(sim)!
  assert.equal(action.title,work.choiceTitle)
  assert.ok(journalText('Quests',p,sim).includes(action.title))
  assert.ok(fieldPins(sim,new FieldWork(false,phase)).some(pin=>pin.anchor===goal&&pin.label.includes(action.title)))
  return {sim,p,work,goal,x,y,stand}
}

test('Cem answers only a still player on the pipe. His four notes draw a column and move the pump',()=>{
  for (const hero of HEROES) for (const echo of [false,true]) {
    const {work,goal,x,y,stand,sim} = enter(1,hero,echo)
    const start = goal.progress
    for (let t=0;t<20;t++) stand(2.6,t%2?.15:-.15)
    assert.equal(goal.progress,start)
    assert.equal(work.course,undefined)
    stand(echo?2.6:0,0,180)
    assert.ok(goal.complete)
    const route = echo?'whistle':'hush'
    assert.equal(work.course,route)
    assert.equal(sim.events.filter(event=>event.message==='triangulate').length,echo?4:0)
    assert.equal(goal.x,x+(echo?2.6:0))
    assert.equal(goal.y,y)
    assert.equal(voyageRank(1,2,route).gap>0,!echo)
    const pump = sim.objectives[2], ax = pump.x
    let low=0,high=0
    for (let t=0;t<430&&pump.progress<pump.target;t++) {
      work.tick(pump,{x:pump.x,y:pump.y},++sim.tick,0)
      low=Math.min(low,pump.x-ax)
      high=Math.max(high,pump.x-ax)
    }
    assert.equal(pump.progress,pump.target)
    assert.equal(low < -2.2 && high > 2.2,echo)
    assert.equal(voyageRank(1,3,route).gap>0,!echo)
  }
})

test('Renzo reads a still face by default. Following the moving print engages the lower rewind crank',()=>{
  for (const hero of HEROES) for (const hand of [false,true]) {
    const {work,goal,x,y,stand,sim} = enter(4,hero,hand)
    if (hand) {
      stand(0,2.6,100)
      assert.ok(goal.progress<goal.target)
      const stalled=goal.progress
      stand(0,2.6,12)
      assert.equal(goal.progress,stalled)
    }
    let reach = 0
    for(let t=0;t<180&&!goal.complete;t++) {
      reach=Math.max(reach,x-goal.x)
      stand(goal.x-x,goal.y-y)
    }
    assert.equal(work.course,hand?'hand':'lips')
    assert.ok(goal.complete)
    assert.equal(reach>1.8,hand)
    const clock=sim.objectives[2], ax=clock.x,ay=clock.y
    for(let n=0;n<120;n++) work.tick(clock,{x:ax,y:ay},++sim.tick,0)
    assert.ok(Math.abs(Math.hypot(clock.x-ax,clock.y-ay)-2.9)<1e-5)
    assert.equal(clock.y>ay+1.6,hand)
    const grip={x:clock.x,y:clock.y}
    for(let n=0;n<160;n++) work.tick(clock,grip,++sim.tick,0)
    assert.equal(clock.y,ay)
    assert.ok(clock.progress<clock.target)
    for(let n=0;n<80;n++) work.tick(clock,clock,++sim.tick,0)
    assert.equal(clock.progress,clock.target)
  }
})

const pairs: [number, Course, Course][] = [
  [1,'hush','whistle'], [2,'sea','rift'], [3,'button','toggle'],
  [4,'lips','hand'], [5,'ford','shelf'], [7,'boat','shore'],
]
test('an optional detour adds one take to the existing tape only on a saved rescue',()=>{
  for(const [index,a,b] of pairs) {
    const {p}=enter(index,'sera',false)
    const key=voyagePrefix(index)+'won', original=scenes[key]
    const stage=index%4+1
    let state=p.state
    for(const [n,course] of [a,b,a].entries()) {
      const fresh=new Progression(JSON.parse(JSON.stringify(state)))
      const trip:RunResult={id:'side'+index+n,stage,outcome:'victory',xp:53,fieldGoal:true,vein:true,relay:true,
        activity:{seconds:337,contact:true},passage:{index,signals:3,rescued:true,course},
        run:{mode:('map'+stage) as 'map1',time:349,level:18,kills:225,depth:0,score:3402}}
      assert.ok(fresh.finishRun(trip))
      assert.equal(newTape(state.campaign,fresh.state.campaign,stage),n===2?undefined:key)
      state=fresh.state
      assert.equal(rescued(state.campaign),8)
      assert.equal(state.memories.filter(name=>name===key).length,1)
      assert.equal(tapeLabel(original,state.campaign).split(' + ').length,n?2:1)
      const whole=recording(original,state.campaign,false)
      assert.equal(whole.lines.length,original.lines.length+(n?2:1))
      assert.equal(recording(original,state.campaign,true).lines.length,1)
      assert.deepEqual(whole.lines.at(-1),original.lines.at(-1))
    }
  }
})

test('inlaid detours stay inside the instrument budget and the handprint moves with the sight',()=>{
  for (const [index] of pairs) {
    const c=bearings[index]!
    const {goal,x,y,work}=enter(index,'liv',false)
    const beacon=instrument(index,c.phase,goal.kind)
    beacon.place(goal.x,goal.y,goal.progress/goal.target,work.steppingOut)
    let meshes=0,tris=0,lights=0
    beacon.group.traverse(g=>{
      if(g instanceof T.Mesh) {meshes++;tris+=g.geometry.index.count/3}
      if(g instanceof T.PointLight)lights++
    })
    assert.ok(meshes<=6&&tris<3200&&lights===1)
    if(index!==4)continue
    const sight=beacon.group.children[0] as T.Mesh
    const both=sight.geometry.drawRange.count
    beacon.place(x-1,y+1,.63,false,true,'hand')
    assert.ok(sight.geometry.drawRange.count<both)
    assert.equal(sight.position.z,-c.marks[0].y)
    beacon.place(x,y,0,false)
    assert.equal(sight.position.z,0)
    assert.equal(sight.geometry.drawRange.start,0)
  }
})

test('Rúnar vents at the piston just used. The double stroke changes the second window, never the finish time',()=>{
  for (const compass of [false,true]) for(const sea of [false,true]) {
    const {work,goal,stand,sim} = enter(2,'liv',compass)
    const pressure=goal.progress
    stand(1.5,2)
    assert.equal(work.course,undefined)
    stand(sea?-1.8:1.8,sea?-2.4:2.4)
    assert.equal(work.course,sea?'sea':'rift')
    assert.equal(goal.progress,pressure)
    stand(0,0,100)
    assert.ok(goal.complete)
    sim.phase=3
    sim.objectives[4].complete=true
    const dial=sim.activeObjective!
    const {x,y}=dial
    sim.player.x=x
    sim.player.y=y
    const grunt=()=>{
      assert.ok(sim['spawnEnemy']('grunt',2,Math.PI/2))
      const foe=sim['activeEnemies'].at(-1)!
      foe.x=x-1
      foe.y=y+1
      return foe
    }
    const local=grunt(),attack=grunt(),distant=grunt()
    attack.strike=0
    distant.x=x-6
    const hp=local.health,opening=sim.tick
    const windows:number[]=[]
    for(let i=0;i<320&&!dial.complete;i++) {
      sim.player.x=dial.x
      sim.tick++
      const previous=dial.progress,wasLit=work.lightAt(sim.tick)
      sim.interact()
      if (dial.progress>previous && [0,36,72].includes(previous)) windows.push(i)
      assert.equal(wasLit,dial.progress>previous)
      if (previous<36 && dial.progress>=36) {
        assert.equal(dial.x,sea?x-2.25:x)
        assert.ok(local.knockX<0)
        assert.equal(local.knockY>0,sea)
        assert.equal(local.health,hp)
        assert.equal(attack.knockX,0)
        assert.equal(distant.knockX,0)
      }
    }
    assert.ok(dial.complete)
    assert.deepEqual(windows,[0,sea?80:64,160])
    assert.equal(sim.tick-opening,compass?190:196)
    assert.equal(dial.x,sea?x+2.25:x)
  }
})

test('Petra needs four separate contacts. Both ledges visit the same mouths with one long crossing',()=>{
  for(const hero of HEROES) for(const high of [false,true]) {
    const {work,goal,x,y,stand}=enter(5,hero,high)
    const filled=goal.progress
    stand(1.73,0,99)
    assert.equal(work.course,undefined)
    assert.equal(goal.progress,filled)
    stand(1.73,high?-1.73:1.73)
    assert.equal(work.course,high?'shelf':'ford')
    const legs:number[]=[]
    const visited=[{x,y}]
    let last=visited[0]
    for(let i=0;i<240&&!goal.complete;i++) {
      if(goal.x!==last.x||goal.y!==last.y) {
        legs.push(Math.hypot(last.x-goal.x,last.y-goal.y))
        last={x:goal.x,y:goal.y}
        visited.push(last)
      }
      stand(goal.x-x,goal.y-y)
    }
    assert.equal(visited.length,4)
    assert.equal(legs.findIndex(len=>len>4),high?2:1)
    assert.ok(Math.abs(legs[1]+legs[2]-2.45*(2+Math.SQRT2))<1e-6)
    assert.ok(goal.complete)
    assert.equal(work.signals,3)
  }
})

test('the same quarter turn tips the water wheel towards either route without moving the base',()=>{
  const wheel=instrument(5,3,'relay')
  const base=wheel.group.getObjectByName('instrument-base')!
  const spindle=base.children[2]
  const at=new T.Vector3()
  for (const id of ['ford','shelf'] as const) {
    const sign=id==='ford'?1:-1
    wheel.place(-12.27,-20+sign*1.73,.375,false,true,id)
    wheel.animate(1)
    assert.ok(Math.abs(spindle.rotation.z + Math.PI*(.5+.25*sign))<1e-6)
    base.getWorldPosition(at)
    assert.ok(Math.hypot(at.x+14,at.z+20)<1e-6)
  }
})

test('both stitches travel 13.1 metres. Alva keeps the button on a sudden wave that completes the hold',()=>{
  for(const hero of HEROES) for(const thread of [false,true]) {
    const {work,goal,stand,sim}=enter(3,hero,thread)
    const x=thread ? 2.6 : 0
    stand(x,0,2)
    if(thread) assert.equal(work.course,'toggle')
    else {
      while(goal.progress<.81*goal.target) stand(0,0)
      assert.equal(work.course,undefined)
    }
    sim.kills+=3
    stand(x,0,1)
    if(thread) stand(x,0,420)
    assert.ok(goal.complete)
    assert.equal(work.course,thread?'toggle':'button')
    const lens=sim.objectives[2], cx=lens.x, cy=lens.y
    let path=0,stops=0,loops=0
    for(let i=0;i<150&&lens.progress<lens.target;i++) {
      const px=lens.x,py=lens.y
      work.tick(lens,{x:px,y:py},++sim.tick,sim.kills)
      const delta=Math.hypot(lens.x-px,lens.y-py)
      path+=delta
      if(delta>1.5){
        if(stops>0) assert.ok(delta>3.5)
        stops++
      }
      if(thread && i>0 && (px<cx)!==(lens.x<cx)) loops++
      assert.ok(Math.hypot(cx-lens.x,cy-lens.y)<2.6)
    }
    if(thread) path+=Math.hypot(cx-lens.x,cy-lens.y)
    assert.equal(lens.progress,lens.target)
    assert.equal(stops,thread?0:4)
    if(thread) assert.equal(loops,1)
    assert.ok(Math.abs(13.1-path)<.025,String(path))
  }
})

test('Tove’s second knock needs stillness on deck. A stopped answer keeps its first bearing, all five taps and the final boarding prompt',()=>{
  for (const hero of HEROES) for (const boat of [false,true]) {
    const {work,goal,stand,sim}=enter(7,hero,false)
    const x=boat?-3:3
    stand(x,0,30)
    assert.equal(work.course,boat?'boat':'shore')
    assert.equal(work.receipt.course,undefined)
    assert.equal(goal.progress,.8*goal.target)
    for (let i=0;i<12;i++)stand(x,i%2?.2:-.2)
    const held=goal.progress
    assert.equal(held,.8*goal.target + (boat?0:12))
    stand(0,0,36)
    assert.equal(goal.progress,held)
    stand(-x,0,64)
    assert.equal(work.course,boat?'boat':'shore')
    assert.deepEqual(sim.events.filter(e=>e.type==='telegraph').map(e=>e.power),[1,2,3,4,5])
    assert.equal(work.signals,3)
    assert.equal(work.rescued,false)
    assert.ok(sim['spawnEnemy']('grunt',7))
    const local=sim['activeEnemies'].at(-1)!
    const dx=local.x-sim.player.x, dy=local.y-sim.player.y
    assert.ok(Math.abs(Math.hypot(dx,dy)-7)<.0001)
    assert.ok((boat?dy:-dy)>-4)
    const board=work.beginBoarding()
    assert.equal(work.title(board),'Board Rescue Nine')
    assert.equal(work.instruction(board,sim.tick),'Stand on the white step')
    assert.equal(work.sentry(1.43),1.43)
    assert.equal(work.receipt.course,undefined)
  }
})

test('the first deck flash follows the caller and the other answers without relighting either route',()=>{
  const keys=instrument(7,3,'relay')
  const sight=keys.group.children[0] as T.Mesh
  const light=keys.group.children.find(g=>g instanceof T.PointLight) as T.PointLight
  for (const course of ['boat','shore'] as const) {
    keys.place(8,-24,0,false)
    keys.animate(0)
    const edge=sight.geometry.drawRange.count
    keys.place(8,-24,.6,true)
    keys.animate(1)
    assert.equal(sight.geometry.drawRange.start,edge)
    assert.ok(sight.geometry.drawRange.count>edge)
    assert.equal(sight.geometry.drawRange.count+edge,sight.geometry.index!.count)
    for (let i=0;i<2;i++) {
      keys.place(8,-24,.67+.2*i,true,true,course)
      keys.animate(2)
      assert.equal(sight.geometry.drawRange.count,edge)
      assert.equal(light.position.x>0,(course==='shore')===(i===0))
      assert.ok(light.intensity>20)
    }
  }
})
