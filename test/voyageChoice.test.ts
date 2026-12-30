import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { HEROES, type CampaignHero } from '../src/campaign.ts'
import { CombatSim } from '../src/combat.ts'
import { FieldWork } from '../src/field.ts'
import { journalText } from '../src/fieldJournal.ts'
import { BREEDS } from '../src/bestiary.ts'
import { fieldPins } from '../src/expeditionMap.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { scenes } from '../src/story.ts'
import { instrument } from '../src/afterSignals.ts'
import { voyageAction } from '../src/afterworldChart.ts'
import { rescued, restoreLog, voyagePrefix } from '../src/voyage.ts'
import type { Course } from '../src/voyageChoice.ts'
import { newTape, recording, tapeLabel } from '../src/voyageReply.ts'

const good = { signals: 3, kills: 123, level: 11, time: 339, trips: 1 }

function approach(index: 0 | 6, hero: CampaignHero = 'liv', compass = false) {
  const pages = Array.from({ length: compass ? 8 : index }, () => good)
  const p = new Progression({ memories: ['a4-won'], campaign: { log: { pages, carrying: compass ? 0 : undefined } } })
  assert.ok(p.chooseVoyage(index ? 'eclipse' : 'soundings',hero))
  const sim = new CombatSim({ route:true, expedition:true, stage:index%4+1, seed:136, profileLevel:12, campaign:p.state.campaign })
  assert.equal(sim.fieldHero, hero)
  const work = sim.sounding!
  const phase = index ? 2 : 3
  for (let i=0; i<phase-1; i++) sim.objectives[i].complete = sim.objectives[i+3].complete = true
  sim.phase = phase
  work.signals = phase - 1
  const o = sim.activeObjective!
  const { x, y } = o
  const touch = (at = o.x, z = o.y) => {
    sim.player.x = at
    sim.player.y = z
    sim.tick++
    sim.interact()
    assert.equal(sim.interact(),false)
  }
  for (let n=0; n<105 && !work.choiceTitle; n++) touch()
  const guide = voyageAction(sim)!
  assert.match(guide.title, index ? /Forecast.*Apology/ : /Moon.*Sun/)
  const pin = fieldPins(sim,new FieldWork(false,phase)).find(pin => pin.type === 'objective')
  assert.ok(pin?.label.includes(guide.title) && pin.label.includes(guide.hint))
  assert.ok(journalText('Quests',p,sim).includes(guide.title))
  assert.equal(work.course,undefined)
  return { sim, p, work, o, x, y, touch }
}

test('either clock seal can be taken from the same approach, reversed before lock, never after', () => {
  for (const hero of HEROES) for (const side of [-1,1]) {
    const { sim,work,o,x,y,touch } = approach(0,hero,side<0)
    const start = o.progress
    for (let i=0; i<70; i++) touch(x,y)
    assert.equal(o.progress,start)
    for (let i=0; i<70; i++) touch(x+side*1.1,y)
    assert.equal(o.progress,start)
    touch(x+9,y)
    assert.equal(work.choiceTitle,undefined)
    assert.match(voyageAction(sim)!.hint,/Return/)
    for (let i=0; i<19; i++) touch(x-side*2.25,y)
    assert.equal(work.course,undefined)
    for (let i=0; i<55 && !work.course; i++) touch(x+side*2.25,y)
    const route = side < 0 ? 'moon' : 'sun'
    assert.equal(work.course,route)
    assert.equal(work.choiceTitle,undefined)
    const picked = o.progress
    touch(x-side*2.25,y)
    assert.equal(o.progress,picked)
    let arc = 0
    for (let i=0; i<400 && !o.complete; i++) {
      const dx = o.x-x, dy = o.y-y
      touch()
      arc += dx*(o.y-y) - dy*(o.x-x)
    }
    assert.ok(arc*side>30)
    assert.ok(o.complete && sim.gatesCleared)
    assert.equal(sim.events.filter(e => e.message===route).length,1)
    assert.equal(work.receipt.course,undefined)
  }
})

