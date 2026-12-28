import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim } from '../src/combat.ts'
import { beats, riseDuration } from '../src/ringbreaker.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const held = { ...idle, finish: true }
const tap = { ...idle, finishTap: true }

test('a fresh tap works on the very first Warden frame and cannot carry through the wind-up', () => {
  for (const stage of [1, 2, 3, 4]) {
    const s = new CombatSim({ seed: 145, stage, profileLevel: 4, route: true, expedition: true, wardenFinales: true })
    s['spawnEnemy']('boss', 4)
    const boss = s.enemies.find(e => e.active)!
    if (stage === 4) s['receive'](boss)
    s.bossSpawned = true
    boss.health = 1
    s['hit'](boss, 300, 'pistol', 'physical', 1, 0, 'head', 'pistol')
    const f = s.finale!
    assert.ok(f.waiting && f.clock === 0)
    s.step(tap)
    assert.equal(f.phase, 1)
    for (let i = 0; i < f.rite.wind - 1; i++) s.step(held)
    s.step({ ...held, finishTap: true }) // wind-up is still on screen
    s.step(held)
    assert.equal(f.phase, 2)
    assert.equal(s.kills, 0)
    s.step({ ...held, finishTap: true })
    assert.equal(f.phase, 3)
    for (let i = 0; i < 180 && s.finale; i++) s.step(held)
    assert.equal(s.kills, 1)
    assert.equal(s.status, 'victory')
  }
})

test('Ringbreaker takes one tap per visible cue, even with another control down', () => {
  const s = new CombatSim({ seed: 181, stage: 1, profileLevel: 4, route: true, expedition: true, ringbreaker: true })
  const d = s.guardian!
  const stairs = s.objectives[3]
  s.objectives[0].complete = true
  s.kills = s.passageGoal(stairs)
  s.player.x = stairs.x
  s.player.y = stairs.y
  for (let i = 0; i < riseDuration; i++) s.step(idle)
  d.foe!.health = d.foe!.maxHealth * .05
  s.step(idle)
  assert.ok(d.finishing)
  for (const [phase, beat] of beats.entries()) {
    for (let i = 0; i < 30 && !d.waiting; i++) s.step({ ...held, finishTap: true })
    assert.ok(d.waiting && d.phase === phase)
    s.step(held)
    assert.ok(d.waiting)
    s.step({ ...held, finishTap: true })
    assert.ok(d.moving)
    for (let i = 0; i < beat.duration; i++) s.step(held)
  }
  assert.equal(d.mode, 'dead')
  assert.equal(s.chests.filter(c => c.source === 'ringbreaker').length, 1)
})
