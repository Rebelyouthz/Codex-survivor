import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

function encounter() {
  const s = new CombatSim({seed: 17, route: true, stage: 1, skills:['critical']})
  s['spawnEnemy']('grunt',2,0,'goatman')
  const e = s['activeEnemies'].at(-1)!
  Object.assign(e,{health:100,maxHealth:100})
  return {s,e}
}
const heads = ({hunt:h}:CombatSim) => [h.headHits,h.headKills,h.head]

test('a torso critical, horn and a cosmetic reaction are not headshots, a lethal head crit counts once',()=>{
  const {s,e} = encounter()
  s['cleanHits'] = s['criticalInterval']()-1
  s['hit'](e,1,'pistol','physical',1,0,'core','pistol')
  assert.ok(s.events.some(v=>v.message?.includes('Critical')))
  s['hit'](e,1,'pistol','physical',1,0,'head','pistol',{point:.93})
  s['hit'](e,1,'pistol','physical',1,0,'head','pet')
  assert.deepEqual(heads(s),[0,0,0])
  s['hit'](e,1,'pistol','physical',1,0,'head','pistol',{point:.5})
  assert.deepEqual(heads(s),[1,0,0])
  s['cleanHits'] = s['criticalInterval']()-1
  s['hit'](e,1000,'pistol','physical',1,0,'head','pistol',{point:.52})
  assert.equal(s.hunt.kills,1)
  assert.deepEqual(heads(s),[2,1,1])
})

test('centre of a meteor hits the crown without advancing gun medals, its ring cannot',()=>{
  for (const centre of [true,false]) {
    const {s,e} = encounter()
    s['areaPower']('meteor',e.x + (centre ? 0 : 1),e.y,3,2000,'fire')
    assert.equal(s.hunt.kills,1)
    assert.deepEqual(heads(s),centre ? [1,1,0] : [0,0,0])
    if (centre) assert.equal(s.events.find(v=>v.type==='hit')?.section,'crown')
  }
})

test('no kill credit for delayed poison, dummy or lethal horn. A full effects queue cannot drop a strike',()=>{
  for (const kind of ['poison','dummy','horn','overflow']) {
    const {s,e} = encounter()
    if (kind==='overflow') for(let i=0;i<512;i++) s['emit']('attack',0,0,0)
    e.practiceDummy = kind==='dummy'
    s['hit'](e,kind==='poison' ? 1 : 1000,'pistol',kind==='poison'?'poison':'physical',1,0,'head','pistol',{point:kind==='horn'?.95:.5})
    if(kind==='poison') {
      e.health = .001
      s['updateEnemies']()
    }
    assert.equal(s.hunt.kills,kind==='dummy'?0:1,kind)
    assert.deepEqual(heads(s),kind==='overflow'?[1,1,1]:kind==='poison'?[1,0,0]:[0,0,0],kind)
  }
})

test('the volley crossing 6% to exactly 5% earns one head contact, the rite owns the only kill',()=>{
  for (let stage=1; stage<=4; stage++) {
    const s = new CombatSim({seed:401,stage,route:true,wardenFinales:true})
    s['spawnEnemy']('boss',4)
    const boss = s['activeEnemies'].at(-1)!
    Object.assign(boss,{health:60,maxHealth:1000,temper:undefined,statusTime:1,statusElement:'poison'})
    s.bossSpawned=true
    s['bossExposed']=1
    s['bossSince'] = -600
    for (let i=0;i<5;i++) s['hit'](boss,10,'pistol','physical',1,0,'head','pistol')
    const f=s.finale!
    assert.ok(f)
    assert.equal(boss.health,50)
    assert.deepEqual(heads(s),[1,0,0])
    for(let i=0;i<600 && s.finale;i++) s.step({moveX:0,moveY:0,aimX:1,aimY:0,attack:false,finish:f.waiting && f.age===34})
    assert.equal(s.hunt.kills,1)
    assert.deepEqual(heads(s),[1,0,0])
  }
})