test('the weather is read in one sweep. Only an apology gets two replies on the way north', () => {
  for (const hero of HEROES) for (const side of [-1,1]) {
    const { sim,work,o,x,y,touch } = approach(6,hero,side>0)
    const vented = o.progress
    touch(x,y+3)
    touch(x+side*1.1,y+3)
    assert.equal(work.course,undefined)
    assert.match(voyageAction(sim)!.hint,/left or right/)
    touch(x+side*2.59,y)
    assert.ok(work.steppingOut)
    touch(x+side*2.61,y)
    const route = side<0 ? 'forecast' : 'apology'
    assert.equal(work.course,route)
    assert.equal(work.steppingOut,false)
    assert.equal(o.progress,vented)
    assert.equal(sim.events.filter(e => e.message===route).length,1)
    for (let i=0; i<90 && !o.complete; i++) touch()
    const door = sim.activeObjective!
    assert.ok(sim.sealRemaining(door)>0)
    sim.kills=sim.passageGoal(door)
    for (let i=0; i<80 && !door.complete; i++) touch(door.x,door.y)
    assert.equal(sim.phase,3)
    const dial = sim.activeObjective!
    const anchor = dial.x
    const stops = new Set<number>()
    let distance = 0
    for (let i=0; i<350 && !dial.complete; i++) {
      const prev = dial.x
      if (voyageAction(sim)!.hint.startsWith('Stand still') && !stops.has(Math.sign(prev-anchor))) {
        stops.add(Math.sign(prev-anchor))
        const before = dial.progress
        for (let n=0;n<10;n++) touch(prev + (n%2 ? .4 : -.4),dial.y)
        assert.equal(dial.progress,before)
      }
      touch(prev,dial.y)
      distance += Math.abs(dial.x - prev)
    }
    assert.ok(dial.complete && sim.gatesCleared)
    assert.equal(stops.size,side < 0 ? 1 : 3)
    const replies = sim.events.filter(e=>e.message==='reply')
    assert.deepEqual(replies.map(e=>e.power),side < 0 ? [] : [2,4])
    assert.ok(Math.abs(distance - 9.8)<.01)
    assert.equal(dial.x,anchor)
  }
})

test('signal changes the arriving formation, not its bodies, health, spawn budget or next roll', () => {
  function next(index:0|6,side:number) {
    const { sim,work,x,y,touch } = approach(index)
    for (let i=0;i<60&&!work.course;i++) touch(x+side*(index?3:2.25),y)
    assert.ok(work.course)
    sim.phase=3
    sim.player.x=sim.player.y=0
    sim.tick=190*60
    sim['met']=~(1 << BREEDS.indexOf('bones'))
    sim['nextKing']=Infinity
    assert.ok(sim['unleash']())
    const pack=sim.enemies.filter(e=>e.active)
    assert.equal(pack.length,5)
    return {
      rank:pack.map(e=>[e.x,e.y]),
      budget:[pack.map(e=>[e.breed,e.health]),sim['nextBeast'],sim['wildState']],
    }
  }
  for (const index of [0,6] as const) {
    const a=next(index,-1), b=next(index,1)
    assert.notDeepEqual(a.rank,b.rank)
    assert.deepEqual(a.budget,b.budget)
  }
})

test('the two compass inlays use one existing glass surface and clear after the choice', () => {
  for (const id of [0,6] as const) {
    const { o,x,y } = approach(id)
    const b = instrument(id,id ? 2 : 3,o.kind)
    const stand = b.group.getObjectByName('instrument-base')!
    const light = stand.children[1] as T.Mesh
    const before = light.geometry.drawRange.count
    b.place(o.x,o.y,o.progress/o.target,!!id)
    assert.ok(light.geometry.drawRange.count>before)
    assert.equal(light.geometry.drawRange.count,light.geometry.index!.count)
    const uv = light.geometry.attributes.position
    const positions = new Set<number>()
    for (let i=before;i<light.geometry.drawRange.count;i++) {
      const n = light.geometry.index!.getX(i)
      assert.ok(Math.abs(uv.getX(n))>1.45 && uv.getY(n)>.08)
      positions.add(Math.sign(uv.getX(n)))
    }
    assert.equal(positions.size,2)
    const lamp = b.group.children.find(item => item instanceof T.PointLight)!
    const point = lamp.getWorldPosition(new T.Vector3())
    assert.equal(point.x,x)
    b.place(x,y,.7,false)
    assert.equal(light.geometry.drawRange.count,before)
  }
})

function settlement(index: 0 | 6, id:string, course?:Course, won=true):RunResult {
  const stage = index % 4 + 1
  return {
    id, stage, outcome:won ? 'victory' : 'death', xp:75, fieldGoal:true, vein:true, relay:true,
    activity:{seconds:331,contact:true},
    passage:{index,signals:3,rescued:won,course},
    run:{mode:('map'+stage) as 'map1'|'map3',time:339,level:13,score:5902,kills:184,depth:0},
  }
}

