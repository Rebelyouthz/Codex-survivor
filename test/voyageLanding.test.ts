import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'

const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }

function pilot(finishers = true) {
  const pages = Array.from({ length: 7 }, () => ({ signals: 3, trips: 1, kills: 310, time: 480, level: 13 }))
  const p = new Progression({ memories: ['a4-won'], campaign: { log: { pages } } })
  assert.ok(p.chooseVoyage('eclipse', 'sera'))
  const s = new CombatSim({ route: true, stage: 4, campaign: p.state.campaign,
    expedition: true, wardenFinales: finishers, seed: 712, profileLevel: 19 })
  s.phase = 3
  for (const goal of s.objectives) goal.complete = true
  s.sounding!.signals = 3
  const e = s['beginDuel']('boss', 6.2)!
  s.bossSpawned = true
  s['nextRift'] = 1
  e.attackTimer = 0
  for (let n = 0; n < 160 && !s.projectileCount; n++) s.step(still)
  assert.ok(s.projectileCount && s.rift)
  s['dodgeWindow'] = 2
  s['evade']()
  assert.ok(s.timeScale < 1)
  s['spawnPickup'](24, 21, 'coin', 17)!.parcel = 'gold'
  e.health = finishers ? .051 * e.maxHealth : 1
  s['hit'](e, 1e7, 'katana', 'physical', 1, 0, 'head', 'katana')
  assert.equal(!!s.finale, finishers)
  assert.equal(s.rift, null, 'the red marker cannot survive into the frozen prompt')
  for (let n = 0; n < 435 && s.finale; n++)
    s.step({ ...still, finish: s.finale.waiting && s.finale.age === 18 })
  assert.equal(s.onBoard, true)
  return s
}

test('Pilot’s finisher ends focus and flight, securing only earned parcels once', () => {
  for (const finishers of [true, false]) {
    const s = pilot(finishers)
    s.step(still)
    assert.equal(s.timeScale, 1)
    assert.equal(s.rift, null)
    assert.equal(s.projectileCount, 0)
    assert.equal(s.pickups.some(p => p.active), false)
    assert.equal(s.spoils.coins, 17)
    s.collectParcels()
    assert.equal(s.spoils.coins, 17)
  }
})

test('the walk to Nine gives no active time for XP and still requires the white step', () => {
  const s = pilot()
  const activity = s.activity
  for (let i = 0; i < 3600; i++) s.step({ ...still, moveX: 1 })
  assert.deepEqual(s.activity, activity)
  assert.ok(s.player.x > 30)
  assert.equal(s.status, 'active')
  const step = s.activeObjective!
  assert.equal(step.id, 'nine')
  for (let i = 0; i < 1200 && step.progress < step.target - 1; i++) {
    const x = step.x - s.player.x, y = step.y - s.player.y
    const length = Math.max(1, Math.hypot(x, y))
    s.step({ ...still, moveX: x / length, moveY: y / length })
  }
  assert.equal(step.progress, step.target - 1)
  assert.equal(s.sounding!.receipt.rescued, false)
  s.step(still)
  assert.equal(s.status, 'victory')
  assert.ok(s.sounding!.receipt.rescued)
  assert.deepEqual(s.activity, activity)
})

test('only actual rifts request the red circle tutorial, with the live arena radius', () => {
  const s = new CombatSim({ route: true, stage: 1, expedition: true, seed: 401, maxHealth: 9999 })
  for (const duel of [false, true]) {
    s.bossSpawned = duel
    s.rift = null
    s['nextRift'] = 0
    s.events.length = 0
    s['updateRift']()
    const alert = s.events.find(e => e.type === 'warning' && e.source === 'rift')
    assert.ok(alert)
    assert.equal(alert.power, duel ? 2.75 : 2.24)
  }
})
