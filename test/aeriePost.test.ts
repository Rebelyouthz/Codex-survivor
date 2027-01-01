import test from 'node:test'
import assert from 'node:assert/strict'
import { eyries, SOCOTRA, DANAKIL, TIANMEN, type AerieIndex } from '../src/aerie.ts'
import { hasPost, newLetter, packedLetter, type WindLetter } from '../src/aeriePost.ts'
import { CombatSim } from '../src/combat.ts'
import { AerieHoops } from '../src/aerieHoops.ts'
import type { GameSound } from '../src/sound.ts'
import { FieldWork } from '../src/field.ts'
import { fieldPins, SurveyBook } from '../src/expeditionMap.ts'
import { Progression, type RunResult } from '../src/progression.ts'

const win = { trips:1, time:350, kills:40, signals:3, level:4 }
function watch(firewatch=3, care=3, letters?: unknown) {
  return new Progression({ memories:['a4-won'], campaign:{ voyage:'aerie',
    log:{pages:[],aerie:[win,win,win],care,firewatch,mounted:true,letters} } })
}
const result = (site:AerieIndex,id:string,letter?:WindLetter,won=true):RunResult => {
  const stage = site-SOCOTRA+1
  return {
    id, stage, letter, outcome:won ? 'victory' : 'death', xp:12, activity:{seconds:200,contact:true},
    fieldGoal:true,relay:won,vein:true,
    run:{mode:('map'+stage) as 'map1',time:386,score:100,kills:45,level:5,depth:3},
    passage:{index:site,signals:won ? 3 : 1,rescued:won},
  }
}
function expedition(book:Progression,site:AerieIndex) {
  const sim = new CombatSim({route:true, expedition:true, stage:site-SOCOTRA+1,
    campaign:book.state.campaign, maxHealth:999, profileLevel:10})
  sim['spawnTimer'] = sim['nextRift'] = 1e5
  return sim
}
function fly(book:Progression,site:AerieIndex) {
  const s = expedition(book,site)
  const target = s.letter!
  assert.ok(target)
  const field = new FieldWork(false)
  const pin = () => fieldPins(s,field).find(p => p.type === 'letter')
  assert.equal(pin(),undefined)
  s.objectives[0].complete = true
  Object.assign(s.player,s.sounding!.route[0])
  const survey = new SurveyBook()
  survey.read(s,field,book)
  survey.follow(pin()!)
  const order:number[]=[]
  for(let i=0;i<240 && !target.complete;i++) {
    const n=target.passed
    const x=target.x-s.player.x, y=target.y-s.player.y, d=Math.hypot(x,y)
    s.step({moveX:x/d,moveY:y/d,aimX:x/d,aimY:y/d,attack:false,dash:i===0})
    if (target.passed>n) {
      order.push(s.flightAge)
      if (!target.complete) {
        const next=survey.read(s,field,book)
        assert.equal(next.pin?.anchor,target)
        assert.equal(next.pin?.number,n+2)
      }
    }
  }
  assert.ok(target.complete, site + ' must be flyable in a single ordinary dash')
  assert.equal(order.length,3)
  assert.ok(order[0]>0 && order[2]<240)
  assert.equal(pin(),undefined)
  assert.equal(survey.read(s,field,book).pin,undefined)
  return target
}

test('the ribbon needs all three defences and never switches saddle, chapter, or another letter implicitly',()=>{
  for (const p of [watch(2),watch(3,2),new Progression()]) {
    assert.equal(hasPost(p.state.campaign),false)
    assert.equal(p.packLetter(SOCOTRA),false)
  }
  const p = watch()
  assert.ok(p.rideDragon(false))
  assert.ok(p.packLetter(TIANMEN))
  assert.equal(p.state.campaign.log?.mounted,undefined)
  assert.equal(expedition(p,TIANMEN).letter,undefined)
  assert.equal(p.packLetter(SOCOTRA),false)
  assert.ok(p.rideDragon(true))
  assert.equal(expedition(p,SOCOTRA).letter,undefined)
  assert.ok(p.packLetter(DANAKIL,TIANMEN))
  assert.equal(p.packLetter(SOCOTRA,TIANMEN),false)
  assert.equal(packedLetter(new Progression(p.state).state.campaign),DANAKIL)
  assert.ok(p.chooseCampaign('sera',false))
  assert.equal(expedition(p,DANAKIL).letter,undefined)
  assert.ok(p.packLetter(DANAKIL,DANAKIL))
  assert.equal(packedLetter(p.state.campaign),undefined)
  assert.equal(p.state.campaign.hero,'sera')
  assert.equal(p.state.campaign.voyage,undefined)
})