test('archive preserves both readings through a reload, without another rescue or prize', () => {
  for (const [id,a,b] of [[0,'moon','sun'],[6,'apology','forecast']] as const) {
    const { p }=approach(id)
    const key=voyagePrefix(id)+'won', base=scenes[key]
    assert.ok(p.finishRun(settlement(id,'miss',a,false)))
    assert.equal(p.state.campaign.log!.pages[id].courses,undefined)
    const before=p.state.campaign
    assert.ok(p.finishRun(settlement(id,'first',a)))
    const first=p.state.campaign
    assert.equal(newTape(before,first,id%4+1),undefined)
    const again=new Progression(p.state)
    const saved=again.state.campaign
    assert.equal(tapeLabel(base,saved).toLowerCase(),a)
    assert.equal(recording(base,saved,false).lines.length,base.lines.length+1)
    assert.equal(tapeLabel(base,before),'')
    const tokens=again.state.coffer.tokens
    assert.equal(again.finishRun(settlement(id,'first',b)),false)
    assert.ok(again.finishRun(settlement(id,'retry',a)))
    assert.equal(newTape(saved,again.state.campaign,id%4+1),undefined)
    assert.ok(again.finishRun(settlement(id,'second',b)))
    const last=new Progression(again.state)
    const after=last.state.campaign
    assert.equal(rescued(after),id+1)
    assert.equal(again.state.coffer.tokens,tokens + 2) // Regular victory tokens only.
    assert.equal(newTape(saved,after,id%4+1),key)
    assert.equal(recording(base,after,true).lines.length,1)
    assert.equal(recording(base,after,false).lines.length,base.lines.length+2)
    assert.equal(last.state.memories.filter(k=>k===key).length,1)
    assert.deepEqual(after.log!.pages[id].courses,[a,b])
    assert.equal(base.lines.length,2)
  }
})

test('legacy saves cannot acquire a course from a locked or incomplete page', () => {
  assert.equal(restoreLog({pages:[good]})!.pages[0].courses,undefined)
  const bad={...good,courses:['sun','sun','bad']}
  const log=restoreLog({pages:[bad,bad,bad,bad,bad,bad,{...bad,signals:2,courses:['apology']},good]})!
  assert.equal(log.pages.length,7)
  assert.deepEqual(log.pages[0].courses,['sun'])
  for (const row of log.pages.slice(1)) assert.equal(row.courses,undefined)
})

test('a late journey can add its first reading to an old log and survive a rejected write', () => {
  const { p } = approach(6,'inez',true)
  const before = p.state.campaign
  const key = voyagePrefix(6) + 'won'
  let blocked = true, saved: unknown
  const replay = new Progression(p.state, draft => {
    if (blocked) throw Error('full')
    saved = JSON.stringify(draft)
  })
  const trip = settlement(6,'radio','forecast')
  assert.throws(() => replay.finishRun(trip),/full/)
  assert.equal(newTape(before,replay.state.campaign,3),undefined)
  assert.equal(replay.state.campaign.log!.pages[6].courses,undefined)
  blocked = false
  assert.ok(replay.finishRun(trip))
  const reloaded = new Progression(JSON.parse(String(saved)))
  assert.equal(newTape(before,reloaded.state.campaign,3),key)
  assert.deepEqual(reloaded.state.campaign.log!.pages[6].courses,['forecast'])
  assert.equal(rescued(reloaded.state.campaign),8)
  assert.equal(reloaded.state.campaign.log!.carrying,0)
})

test('single sentries enter from the moving shadow until it closes without changing range or rolls', () => {
  function run(side: number) {
    const { sim,x,y,o,work,touch } = approach(0)
    for (let i=0; i<60 && !work.course; i++) touch(x+side*2.25,y)
    assert.ok(work.course)
    for (let n=0; n<4; n++) {
      const px=sim.player.x, py=sim.player.y
      assert.ok(sim['spawnEnemy']('grunt',7))
      const watcher=sim['activeEnemies'].at(-1)!
      const dx=watcher.x-px, dy=watcher.y-py
      assert.ok(Math.abs(Math.hypot(dx,dy)-7)<1e-6)
      const alignment=(dx*(o.x-x)+dy*(o.y-y))/(7*2.25)
      assert.ok(alignment>=Math.SQRT1_2)
      for (let i=0; i<70; i++) touch()
    }
    for (let i=0;i<50 && !o.complete;i++) touch()
    assert.ok(o.complete)
    assert.equal(work.sentry(1.7),1.7)
    return sim['randomState']
  }
  assert.equal(run(-1),run(1))
})
