import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { riseDuration } from '../src/ringbreaker.ts'

const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
function ring() {
  const s = new CombatSim({ seed: 145, stage: 1, route: true, ringbreaker: true, expedition: true, profileLevel: 4 })
  s.objectives[0].complete = true
  const stairs = s.objectives[3]
  s.kills = s.passageGoal(stairs)
  s.player.x = stairs.x
  s.player.y = stairs.y
  for (let i = 0; i < riseDuration; i++) s.step(idle)
  assert.equal(s.guardian!.mode, 'hunt')
  return s
}

test('burn and poison tick down on the guardian without running brute movement, flash or attacks twice', () => {
  for (const element of ['fire', 'poison'] as const) {
    const s = ring()
    const d = s.guardian!, e = d.foe!
    s['hit'](e, 2.4, 'pistol', element, 0, -1, 'core', 'pistol')
    const hp = e.health, glow = e.flash
    e.chill = 0.3
    e.attackTimer = 0.22
    const age = d.age
    s.step(idle)
    assert.ok(e.health < hp)
    assert.equal(e.flash, glow - 1 / 60)
    assert.equal(e.attackTimer, 0.22)
    assert.equal(d.age, age + 1)
    for (let i = 0; i < 160; i++) s.step(idle)
    assert.equal(e.statusTime, 0)
    assert.equal(e.chill, 0)
    const settled = e.health
    for (let i = 0; i < 20; i++) s.step(idle)
    assert.equal(e.health, settled)
  }
})

test('bleed shares the current shell with a recent shot rather than ignoring the budget', () => {
  const s = ring(), e = s.guardian!.foe!
  e.wound = 62
  e.woundWeapon = 'katana'
  s['hit'](e, 600, 'pistol', 'physical', 0, -1, 'core', 'pistol')
  const hp = e.health, load = e.wardLoad
  s.step(idle)
  const spent = 62 - e.wound
  assert.ok(spent > 0 && e.health < hp && hp - e.health < spent)
  assert.ok(Math.abs((e.wardLoad - load) * e.maxHealth - spent) < 1e-8)
  for (let i = 0; i < 260; i++) s.step(idle)
  assert.equal(e.wound, 0)
})

test('each lingering effect can start a single finisher at 5%, without paying a kill or taking another tick', () => {
  for (const type of ['fire', 'poison', 'bleed'] as const) {
    const s = ring(), d = s.guardian!, e = d.foe!
    if (type !== 'bleed') {
      e.statusTime = 1.2
      e.statusElement = type
    }
    e.wound = 7
    e.health = 0.05 * e.maxHealth + 0.01
    const kills = s.kills
    s.step(idle)
    assert.ok(d.finishing && e.active)
    if (type !== 'bleed') assert.equal(e.wound, 7, 'burn started the finisher before bleeding was spent')
    else assert.ok(e.wound < 7)
    const left = e.health, clock = s.tick
    for (let i = 0; i < 90; i++) s.step(idle)
    assert.equal(s.tick, clock)
    assert.equal(e.health, left)
    assert.equal(s.kills, kills)
    assert.equal(s.chests.length, 0)
    assert.equal(d.cues.filter(c => c === 'timebreak').length, 1)
  }
})

test('a level pulse can cross 5% or overkill, but still offers the card before the full finisher', () => {
  for (const stairs of [true, false]) for (const lethal of [true, false]) {
    const s = stairs ? ring() : new CombatSim({
      seed: 145, stage: 1, route: true, expedition: true, wardenFinales: true, profileLevel: 4,
    })
    if (!stairs) {
      s['spawnEnemy']('boss', 3)
      s.bossSpawned = true
    }
    const e = s.enemies.find(a => a.active)!
    const kills = s.kills
    e.health = lethal ? 1 : e.maxHealth * 0.05 + 0.01
    s.status = 'surge'
    s.xp = s.xpRequired
    const { x, y } = e
    for (let i = 0; i < 54; i++) s.step({ ...idle, finishTap: true })
    assert.equal(s.status, 'cards')
    assert.ok(e.active && e.health > 0 && e.health <= 0.05 * e.maxHealth)
    assert.equal(e.x, x)
    assert.equal(e.y, y)
    assert.equal(s.kills, kills)
    assert.equal(s.chests.length, 0)
    const pending = () => s.finale || s.guardian?.finishing
    assert.ok(!pending())
    assert.equal(s.chooseCard('invalid'), false)
    assert.ok(!pending())
    assert.ok(s.chooseCard(s.cardChoices[0].id))
    assert.ok(pending())
    assert.equal((s.finale ?? s.guardian)!.age, 0)
    assert.equal((s.finale ?? s.guardian)!.remaining, 1)
    if (!stairs) assert.equal(s.finale!.blow.lethal, lethal)
  }
})