test('all three courses can be steered at ordinary speed and share one tracking pin. A reply is paid once on opening',()=>{
  let p=watch()
  for (const site of [TIANMEN,SOCOTRA,DANAKIL] as const) {
    assert.ok(p.packLetter(site))
    const slip=fly(p,site)
    assert.ok(p.finishRun(result(site,'letter'+site,slip)))
    assert.equal(p.finishRun(result(site,'letter'+site,slip)),false)
    const retry=new Progression(p.state)
    assert.equal(newLetter(retry.state.campaign),site)
    assert.equal(packedLetter(retry.state.campaign),undefined)
    const before=retry.state.resources.essence
    assert.equal(retry.packLetter(site),false)
    assert.ok(retry.openLetter(site))
    p = new Progression(retry.state)
    assert.equal(p.openLetter(site),false)
    assert.equal(p.state.resources.essence,before+2)
    assert.equal(expedition(p,site).letter,undefined)
  }
  assert.ok(eyries.every(site => p.state.campaign.log?.letters?.[site] === 'read'))
})

test('walking, skipping rings, landing and a second takeoff cannot combine into a crossing',()=>{
  const p=watch()
  p.packLetter(SOCOTRA)
  const s=expedition(p,SOCOTRA)
  const line=s.letter!
  for (const p of line.hoops) line.step(123,-1,p)
  assert.equal(line.passed,0)
  line.step(127,0,line.hoops[2])
  assert.equal(line.passed,0)
  line.step(143,16,line.hoops[0])
  line.step(203,76,line.hoops[1])
  assert.equal(line.passed,2)
  line.step(370,-1,line.hoops[2])
  assert.equal(line.passed,0)
  line.step(2810,10,line.hoops[0])
  line.step(5010,10,line.hoops[1])
  assert.equal(line.passed,0)
  s.objectives[0].complete=true
  s.phase=2
  assert.equal(s.windLine,undefined)
})

test('failed attempts and false or mismatched proofs preserve the packed original. Retry is atomic',()=>{
  const p=watch()
  p.packLetter(SOCOTRA)
  const slip=fly(p,SOCOTRA)
  assert.ok(p.finishRun(result(SOCOTRA,'lost',slip,false)))
  assert.ok(p.finishRun(result(DANAKIL,'other',slip)))
  assert.ok(p.finishRun(result(SOCOTRA,'fake',{site:SOCOTRA,complete:true} as WindLetter)))
  assert.ok(p.finishRun(result(SOCOTRA,'missed')))
  assert.equal(packedLetter(p.state.campaign),SOCOTRA)
  assert.equal(p.openLetter(SOCOTRA),false)
  assert.ok(p.finishRun(result(SOCOTRA,'delivered',fly(p,SOCOTRA))))
  let reject = true
  const restored = new Progression(p.state,()=>{ if (reject) throw Error('simulate storage failure') })
  const before=restored.state.resources.essence
  assert.throws(()=>restored.openLetter(SOCOTRA), /storage failure/)
  assert.equal(newLetter(restored.state.campaign),SOCOTRA)
  assert.equal(restored.state.resources.essence,before)
  reject=false
  assert.ok(restored.openLetter(SOCOTRA))
  assert.equal(restored.state.resources.essence,before+2)
})

test('an original clear cannot masquerade as a return flight and damaged duplicate ribbons never arm multiple chapters',()=>{
  const forged = {18:'sealed',19:'read',20:'broken',21:'packed'}
  assert.equal(watch(3,3,forged).state.campaign.log?.letters,undefined)
  assert.equal(watch(2,3,{18:'packed'}).state.campaign.log?.letters,undefined)
  assert.deepEqual(watch(3,3,{18:'packed',19:'packed'}).state.campaign.log?.letters,{18:'packed'})
})

test('one shared mesh follows the crossing, hides after the reply and never replays cues while paused',()=>{
  const p=watch()
  p.packLetter(DANAKIL)
  const line=expedition(p,DANAKIL).letter!
  const view=new AerieHoops()
  const cues:string[]=[]
  const sound = {sky:(key:string)=>cues.push(key),fitKnock:()=>cues.push('knock')} as unknown as GameSound
  view.show(line,0,false,sound)
  assert.equal(view.mesh.count,3)
  for(const [i,mark] of line.hoops.entries()) {
    const age=30+i*60
    line.step(100+age,age,mark)
    view.show(line,100+age,false,sound)
    view.show(line,100+age,true,sound)
    assert.ok(view.mesh.instanceMatrix.array.every(Number.isFinite))
  }
  assert.deepEqual(cues,['knock','knock','answer'])
  view.show(line,line.last+30,true,sound)
  assert.equal(view.mesh.visible,false)
  view.mesh.geometry.dispose()
  view.mesh.material.dispose()
  view.mesh.dispose()
})
