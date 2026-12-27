import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Color, Scene } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { ShotLight, lightBloom } from '../src/shotLight.ts'

const frame = 1 / 60
const aim = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: true }

test('muzzle stays at the barrel while ice travels, then both lights clear on returning to camp', () => {
  const actors = new Actors(new Scene())
  const sim = new CombatSim({ primary: 'pistol', ammo: 'ice' })
  sim.step(aim)
  actors.sync(sim, frame)
  const flash = actors['light'],
    travel = actors['travel'].lamp
  const origin = flash.position.clone()
  assert.ok(flash.intensity > 0 && flash.color.b > flash.color.r)
  assert.ok(actors['flare'].burning().some((f) => f.kind === 'pistol'))
  for (let t = 0; t < 6; t++) {
    sim.step({ ...aim, attack: false })
    actors.sync(sim, frame)
  }
  assert.ok(flash.position.equals(origin))
  assert.ok(travel.position.x > origin.x + 1 && travel.color.b > travel.color.r)
  assert.equal(travel.castShadow, false)
  actors.clear()
  assert.equal(flash.intensity + travel.intensity, 0)
  actors.dispose()
})

test('one nearby projectile owns the light during a volley and a rocket can take priority', () => {
  const sim = new CombatSim({ primary: 'shotgun' })
  sim.step(aim)
  const [p, q] = sim.projectiles.filter((p) => p.active)
  const src = new ShotLight(),
    amber = new Color('orange'),
    red = new Color('red')
  src.begin(0, 0, frame)
  src.track(p, amber, 2, 0, 1)
  src.track(q, red, 2, 0, 1)
  src.begin(0, 0, frame)
  src.track(q, red, 2, 0, 1)
  src.track(p, amber, 2.1, 0, 1)
  assert.equal(src.lamp.position.x, 2.1)
  q.weapon = 'rocket'
  src.track(q, red, 3, 0, 1)
  assert.ok(src.lamp.color.equals(red))
  const intensity = src.lamp.intensity
  src.begin(0, 0, 0)
  src.track(q, red, 21, 0, 1)
  assert.equal(src.lamp.intensity, intensity)
  for (let i = 0; i < 30; i++) src.begin(0, 0, frame)
  assert.equal(src.lamp.intensity, 0)
})

test('muzzle lobes have transparent outer vertices and project forwards', () => {
  const g = lightBloom(true)
  g.computeBoundingBox()
  assert.ok(g.boundingBox!.max.z > 3 * Math.abs(g.boundingBox!.min.z))
  assert.equal(g.attributes.color.itemSize, 4)
  assert.equal(g.attributes.color.getW(2), 0)
  assert.ok(g.attributes.color.getW(0) > 0.5)
  g.dispose()
})

test('an intrinsic weapon shows its own element and returns to selected ammo on swap', () => {
  const sim = new CombatSim({ primary: 'sun', ammo: 'poison', secondary: 'pistol' })
  assert.equal(sim.attackElement, 'fire')
  assert.equal(sim.intrinsicElement, 'fire')
  sim['equip']('pistol')
  assert.equal(sim.intrinsicElement, undefined)
  assert.equal(sim.attackElement, 'poison')
})

test('a plain shaft stays dark, a primed tip lights up and hot tracers win within the same volley', () => {
  const sim = new CombatSim({primary:'longbow'})
  const shot = sim['fireFriendly'](0,20,'longbow','physical')!
  const src = new ShotLight(), tint = new Color('orange')
  src.begin(0,0,frame)
  src.track(shot,tint,1,0,1)
  assert.equal(src.lamp.intensity,0)
  shot.primed = true
  src.track(shot,tint,1,0,1)
  assert.ok(src.lamp.intensity > 0)

  src.clear()
  src.begin(0,0,frame)
  const tracer = sim['fireFriendly'](0,12,'machineGun','physical')!
  const bright = {...tracer,id:3}
  const dull = {...tracer,id:4}
  src.track(dull,tint,1,0,1)
  src.track(bright,tint,2,0,1)
  assert.equal(src.lamp.position.x,2)
  src.begin(0,0,frame)
  src.track(bright,tint,2,0,1)
  src.track(dull,tint,1,0,1)
  assert.equal(src.lamp.position.x,2)
})
