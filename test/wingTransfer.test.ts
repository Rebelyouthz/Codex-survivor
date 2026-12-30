import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { DevilBats } from '../src/devilBat.ts'

function flight(native:boolean) {
  const s=new CombatSim({seed:414,primary:'rifle',loadout:['rifle','pistol']})
  s['spawnEnemy']('wing',2,0,native?'mothman':undefined)
  const e=s.enemies.find(t=>t.active)!
  assert.equal(e.breed??e.guise,'mothman')
  e.health=e.maxHealth=100
  return {s,e}
}

test('a late rifle shot that clips a wing keeps the firing weapon after a swap',()=>{
  const {s,e}=flight(false)
  s['equip']('rifle')
  const shot=s['fireFriendly'](0,12,'rifle','physical')!
  shot.y=e.y+e.radius*.95
  s['equip']('pistol')
  for(let n=0;n<12&&e.crippled===0;n++)s['updateProjectiles']()
  assert.ok(e.crippled)
  assert.notEqual(s.currentWeapon,'rifle')
  const hit=s.events.find(e=>e.type==='hit')!
  const loss=s.events.find(e=>e.type==='sever')!
  assert.equal(hit.weapon,'rifle')
  assert.equal(loss.weapon,hit.weapon)
  assert.equal(loss.targetGeneration,hit.targetGeneration)
})

test('the same two contacts leave the same wing missing whether or not a live frame separates them', t=>{
  const bats=new DevilBats()
  t.after(()=>bats.dispose())
  for(const native of [false,true])for(const separated of [true,false])for(const blood of [0,1]) {
    const {s,e}=flight(native)
    bats.clear()
    const live=()=>{
      bats.begin()
      bats.live(e,0,1/60,true,blood)
      bats.finish(1/60,undefined,blood)
    }
    live()
    const weapon=native?'katana':'rifle'
    s['hit'](e,native?53:12,weapon,'physical',1,0,'arm',weapon,{x:e.x-.2,y:e.y+.14})
    const lost=e.crippled||e.lostArm!
    assert.ok(lost)
    bats.hit(s.events.find(t=>t.type==='hit')!)
    if(separated)live()
    s['hit'](e,151,'rifle','physical',1,0,'core','rifle')
    const k=s.events.find(t=>t.type==='kill')!
    bats.fell(k,2,blood)
    const parts=bats['falls'].filter(f=>f.life>0).map(f=>f.lost).sort()
    assert.deepEqual(parts,blood?[lost,2*lost].sort():[0],JSON.stringify({native,separated,blood}))
  }
})
