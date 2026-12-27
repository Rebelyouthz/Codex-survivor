import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Vector3, Euler, Scene, Color } from 'three'
import { Actors } from '../src/actors.ts'
import { SPECIES } from '../src/bestiary.ts'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { Creatures } from '../src/creatures.ts'
import { DevilBats } from '../src/devilBat.ts'
import { ContactMotion } from '../src/contactMotion.ts'
import { planDemise } from '../src/demise.ts'
import { Pose } from '../src/motion.ts'
import { WoundTrack, transfer } from '../src/woundTrack.ts'

const pellet: CombatEvent = {
  weapon: 'shotgun', source: 'shotgun', type: 'hit', element: 'physical', zone: 'core', round: 'standard',
  x: 0, y: 0, z: 1, dx: 1, dy: 0, power: 12, eccentricity: 0, grouping: 1, woundId: 1,
}

test('muzzle distance and penetration survive a lethal pass without replaying the exit', () => {
  const sim = new CombatSim({primary:'shotgun',seed:188})
  sim.cardLevels.pierce = 2
  for (const x of [1.7,4.2,6.6]) {
    sim['spawnEnemy']('grunt',x,0,'dogman')
    Object.assign(sim['activeEnemies'].at(-1)!, {x, y:0, health:1, maxHealth:200})
  }
  const shot = sim['fireFriendly'](0,50,'shotgun','physical')!
  const origin = shot.x
  sim.player.x = 9
  for (let i=0; i<32 && shot.active; i++) sim['updateProjectiles']()
  const hits = sim.events.filter(e=>e.type === 'hit'), kills = sim.events.filter(e=>e.type === 'kill')
  assert.equal(hits.length,3)
  assert.equal(kills.length,3)
  for (const [i,hit] of hits.entries()) {
    const kill = kills[i]
    assert.equal(kill.targetId,hit.targetId)
    assert.equal(kill.woundId,1)
    assert.equal(kill.priorPasses,i)
    assert.ok(Math.abs(kill.pelletTravel! - (hit.x - origin)) < 1e-6)
    assert.equal(kill.pelletTravel,hit.pelletTravel)
    assert.equal(hit.exitX !== undefined, i < 2)
    assert.equal(!!kill.perforated,i < 2)
    assert.equal(kill.exitX,undefined)
    assert.equal(transfer(hit),transfer(kill))
  }
  const pistol = sim['fireFriendly'](0,5,'pistol','physical')!
  assert.equal(pistol.boreOrigin,undefined)
})

test('repeated holes stay on the original skin sample and exits never overwrite the entry', t => {
  const view = new Creatures()
  t.after(() => view.dispose())
  const m = view['movers'][0]
  const skin = new Float32Array([
    -.14,.50,.01, -1,0,0, 0,1,.4,
     .15,.51,.01,  1,0,0, 0,1,.4,
     .16,.47,.16,  1,0,0, 0,1,.4,
  ])
  const rig = {skin} as Parameters<Creatures['wound']>[1]
  const fire = (e: CombatEvent) => view['wound'](m,rig,e,.2)
  const at = fire(pellet)
  assert.equal(at,0)
  const width = m.wounds[3]
  for(let id=2;id<=4;id++) fire({...pellet,woundId:id})
  const follow = {...pellet,grouping:2,dx:.97,dy:.11}
  assert.equal(fire(follow),at)
  assert.equal(m.nextWound,4)
  assert.ok(m.wounds[3] > width)
  assert.equal(view['wound'](m,rig,follow,.1,at),9)
  assert.equal(m.channels[0],1)
  assert.equal(m.channels[1],-1)
  assert.ok(m.wounds[7] > m.wounds[3])
  const cursor = m.nextWound
  const again = {...follow,grouping:3}
  assert.equal(fire(again),at)
  assert.equal(view['wound'](m,rig,again,.6,at),9)
  assert.equal(m.nextWound,cursor)
  assert.ok(m.wounds[0] < 0 && m.wounds[4] > 0)
  m.reset({id:0,generation:2,x:0,y:0} as Parameters<typeof m.reset>[0],'dogman')
  assert.ok(m.channels.every(x=>x===0) && m.wounds.every(x=>x===0))
})

