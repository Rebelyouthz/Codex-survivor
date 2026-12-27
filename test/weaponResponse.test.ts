import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { gunProfiles } from '../src/gunProfiles.ts'
import { ShotResponse, stepBrass, strokePower } from '../src/weaponResponse.ts'

test('the bore stays on target at ignition, the wrist lifts, then the shoulder catches the stock', () => {
  for (const { settle } of Object.values(gunProfiles)) {
    const kick = new ShotResponse()
    kick.start(1, settle, false, false)
    kick.sample(0)
    assert.equal(kick.slide + kick.shoulder + kick.wrist, 0)
    kick.sample(.012)
    assert.equal(kick.shoulder, 0)
    assert.ok(kick.slide > 0)
    kick.sample(.26 / settle)
    const wrist = kick.wrist, shoulder = kick.shoulder
    assert.ok(wrist > .9 && wrist < 1.1)
    kick.sample(.106)
    assert.ok(kick.wrist < wrist && kick.shoulder > shoulder)
    assert.equal(kick.left + kick.slide, 0)
    kick.sample(1)
    assert.equal(kick.left + kick.wrist + kick.shoulder, 0)
  }
})

test('automatic fire carries the last lift independently of display rate and stops cycling the empty hand', () => {
  const values = (fps: number) => {
    const recoil = new ShotResponse()
    for (let shot = 0; shot < 90; ++shot) {
      recoil.start(shot ? .07 : 1, 15, shot % 6 === 0, shot < 89)
      for (let tick = 0; tick < .07 * fps; tick++) {
        recoil.sample(tick / fps)
        assert.ok(recoil.wrist >= 0 && recoil.wrist < 1.24)
      }
    }
    recoil.sample(.055)
    assert.ok(recoil.left < .01 && recoil.wrist > .4)
    return [recoil.wrist, recoil.left, recoil.shoulder, recoil.slide]
  }
  assert.deepEqual(values(30), values(144))
})

test('ejected brass lands at the same place after several bounces with long or short frames', () => {
  const pos = (steps: number, hull: boolean) => {
    const p = { x: 0, y: 1, z: 1.4, dx: 2, dy: -.6, dz: 1.6, rotation: .5 }
    for (let i = 0; i < steps; i++) stepBrass(p, 1.8 / steps, hull)
    assert.equal(p.dz, 0)
    return p
  }
  for (const hull of [false, true]) {
    const p = pos(1, hull), q = pos(230, hull)
    assert.ok(Math.abs(p.x - q.x) + Math.abs(p.z - q.z) + Math.abs(p.rotation - q.rotation) < 1e-8)
  }
  assert.ok(pos(1, true).x < pos(1, false).x)
})

test('a live cartridge, a freezing round, a burning round and a chain own separate contact effects', t => {
  const actors = new Actors(new Scene()), game = new CombatSim()
  t.after(() => actors.dispose())
  actors.effects.blood = 0
  const shot: CombatEvent = {
    type: 'hit', source: 'rifle', weapon: 'rifle', zone: 'core', enemyKind: 'grunt',
    element: 'electric', x: 1.3, y: 1.8, z: .89, dx: 1, dy: 0, power: 12,
  }
  const live = () => actors['fx'].filter(e => e.active)
  for (const [element, effect] of [['electric', 'current'], ['ice', 'splinter'], ['fire', 'ember']] as const) {
    actors.clear()
    actors['tickBudget'] = 69
    actors['impact']({ ...shot, element }, game)
    assert.deepEqual([...new Set(live().map(e => e.type))], [effect])
    actors['stepFx'](.04)
    if (element === 'ice') assert.ok(actors['rounds'].ice.count > 0)
    if (element === 'electric') assert.ok(actors['streams'].count > 0)
    actors['stepFx'](.55)
    assert.equal(live().length, 0)
  }
  actors.clear()
  const bolt: CombatEvent = { ...shot, powerId: 'lightning', source: 'lightning', power: 5 }
  actors['power'](bolt)
  actors['impact'](bolt, game)
  assert.deepEqual(live().map(e => e.type), ['arc'])
  assert.ok(strokePower(.48) > strokePower(.61))
  actors['stepFx'](.03)
  const n = actors['streams'].count
  assert.ok(n > 5 && n <= 18)
  assert.ok(actors['streams'].instanceMatrix.array.every(Number.isFinite))
  assert.equal(actors['rings'].count, 0)
})

test('a large electric volley keeps one travel light and reserves streak capacity for impacts', t => {
  const actors = new Actors(new Scene()), game = new CombatSim({ primary: 'smg' })
  t.after(() => actors.dispose())
  for (let i = 0; i < 128; i++) game['fireFriendly'](.01 * i, 16, 'smg', 'electric')
  for (const density of [.63, 1]) {
    actors.clear()
    actors.effects.density = density
    actors['drawProjectiles'](game, true)
    assert.equal(actors['rounds'].jacket.count, 128)
    assert.equal(actors['bolts'].count, 128)
    const lamp = actors['travel'].lamp
    assert.ok(lamp.intensity > 0 && lamp.color.g > lamp.color.b && lamp.color.b > lamp.color.r)
    const lines = actors['streams'].count
    assert.ok(density < .8 ? lines === 0 : lines > 0 && lines <= 100)
  }
})
