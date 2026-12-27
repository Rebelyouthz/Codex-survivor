import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { OMENS, type Omen } from '../src/omenCards.ts'
import { DEEDS } from '../src/arsenal.ts'
import { cardMetric } from '../src/presentation.ts'
import { heroKit } from '../src/heroKit.ts'
import { Progression } from '../src/progression.ts'
import type { PathId } from '../src/refinement.ts'

function close(x: number,y: number) {
  assert.ok(Math.abs(x-y)<1e-8, x + ' should equal ' + y)
}
function build(id: Omen, ...paths: PathId[]) {
  const sim = new CombatSim({seed: 12})
  for (const e of [...sim['activeEnemies']]) sim['releaseEnemy'](e)
  const card = OMENS.find(c=>c.id === id)!
  sim['take']({...card, level:0, nextLevel:1})
  paths.forEach((path,i)=>sim['take']({...card, level:i+1,nextLevel:i+2},path))
  return sim
}
function enemy(sim: CombatSim, distance: number) {
  assert.ok(sim['spawnEnemy']('grunt',Math.max(distance,4)))
  return Object.assign(sim['activeEnemies'].at(-1)!,{
    x:sim.player.x+distance, y:sim.player.y, health:200, maxHealth:200,
  })
}
function clock(sim: CombatSim,id: Omen) {
  return sim.readClock(id,{phase:'steady',total:1,left:0})
}
function strikes(sim: CombatSim,id: Omen) {
  return sim.events.filter(e=>e.type === 'power' && e.source === id).length
}

