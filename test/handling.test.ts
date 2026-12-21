import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression, HERO } from '../src/progression.ts'
import { handlingCaps, temper, type Handling } from '../src/handling.ts'
const aim = { aimX: 1, aimY: 0, attack: true, moveX: 1, moveY: 0 }
function walk(movement: Partial<Handling> = {}, input = aim, n = 30, oneHand = false) {
  const s = new CombatSim({ profileLevel: 1, moveSpeed: HERO.speed, movement, oneHand })
  for (let i = 0; i < n; i++) s.step(input)
  return s
}
test('a fresh combat stride depends on facing and on footwork training', () => {
  const side = { ...aim, moveX: 0, moveY: 1 },
    back = { ...aim, moveX: -1 }
  const free = walk().player.x
  assert.ok(walk({}, side).player.y < free * 0.75)
  assert.ok(-walk({}, back).player.x < free * 0.62)
  assert.equal(walk({ strafe: 10 }, side).player.y, free)
  assert.equal(-walk({ retreat: 10 }, back).player.x, free)
  assert.equal(-walk({}, back, 1, true).player.x, walk({}, aim, 1).player.x)
})
test('acceleration, steering and braking are separate fixed-tick upgrades', () => {
  assert.ok(walk({ acceleration: 10 }, aim, 1).player.x > walk({}, aim, 1).player.x)
  function drift(movement: Partial<Handling>, y: number) {
    const s = walk(movement),
      x = s.player.x
    s.step({ ...aim, moveX: 0, moveY: y })
    return s.player.x - x
  }
  assert.ok(drift({ braking: 10 }, 0) < drift({}, 0))
  assert.ok(drift({ steering: 10 }, 1) < drift({}, 1))
  assert.equal(drift({ steering: 10 }, 0), drift({}, 0))
})
test('old saves keep earned strength and train each new movement stat up to ten', () => {
  const game = new Progression({
    buildings: { home: 4 },
    hero: { attributes: { strength: 38 }, attributePoints: 60 },
  } as never)
  for (const key of Object.keys(handlingCaps) as (keyof Handling)[]) {
    for (let i = 0; i < 10; i++) assert.ok(game.spendAttribute(key))
    assert.equal(game.spendAttribute(key), false)
  }
  const restored = new Progression(JSON.parse(JSON.stringify(game.state))).state.hero
  assert.equal(restored.attributes.strength, 38)
  assert.equal(restored.attributes.retreat, 10)
  assert.equal(restored.attributePoints, 10)
})
test('field grunts survive the opening cut and high gear still earns a diminishing return', () => {
  const s = new CombatSim({
    profileLevel: 1,
    expedition: true,
    damageMultiplier: HERO.damage,
    autoPowers: { aura: 0, meteor: 0 },
  })
  s['spawnEnemy']('grunt', 1.45)
  const e = s.enemies.find((e) => e.active)!
  e.x = 1.45
  e.y = 0
  s.step(aim)
  assert.ok(e.health > 0 && e.health < e.maxHealth)
  assert.ok(temper(13, 1.35, 1.65) > temper(12, 1.35, 1.65))
  assert.ok(temper(13, 1.35, 1.65) < 4)
})
test('a Warden resists sustained bursts equally for single and multi-shot attacks', () => {
  function volley(n: number) {
    const s = new CombatSim({ profileLevel: 4, route: true, expedition: true })
    s['spawnEnemy']('boss', 4)
    const e = s.enemies.find((e) => e.kind === 'boss' && e.active)!
    for (let i = 0; i < n; i++) s['hit'](e, e.maxHealth / n, 'rifle', 'physical', 1, 0, 'core', 'rifle')
    return e.health / e.maxHealth
  }
  assert.ok(volley(1) > 0.9)
  assert.ok(Math.abs(volley(1) - volley(10)) < 1e-8)
})

test('fresh travel and Agility use real metres per second, including on a diagonal', () => {
  function measure(bonus: number, diagonal = false) {
    const s = new CombatSim({ moveSpeed: HERO.speed + bonus })
    const input = { ...aim, attack: false, moveY: diagonal ? 1 : 0 }
    for (let i = 0; i < 100; i++) s.step(input)
    const { x, y } = s.player
    s.step(input)
    return Math.hypot(s.player.x - x, s.player.y - y) * 60
  }
  assert.ok(Math.abs(measure(0) - 5.2) < 1e-5)
  assert.ok(Math.abs(measure(0, true) - 5.2) < 1e-5)
  assert.ok(Math.abs(measure(0.13) - 5.33) < 1e-5)
  assert.ok(measure(16 * 0.13) > 6.5 && measure(16 * 0.13) < 6.7)
})
test('speed stacks stay responsive and bounded, without flattening the last upgrade', () => {
  const maximum = (agility: number, stride: number, boost: boolean) => {
    const s = new CombatSim({
      moveSpeed: HERO.speed + 0.2 + agility * 0.13,
      implants: { 'hydraulic-legs': 24 },
      movement: handlingCaps,
    })
    s.cardLevels.stride = stride
    s['runeMove'] = 0.35
    if (boost) s['tailwind'] = 100
    for (let i = 0; i < 48; i++) s.step({ ...aim, attack: false })
    return s['moveVX']
  }
  const pace = maximum(16, 5, true)
  assert.ok(7 < pace && pace < 7.6)
  assert.ok(pace > maximum(15, 5, true))
  assert.ok(pace > maximum(16, 4, true))
  assert.ok(pace > maximum(16, 5, false))
  assert.ok(maximum(10000, 5, true) < 7.6)
})
