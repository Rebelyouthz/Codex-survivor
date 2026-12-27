import { test, type TestContext } from 'node:test'
import { Vector3 } from 'three'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
const aim = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function hunt() {
  const s = new CombatSim({
    route: true,
    expedition: true,
    profileLevel: 4,
    skills: ['execution', 'block'],
    autoPowers: { aura: 0, meteor: 0 },
    maxHealth: 500,
  })
  s.tick = 2100
  s['spawnTimer'] = 500
  s['spawnEnemy']('ram', 4)
  const e = s.enemies.find((e) => e.active)!
  return { s, e }
}
test('only one Skinwalker hunts at a time and a reused enemy slot loses its identity', () => {
  const { s, e } = hunt()
  assert.ok(e.hunter)
  s['spawnEnemy']('ram', 4)
  assert.equal(s.enemies.filter((e) => e.active && e.hunter).length, 1)
  e.x = 1.5
  e.y = 0
  e.health = 5
  s.step({ ...aim, special: true })
  assert.ok(s.events.some((e) => e.type === 'kill' && e.hunter))
  assert.ok(s.pickups.some((p) => p.active && p.kind === 'xp' && p.rarity === 4))
  s['spawnEnemy']('grunt', 2)
  assert.equal(e.hunter, false)
})
test('missing a hunter rush generates one committed return telegraph, not an infinite charge', () => {
  const { s, e } = hunt()
  Object.assign(e, { x: 4, y: 3, chargeX: -1, chargeY: 0, chargeTime: 0.46, returnPounce: true })
  for (let i = 0; i < 28; i++) s.step(aim)
  assert.ok(e.telegraph > 0 && !e.returnPounce)
  const heading = e.chargeX
  s.player.y = -4
  for (let i = 0; i < 30; i++) s.step(aim)
  assert.equal(e.chargeX, heading)
  assert.ok(e.chargeTime)
  for (let i = 0; i < 28; i++) s.step(aim)
  assert.equal(e.telegraph, 0)
})

test('the close swipe stays committed, can miss, and has a parry window', () => {
  for (const mode of ['stand', 'sidestep', 'parry']) {
    const { s, e } = hunt()
    Object.assign(e, { x: 1.75, y: 0, attackTimer: 0 })
    s.step(aim)
    assert.ok(e.swiping && !e.returnPounce)
    if (mode === 'sidestep') s.player.x = 3.45
    const start = s.player.health
    for (let i = 0; i < 36 && e.swiping; i++) s.step({ ...aim, block: mode === 'parry' && e.telegraph <= 0.06 })
    assert.ok(!e.swiping && e.followThrough && !e.chargeTime)
    assert.equal(s.player.health < start, mode === 'stand')
    if (mode === 'parry') assert.ok(e.knockX > 0)
  }
})

test('limb trauma stops a return pounce and clears on slot reuse', () => {
  for (const zone of ['leg', 'arm'] as const) {
    const { s, e } = hunt()
    e.returnPounce = true
    s['hit'](e, e.health * 0.51, 'katana', 'physical', 1, 0, zone, 'katana')
    assert.ok(e.health > 0 && !e.returnPounce)
    assert.equal(!!e.torn, zone === 'arm')
    assert.equal(e.limping, zone === 'leg')
    s['hit'](e, 999, 'katana', 'physical', 1, 0, 'core', 'katana')
    s['spawnEnemy']('grunt', 2)
    assert.ok(e.active && !e.limping && !e.torn && !e.swiping)
  }
})

import { readFileSync } from 'node:fs'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { SkinwalkerView } from '../src/skinwalker.ts'
async function rig(t: TestContext, small = false) {
  const globals = globalThis as Record<string, unknown>
  for (const [k, v] of Object.entries({ self: globalThis, createImageBitmap: async () => ({}) })) {
    if (k in globals) continue
    globals[k] = v
    t.after(() => {
      delete globals[k]
    })
  }
  const data = readFileSync('public/media/skinwalker' + (small ? '.small' : '') + '.glb')
  const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(data).buffer, '')
  const view = new SkinwalkerView()
  t.after(() => view.dispose())
  view.bind(scene)
  return { view, scene }
}