test('Omens must be won and equipped, survive the save, and never take an automatic slot',()=>{
  for (const card of OMENS) {
    const {id} = card, deed = DEEDS.find(d=>d.card===id)!
    const sim = new CombatSim({seed:5, expedition:true, profileLevel:10, starter:'pistol',unlockedManuals:['pistol'],
      deeds:{[deed.count]:deed.goal-1},autoPowers:{waterfall:1}})
    const canDraw = ()=>sim['deck']().passive.some(c=>c.id===id)
    assert.equal(canDraw(),false,id)
    sim['count'](deed.count)
    assert.ok(canDraw(),id)
    assert.equal(sim.cardLevels[id] ?? 0,0)
    sim['drawCards']()
    assert.ok(sim.cardChoices.some(c=>c.id===id),id + ' joins the next hand')
    const game = new Progression(null)
    for (const reward of sim.unsealed) game.unseal(reward)
    const kit = heroKit(new Progression(JSON.parse(JSON.stringify(game.state))))
    assert.ok(kit.discoveries.some(c=>c.id===id),id)
    const slots = sim.passives
    sim['take']({...card,level:0,nextLevel:1})
    assert.equal(sim.passives,slots+1)
    assert.equal(sim.automaticCount,1)
  }
})
test('All five Omens show rank, grade and skill paths using the same numeric data as combat',()=>{
  for (const card of OMENS) {
    const sim = build(card.id), choice = {...card,level:1,nextLevel:2,worth:.2}
    const paths = sim.optionsFor(choice,true)
    assert.deepEqual(paths.map(x=>x.id),['p1','p2','p3','p4','p5'])
    const preview = cardMetric(choice,{},sim)
    assert.notEqual(preview,cardMetric({...choice, worth:0},{},sim))
    assert.equal(preview,cardMetric(choice,{}))
    sim['take'](choice)
    assert.equal(preview,cardMetric({...choice,level:2,nextLevel:3},{},sim,true))
    const twice = build(card.id,'p1','p1')
    assert.ok(!twice.optionsFor({...choice,level:3,nextLevel:4},true).some(x=>x.id==='p1'))
    for (const path of paths) assert.doesNotMatch(sim.tabletPath(choice,path),/undefined|NaN|Infinity/)
  }
})
test('Rune Shell accepts only XP, caps at one and leaves existing shields first in line',()=>{
  const sim = build('runeshell','p1','p2','p3','p4','p5')
  const pickup = (kind: 'xp'|'coin')=>{
    sim['spawnPickup'](sim.player.x,sim.player.y,kind,12)
    sim['activePickups'][0]!.landed = true
    sim['updatePickups']()
  }
  sim.player.guard = 0
  pickup('coin')
  for(let n=0;n<3;n++) pickup('xp')
  assert.deepEqual(clock(sim,'runeshell'),{phase:'count',left:6,total:8})
  pickup('xp')
  pickup('xp')
  assert.deepEqual(clock(sim,'runeshell'),{phase:'count',left:8,total:8})
  assert.equal(sim.player.guard,3)
  assert.equal(strikes(sim,'runeshell'),1)
  sim['storedHealth'] = 6
  sim['hurt'](1,false)
  assert.deepEqual(clock(sim,'runeshell'),{phase:'count',left:8,total:8})
  sim.player.invulnerable = 0
  sim.player.health = 30
  const plain = new CombatSim({seed:12})
  plain.player.health=30
  plain['hurt'](20,false)
  sim['hurt'](20,false)
  close(sim.player.health-plain.player.health, 1 + 1.6*4.2 + 1.5 + 2)
  assert.equal(clock(sim,'runeshell').left,0)
})
test('Gale Heart only moves nearby nonbosses after real HP loss and has its own cooldown',()=>{
  const sim = build('galeheart','p1','p2','p3','p4','p5')
  const a = enemy(sim,4.2), b = enemy(sim,4.4), c = enemy(sim,1.3)
  c.kind = 'boss'
  sim.player.dashCooldown = 1
  sim['hurt'](10,false)
  close(a.knockX,4+.6*4.2+1.5)
  close(a.knockY,0)
  close(sim['drag'](a),.6)
  assert.equal(a.gustUntil,46)
  assert.equal(b.knockX,0)
  assert.equal(c.knockX,0)
  close(sim.player.dashCooldown,.8)
  close(clock(sim,'galeheart').left,4.5)
  sim.player.invulnerable = 0
  sim['hurt'](10,false)
  assert.equal(strikes(sim,'galeheart'),1)
})
test('Wild Spark counts actual defeat streaks and resets on HP loss',()=>{
  const sim = build('wildspark','p1','p2','p3','p4','p5')
  const defeat = (brute=false)=>{
    const target = enemy(sim,3)
    if(brute) target.kind='brute'
    sim['kill'](target,'pistol','physical',1,0,'core')
  }
  defeat()
  assert.equal(clock(sim,'wildspark').left,1)
  sim['hurt'](10,false)
  assert.equal(clock(sim,'wildspark').left,0)
  defeat(true)
  defeat()
  assert.equal(clock(sim,'wildspark').left,3)
  sim.charge = 0
  sim.player.guard = 0
  sim.player.specialCooldown = 2
  defeat()
  close(sim.player.specialCooldown,2-.18*4.2-.2)
  close(sim.player.guard,3)
  close(sim.charge,1+1.2+.4*4.2+.6)
  for(let i=0;i<4;i++) defeat()
  assert.equal(strikes(sim,'wildspark'),1)
  close(sim.player.guard,6)
})
test('Crossbrand spends one timed mark per direct hit. Pooled bodies retain no marks',()=>{
  const sim = build('crossbrand','p1','p2','p3','p4','p5')
  sim['activePowerLevels'].meteor = 1
  const a = enemy(sim,3)
  const mark = (e: Enemy)=>sim['hit'](e,5,'pistol','physical',1,0,'core','meteor',{powerId:'meteor'})
  const hit = (e: Enemy)=>sim['hit'](e,10,'katana','physical',1,0,'core','katana')
  mark(a)
  assert.equal(a.crossUntil,111)
  a.health=80
  hit(a)
  hit(a)
  close(a.health,60-.1*(7+4*4.2+5+5))
  assert.equal(strikes(sim,'crossbrand'),1)
  close(sim.charge,.2)
  mark(a)
  sim.tick=111
  const hp = a.health
  hit(a)
  close(a.health,hp-10)
  mark(a)
  sim['releaseEnemy'](a)
  const b = enemy(sim,3)
  assert.equal(a,b)
  assert.equal(b.crossUntil,0)
})
test('Hawk’s Eye respects the range boundary and affects just the opening pellet',()=>{
  const sim = build('edgewatch','p1','p2','p3','p4','p5')
  const hit = (e: Enemy)=>sim['hit'](e,10,'pistol','physical',1,0,'head','pistol')
  const near=enemy(sim,6.74), far=enemy(sim,12)
  hit(near)
  close(near.health,190)
  hit(far)
  close(far.health,190-.1*(9+5*4.2+5+8+6))
  const plain = new CombatSim({seed:12})
  const control = enemy(plain,12)
  plain['hit'](control,10,'pistol','physical',1,0,'head','pistol')
  plain['hit'](control,10,'pistol','physical',1,0,'head','pistol')
  hit(far)
  close(control.health-far.health,.1*(9+5*4.2+5+8+6))
  assert.equal(strikes(sim,'edgewatch'),1)
})
