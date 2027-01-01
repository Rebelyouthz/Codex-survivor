import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { convergenceRadius, lockedVolley } from '../src/wardens.ts'

const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const near = (a: number, b: number) => assert.ok(Math.abs(a-b) < .00002, a + ' vs ' + b)
function prepare(stage: number, volleyIndex: number, late = false) {
  const sim = new CombatSim({
    stage, route: true, expedition: true, maxHealth: 9999,
    autoPowers: { aura: 0, meteor: 0 },
  })
  sim['spawnTimer'] = 120
  sim['spawnEnemy']('boss',6)
  const foe = sim.enemies.find(e => e.active && e.kind === 'boss')!
  Object.assign(foe, { x:-6, y:0, attackTimer:0, volleyIndex, secondPhase:late })
  if (late) foe.health = foe.maxHealth * .4
  const relay = sim.objectives[2]!
  Object.assign(relay, { complete:true, x:0, y:5 })
  return { sim, foe, relay }
}

test('the first demonstration survives and a repeat uses three distinct weapon gestures', () => {
  for (const [stage, gesture] of [[1,'slam'],[2,'cut'],[3,'howl']] as const) {
    const { sim, foe } = prepare(stage,0)
    sim.step(still)
    assert.equal(foe.volley,lockedVolley(stage,false,0))
    let swapped = false
    for (let t = 0; t < 360; t++) {
      sim.step(still)
      if (foe.volleyIndex === 2 && foe.volley) {
        assert.equal(foe.volley.motion,gesture)
        assert.ok(foe.volley.windup >= .65)
        swapped = true
        break
      }
    }
    assert.ok(swapped)
  }
})

test('the warning and every damaging shot use the same charged relay after Liv moves and the phase changes', t => {
  const actors = new Actors(new Scene())
  t.after(() => actors.dispose())
  const marks = actors['omens']
  for (const [stage, index] of [[1,3],[2,4],[3,2]]) {
    const { sim, foe, relay } = prepare(stage,index,stage === 2)
    sim.step(still)
    const cast = foe.volley!
    assert.ok(cast.relay)
    assert.match(foe.warden!.hint(foe), /^Relay/)
    assert.deepEqual(foe.warden!.channel, { x:0, y:5 })
    const angle = Math.atan2(foe.chargeY!,foe.chargeX!)
    const start = cast.inward ? convergenceRadius : foe.radius
    const speed = cast.inward ? -cast.speed : cast.speed
    foe.health = foe.maxHealth*.2
    relay.x = 11
    sim.player.x = 3
    marks.begin(0)
    actors['drawWarning'](sim,foe,0)
    marks.finish()
    const { geometry } = marks.mesh
    const place = geometry.getAttribute('aPlace')
    assert.equal(geometry.instanceCount,cast.offsets.length)
    for (let i=0; i<cast.offsets.length; i++) {
      near(place.getX(i),start*Math.cos(angle+cast.offsets[i]))
      near(place.getY(i),5 + start*Math.sin(angle+cast.offsets[i]))
    }
    while (foe.telegraph) sim.step(still)
    const shots = sim.projectiles.filter(p => p.active && p.bossVolley)
    assert.equal(shots.length,cast.offsets.length)
    for (const offset of cast.offsets) {
      const x = Math.cos(angle+offset), y = Math.sin(angle+offset)
      const shot = shots.find(p => Math.hypot(p.vx-speed*x,p.vy-speed*y) < .00002)!
      assert.ok(shot)
      near(shot.x*y-(shot.y-5)*x,0)
      assert.ok(Math.abs(shot.x*x+(shot.y-5)*y-start) <= Math.abs(speed)/60 + .0001)
    }
  }
})

test('an uncharged, far or point-blank relay cannot launch inside Liv, and a distant mace never teleports', () => {
  for (const [complete, y] of [[false,5],[true,.7],[true,18]] as const) {
    const { sim, foe, relay } = prepare(1,3)
    Object.assign(relay,{ complete,y })
    sim.step(still)
    assert.equal(foe.warden!.channel,undefined)
    assert.doesNotMatch(foe.warden!.hint(foe),/Relay/)
    assert.equal(foe.volley!.motion,'swing')
  }
  const { sim, foe } = prepare(1,2)
  foe.x = -9
  sim.step(still)
  assert.equal(foe.volley!.motion,'chop')
  while (foe.telegraph) sim.step(still)
  near(foe.x,-9)
})

test('the Curator locks both halves to one pivot and never invites a counter during the ice return', () => {
  const { sim,foe,relay } = prepare(3,2)
  sim.step(still)
  const x = foe.chargeX!, y = foe.chargeY!
  assert.ok(foe.volley!.inward)
  relay.x = 12
  sim.player.x = 1.5
  for (let t=0;t<140;t++) {
    assert.equal(foe.warden!.canCounter(foe),false)
    if (foe.volleyIndex === 3 && foe.volley) break
    sim.step(still)
  }
  assert.equal(foe.volley!.inward,false)
  assert.deepEqual(foe.warden!.channel,{ x:0, y:5 })
  near(foe.chargeX!,x)
  near(foe.chargeY!,y)
  while (foe.telegraph) sim.step(still)
  assert.equal(foe.warden!.canCounter(foe),false)
  for (let t=0;t<80 && !foe.warden!.canCounter(foe);t++) sim.step(still)
  assert.ok(foe.warden!.canCounter(foe))
})
