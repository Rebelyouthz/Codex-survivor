import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

for (const primary of ['longbow', 'crossbow'] as const) {
  test(primary + ' passes through the first foe and lodges once on the final body until that pool slot changes', () => {
    const s = new CombatSim({primary})
    for (let i=0;i<2;i++) {
      s['spawnEnemy']('grunt', 6, 0)
      Object.assign(s['activeEnemies'][i], {x: 1.6+i*1.35, y:0, health:900, maxHealth:900})
    }
    const last=s['activeEnemies'][1]
    const shot=s['fireFriendly'](0,20,primary,'physical')!
    shot.hitsRemaining=2
    for (let i=0;i<48 && shot.active;i++) s['updateProjectiles']()
    assert.equal(s.projectileCount,0)
    assert.equal(s.shafts.pins.length,1)
    const a=s.shafts.pins[0]
    assert.equal(a.target,last)
    const x=a.x, hp=last.health
    last.x+=1.2
    s.shafts.step(1)
    assert.ok(Math.abs(a.x-x-1.2)<.00001)
    assert.equal(last.health,hp)
    s['releaseEnemy'](last)
    s['spawnEnemy']('grunt', 4)
    s.shafts.step(2)
    assert.equal(a.until,0)
  })
}
test('cover retains only the last 24 shafts, with zero impact damage on visual recheck',()=>{
  let solid=true, impacts=0
  const trace=(_x:number,_y:number,_u:number,_v:number,power:number)=>{
    if(power)impacts++
    return solid ? .44 : undefined
  }
  const sim=new CombatSim({primary:'longbow',traceScenery:trace})
  for(let i=0; i<26; i++){
    sim['fireFriendly'](0,12,'longbow','physical')
    sim['updateProjectiles']()
  }
  assert.equal(impacts,26)
  sim.shafts.step(1,trace)
  assert.equal(sim.shafts.pins.length,24)
  assert.ok(sim.shafts.pins.every(a=>a.until>60))
  solid=false
  sim.shafts.step(16,trace)
  assert.ok(sim.shafts.pins.every(a=>!a.until))
  assert.equal(impacts,26)
})