test('the shipped hunter rig sheds two distinct pieces, resets and respects blood settings', async (t) => {
  const { view } = await rig(t)
  const damage = view['damage']!
  const g = damage['mesh'].geometry
  const count = g.index!.count
  for (const blood of [1, 0]) {
    const { s, e } = hunt()
    view.draw(e, 0, 0.016, blood)
    s['hit'](e, e.health * 0.51, 'shotgun', 'physical', 1, 0, 'arm', 'shotgun')
    assert.ok(
      view.hit(
        s.events.find((v) => v.type === 'hit')!,
        blood,
      ),
    )
    view.draw(e, 0, 0.016, blood)
    const remaining = g.drawRange.count
    assert.equal(remaining < count, !!blood)
    s['hit'](e, 999, 'katana', 'physical', 1, 0, 'head', 'katana')
    assert.ok(
      view.down(
        s.events.find((v) => v.type === 'kill')!,
        blood,
      ),
    )
    view.begin(0.2, 0, blood, () => {})
    assert.equal(g.drawRange.count < remaining, !!blood)
    assert.equal(damage['next'], 2 * blood)
    view.clear()
    assert.equal(g.drawRange.count, count)
    assert.equal(damage['next'], 0)
  }
})

test('the first map cycles through three distinct close attacks and keeps the unique hunter rig', () => {
  const { s, e } = hunt()
  assert.equal(e.guise, undefined)
  const moves = []
  for (let i = 0; i < 4; i++) {
    Object.assign(e, { x: 1.75, y: 0, attackTimer: 0, followThrough: 0 })
    s.step(aim)
    assert.ok(e.swiping)
    for (let n = 0; n < 60 && e.swiping; n++) s.step(aim)
    moves.push(e.rakeStyle)
  }
  assert.deepEqual(moves, [0, 1, 2, 0])
})

test('all three claw strokes travel continuously through contact at 60 Hz', async (t) => {
  const { view, scene } = await rig(t)
  const arms = ['upper_arm_r', 'upper_arm_l', 'spine', 'chest'].map((name) => scene.getObjectByName(name)!)
  const left = scene.getObjectByName('hand_l')!,
    right = scene.getObjectByName('hand_r')!
  for (const style of [0, 1, 2]) {
    const { e } = hunt()
    let max = 0
    const l = new Vector3(),
      r = new Vector3()
    const wind = [0.54, 0.46, 0.83][style]
    for (let n = -60; n <= 40; n++) {
      const prev = arms.map((a) => a.quaternion.clone())
      const u = n / 60
      Object.assign(e, {
        rakeStyle: style,
        swiping: u < 0 && u >= -wind,
        telegraph: u >= -wind && u < 0 ? -u : 0,
        followThrough: u < 0 ? 0 : Math.max(0, 0.42 - u),
      })
      view.draw(e, 0, 1 / 60, 0)
      left.getWorldPosition(l)
      right.getWorldPosition(r)
      if (n === -17 && style === 2) assert.ok(l.y > 2.2 && r.y > 2.2, 'both hands rise before the slam')
      if (n === 0) {
        assert.equal(l.z - e.y > 1.6, style !== 0, 'left hand reaches into the warning sector')
        assert.equal(r.z - e.y > 1.6, style !== 1, 'right hand reaches into the warning sector')
        if (style !== 2) assert.ok((style ? r.y : l.y) < 0.21, 'the supporting hand stays down')
      }
      if (n > -60) arms.forEach((a, i) => (max = Math.max(max, a.quaternion.angleTo(prev[i]))))
    }
    assert.ok(max < 0.36, 'style ' + style + ' peak radians per frame ' + max)
    view.clear()
  }
})

test('the phone rig plants and lifts all four paws from a slow stalk through a run', async (t) => {
  const { view, scene } = await rig(t, true)
  for (const speed of [0.8, 2.4, 4.2]) {
    const { e } = hunt()
    const paws = ['hand_l', 'hand_r', 'foot_l', 'foot_r'].map((name) => ({
      joint: scene.getObjectByName(name)!,
      previous: new Vector3(),
      point: new Vector3(),
      floor: name.startsWith('hand') ? 0.184 : 0.151,
      planted: 0,
      lift: 0,
    }))
    for (let frame = 0; frame < 180; frame++) {
      e.x += speed / 60
      assert.ok(view.draw(e, Math.PI / 2, 1 / 60, 0))
      if (frame < 60) continue
      for (const p of paws) {
        p.joint.getWorldPosition(p.point)
        if (p.point.distanceTo(p.previous) < 0.001 && Math.abs(p.point.y - p.floor) < 0.01) p.planted++
        p.lift = Math.max(p.lift, p.point.y - p.floor)
        p.previous.copy(p.point)
      }
    }
    for (const p of paws) {
      assert.ok(p.planted > 20, p.joint.name + ' skates at ' + speed + ' m/s')
      assert.ok(p.lift > 0.08, p.joint.name + ' drags at ' + speed + ' m/s')
    }
    view.clear()
  }
})