test('a surface serial survives a wrap but is never inherited by the replacement wound', () => {
  const track = new WoundTrack()
  for (let i=0;i<16;i++) {
    track.strike('core',i,0,0)
    assert.equal(track.channel,i+1)
    for (let j=i;j>=Math.max(0,i-3);j--) {
      track.strike('core',j,0,0)
      assert.equal(track.channel,j+1)
    }
  }
  track.clear()
  assert.equal(track.channel,0)
})

test('range, grouped entry and exit change the actual joints and the push into the slide', () => {
  const close = {...pellet,pelletTravel:1}, far = {...pellet,pelletTravel:8}
  const hit = new ContactMotion(), body = new Float32Array(6).fill(1)
  const pose = (e: CombatEvent) => {
    hit.read(e,-.8,.6,1)
    const p = new Pose()
    hit.pose(p,.27,.87,body,false)
    return p.q
  }
  const unique = new Set([close,far,{...close,grouping:4},{...close,perforated:true},{...far,priorPasses:3}]
    .map(e=>Array.from(pose(e),v=>v.toFixed(3)).join(',')))
  assert.equal(unique.size,5)
  const plan = (e:CombatEvent,seed:number)=>planDemise(e,SPECIES.dogman,seed,10)
  let nearPush=0, farPush=0
  for(let i=0;i<50;i++){
    const a=plan(close,i), b=plan(far,i), through=plan({...far,perforated:true},i)
    nearPush+=a.forward
    farPush+=b.forward
    assert.ok(a.slide < b.slide)
    assert.ok(through.forward < b.forward)
  }
  assert.ok(nearPush>farPush*2)
  const core = {...far,weapon:'rifle',source:'rifle'} as const
  // A true zero randomly selects a side. Keep the same side and seed
  // while increasing the lever arm, then reverse only its sign.
  const square = plan({...core,eccentricity:.01},5)
  const right = plan({...core,eccentricity:.8},5), left = plan({...core,eccentricity:-.8},5)
  assert.equal(square.name,right.name)
  assert.ok(right.forward < square.forward)
  assert.ok(right.spin < 0 && left.spin > 0)
  const spell = {...close,source:'lightning',powerId:'lightning',element:'electric'} as const
  assert.deepEqual(plan(spell,3),plan({...spell,pelletTravel:8},3))
})

test('a severed wing leaves the banked socket, follows the strike and cannot inherit an old arc', t => {
  const sim=new CombatSim({seed:82})
  sim['spawnEnemy']('wing',2,0,'mothman')
  const e=sim.enemies.find(enemy=>enemy.active)!
  const bats=new DevilBats()
  t.after(()=>bats.dispose())
  const launch = (dx:number) => {
    bats.clear()
    bats.live(e,.28,1/60,true,1)
    const b=bats['bats'][e.id]
    b.roll=.57
    b.pitch=-.48
    const site = new Vector3(1.12,.08,0).applyEuler(new Euler(b.pitch,b.yaw,b.roll,'YXZ')).multiplyScalar(b.size).add(b.at)
    bats.fell({...pellet,dx,type:'kill',targetId:e.id,targetGeneration:e.generation,zone:'arm',
      eccentricity:1,element:'electric',diveX:0,diveY:1},2,1)
    const wing=bats['falls'].find(f=>f.life && f.lost===2)!
    const body=bats['falls'].find(f=>f.life && f.lost===1)!
    assert.ok(site.distanceTo(wing.at)<1e-6)
    assert.ok(body.spin<0 && body.velocity.z>4)
    const x=wing.velocity.x
    for(let i=0;i<13;i++) { bats.begin(); bats.finish(1/60,undefined,1) }
    assert.equal(wing.status,0)
    assert.equal(body.status,0)
    assert.equal(bats.mesh.count,2)
    return x
  }
  assert.ok(launch(1)>launch(-1)+4)
})

test('a perforating pellet paints one entry and one exit, never an extra pair at the death position', t => {
  const view = new Actors(new Scene())
  t.after(() => view.dispose())
  const sim = new CombatSim({seed:321}), tone = new Color(0x730706)
  const sites:number[]=[]
  view['gore'].fan = (x) => { sites.push(x) }
  const impact = {...pellet, pelletTravel:1, perforated:true, x:1.6}
  view['bleed']({...impact,exitX:2.4,exitY:0,exitZ:.9},sim,tone,false)
  view['bleed']({...impact,type:'kill',x:2,z:.7},sim,tone,true)
  assert.deepEqual(sites.sort(),[1.6,2.4])
})
