import {test} from 'node:test'
import assert from 'node:assert/strict'
import {CombatSim, type CombatEvent} from '../src/combat.ts'
import {planDemise} from '../src/demise.ts'
import {roundShape} from '../src/fieldBallistics.ts'
import {fieldSample} from '../src/fieldSound.ts'
import {audioClips} from '../src/audioIndex.ts'

const guns = ['flaregun','needler','slugger'] as const
const frame = {moveX:0,moveY:0,aimX:1,aimY:0}
function lane(id:typeof guns[number]) {
  const s = new CombatSim({seed:125,primary:id,weaponAmmo:{[id]:'armor'}})
  s['spawnTimer'] = Infinity
  for (const [x,y] of [[2,0],[2,1.08],[4,0],[4,1.08]]) {
    assert.ok(s['spawnEnemy']('grunt',5))
    Object.assign(s['activeEnemies'].at(-1)!,{x:s.player.x+x,y:s.player.y+y,health:900,maxHealth:900})
  }
  return s
}
function impacts(s: CombatSim) {
  const events: CombatEvent[]=[]
  for(let i=0;i<15;i++){
    s.step({...frame,attack:i===0})
    for(const e of s.events) if(e.type==='hit') events.push({...e})
  }
  return events
}

test('signal flares burst at the first contact only, exclude that body and carry fitting through a swap',()=>{
  const base = lane('flaregun')
  assert.deepEqual(impacts(base).map(e=>[e.source,e.power]),[['flaregun',40],['flare-burst',16],['flaregun',30]])
  const s = lane('flaregun')
  s['pathRanks'].flaregun={signature:1,technique:1}
  s.step({...frame,attack:true})
  const flare = s.projectiles.find(p=>p.active)!
  assert.equal(flare.flareRange,2.2)
  s['pathRanks'].flaregun={}
  s['equip']('katana')
  s.step({...frame,attack:false})
  s.step({...frame,attack:false})
  assert.ok(s.events.some(e=>e.source==='flare-burst' && e.power===22 && e.weapon==='flaregun'))
  assert.equal(s.events.filter(e=>e.source==='flare-burst').length,2)
  assert.ok(s.events.some(e=>e.type==='power' && e.weapon==='flaregun' && e.power===2.2))
})

test('the first dart and slug set up the next shot, with distinct bonuses and carry loss',()=>{
  for (const id of ['needler','slugger'] as const) {
    for(const sig of [0,1]){
      const s=lane(id)
      s['pathRanks'][id]={signature:sig}
      const first=s['activeEnemies'][0]
      if(id==='slugger')first.chill=.8
      else Object.assign(first,{statusTime:1,statusElement:'poison'})
      const hits=impacts(s).filter(e=>e.source===id)
      const damage=id==='slugger'?45:10
      const bonus=sig?.45:id==='slugger'?.2:.25
      assert.equal(hits[0].power,damage*(1+bonus))
      assert.equal(hits[1].power,damage*.75)
    }
  }
})

test('all three models have their own rounds, recordings and five seeded finishes',()=>{
  const plans = new Set<string>()
  const samples = new Set<string>()
  for(const id of guns) {
    assert.equal(roundShape(id,'standard'),id)
    assert.ok(audioClips.includes(fieldSample(id)))
    samples.add(fieldSample(id))
    const s = lane(id)
    const kill = {...impacts(s)[0]!,type:'kill' as const, zone:'core' as const}
    const names = new Set<string>()
    for(let i=1;i<=128;i++) names.add(planDemise(kill,{height:1.75,inside:'blood'},i*26413,3).name)
    assert.equal(names.size,5,id)
    for(const name of names)plans.add(name)
  }
  assert.equal(plans.size,15)
  assert.equal(samples.size,3)
})
