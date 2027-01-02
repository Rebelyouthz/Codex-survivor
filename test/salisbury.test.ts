import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, SEAL_SECONDS, WEAPON_SPECS } from '../src/combat.ts'
import { Progression, prepared } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { bonusDamage } from '../src/chamber.ts'

const idle = { moveX: 0, moveY: 0, attack: false, aimX: 1, aimY: 0 }
function salisbury(legacy = false) {
  const game = new Progression(legacy ? { stats: { deaths: 1 } } : {})
  game.findBlade()
  return new CombatSim({ ...heroKit(game), seed: 498, stage: 1, route: true,
    ringbreaker: true, preparationBlocked: !prepared(game.state) })
}

test('the first relay needs both an objective and the seal. Leaving keeps the expedition open', () => {
  for (const byTime of [true, false]) {
    const s = salisbury()
    const door = s.objectives[3]
    Object.assign(s.player, { x: door.x, y: door.y })
    s.kills = s.passageGoal(door) - 1
    s.tick = 60 * SEAL_SECONDS - 2
    assert.ok(!s.atReturnRelay)
    s.objectives[0].complete = true
    assert.ok(!s.atReturnRelay)
    if (!byTime) s.kills++
    s.step(idle)
    s.step(idle)
    assert.ok(s.atReturnRelay)
    assert.equal(s.guardian!.mode, 'sleep')
    assert.ok(!s.interact())
    s.player.x += 7
    s.step(idle)
    assert.ok(!s.atReturnRelay)
    assert.equal(s.phase, 1)
    assert.equal(s.status, 'active')
  }
})

test('old profiles retain their boss. Crossing the seal never skips him', () => {
  const s = salisbury(true)
  const door = s.objectives[3]
  s.objectives[0].complete = true
  s.kills = s.passageGoal(door)
  Object.assign(s.player, { x: door.x, y: door.y })
  s.step(idle)
  assert.ok(!s.atReturnRelay && !s.interact())
  assert.equal(s.guardian!.mode, 'rise')
})

test('only active time and confirmed combat count toward the short-trip allowance', () => {
  const s = salisbury()
  for (let i = 0; i < 10; i++) s.step(idle)
  assert.deepEqual(s.activity, { seconds: 0, contact: false })
  for (let i = 0; i < 12; i++) s.step({ ...idle, moveX: 1 })
  assert.deepEqual(s.activity, { seconds: 0.2, contact: false })
  s['spawnEnemy']('grunt', 4)
  const e = s['activeEnemies'][0]!
  s['hit'](e, 10, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  s.step(idle)
  assert.deepEqual(s.activity, { seconds: 13 / 60, contact: true })
})

test('all bare weapons carry the starter factor. A perfect Bog Mortar reload applies once', () => {
  const kit = heroKit(new Progression())
  for (const w of Object.keys(WEAPON_SPECS)) assert.equal(kit.bonuses[w as keyof typeof kit.bonuses]?.damage, 0.8, w)
  const s = salisbury()
  const ordinary = s['fireFriendly'](0, 100, 'mortar', 'fire')!
  s['primed'] = true
  const primed = s['fireFriendly'](0, 100, 'mortar', 'fire')!
  assert.equal(primed.damage, ordinary.damage * bonusDamage)
})

test('raven wound uses actual impact and scythe threshold follows the scaled hit', () => {
  const s = salisbury()
  s['spawnEnemy']('grunt', 5)
  const e = s['activeEnemies'][0]!
  s['pathRanks'].ravens = { echo: 1 }
  e.health = e.maxHealth = 100
  s['hit'](e, 20, 'katana', 'physical', 1, 0, 'core', 'ravens', { powerId: 'ravens' })
  assert.ok(Math.abs(e.wound! - (100 - e.health) * 0.45) < 1e-6)
  e.health = 30
  const cut = () => s['hit'](e, 20, 'katana', 'physical', 1, 0, 'core', 'scythe', { powerId: 'scythe' })
  cut()
  assert.ok(e.active && e.health > 12)
  e.health = 26
  cut()
  assert.ok(!e.active)
})

test('the short return signal is never a shortcut past Ringbreaker or a later seal', () => {
  const first = salisbury()
  const relay = first.objectives[3]
  assert.equal(first.passageGoal(relay), 50)
  assert.equal(first.passageGoal(first.objectives[4]), 450)
  Object.assign(first.player, { x: relay.x, y: relay.y })
  first.kills = 50
  assert.ok(!first.atReturnRelay, 'the runestone still matters')
  first.objectives[0].complete = true
  assert.ok(first.atReturnRelay)
  first.step(idle)
  assert.equal(first.guardian!.mode, 'sleep')
  assert.equal(first.phase, 1)
  const prepared = salisbury(true)
  const stairs = prepared.objectives[3]
  assert.equal(prepared.passageGoal(stairs), 180)
  prepared.objectives[0].complete = true
  prepared.kills = 50
  Object.assign(prepared.player, { x: stairs.x, y: stairs.y })
  prepared.step(idle)
  assert.ok(prepared.sealRemaining(stairs) > 0)
  assert.ok(!prepared.atReturnRelay)
  assert.equal(prepared.guardian!.mode, 'sleep')
})
