import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

const still = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }

function campaign(stage: number, stairs = false) {
  const sim = new CombatSim({
    stage, route: true, ringbreaker: stairs, seed: 230, expedition: true, profileLevel: 4, wardenFinales: true,
  })
  if (stairs) {
    const door = sim.objectives[3]
    sim.objectives[0].complete = true
    sim.kills = sim.passageGoal(door)
    sim.player.x = door.x
    sim.player.y = door.y
  } else {
    sim.phase = 3
    for (const o of sim.objectives) o.complete = true
    sim.kills = sim.bossGoal
  }
  return sim
}

function crowd(sim: CombatSim) {
  const p = sim.player
  sim['spawnEnemy']('grunt', 4)
  sim['spawnEnemy']('shooter', 6)
  sim['nextHunt'] = 0
  sim['spawnEnemy']('ram', 5)
  sim['nextScarab'] = 0
  sim['callScarab']()
  sim['mark'](p.x, p.y, 3, 1, 'fire')
  sim.rift = { x: p.x, y: p.y, ticks: 1, radius: 3 }
  sim['nextRift'] = 0
  const altar = sim.altars[0]
  altar.phase = sim.phase
  altar.trial = 'marked'
  sim['beginTrial'](altar)
  assert.ok(sim['markedFoe']?.active && sim['hunter'] && sim['scarab'])
  sim.goldFlight.active = true
  const f = sim.flies
  f.gather(sim['hive'], 0)
  for (const lane of f.lanes) lane.left = 0
  f.step(sim['hive'])
  assert.ok(f.flying > 0)
  f.gather(sim['hive'], 1)
  Object.assign(f.globs[0], { active: true, age: 99, x: p.x, y: p.y, toX: p.x, toY: p.y })
  Object.assign(f.puddles[0], { active: true, age: 0.3, x: p.x, y: p.y })
  f.slow = 0.5
  const shot = sim['spawnProjectile'](p.x, p.y, 0.8, 1, 0, 3, 999, false, 'enemy', 'fire', 0.16, 5, 1)!
  const friendly = sim['spawnProjectile'](p.x, p.y, 0.8, 0, 1, 3, 1, true, 'pistol', 'physical', 0.05, 2, 1)!
  const old = sim.enemies.filter(e => e.active)
  const before = [sim.kills, sim.score, sim.xp, p.health]
  sim.step(still)
  assert.deepEqual([sim.kills, sim.score, sim.xp, p.health], before)
  assert.ok(old.every(e => !e.active))
  assert.equal(sim.enemies.filter(e => e.active).length, 1)
  assert.equal(sim.pickups.some(g => g.active), false)
  assert.equal(sim.chests.length, 0)
  assert.equal(sim.events.some(e => e.type === 'kill'), false)
  assert.equal(sim.trial, undefined)
  assert.equal(altar.state, 'waiting')
  assert.equal(sim.champions.length, 0)
  assert.equal(sim['hunter'], undefined)
  assert.equal(sim['scarab'], undefined)
  assert.equal(sim.goldFlight.active, false)
  assert.equal(shot.active, false)
  assert.equal(friendly.active, true)
  assert.equal(sim.rift, null)
  assert.ok(sim.blasts.every(b => !b.at))
  assert.equal(f.flying + f.spitters + f.lanes.length, 0)
  assert.equal(f.slow, 1)
  assert.ok(f.puddles.every(g => !g.active) && f.globs.every(g => !g.active))
  return sim.enemies.find(e => e.active)!
}

function press(sim: CombatSim, ticks: number) {
  const boss = sim.enemies.find(e => e.active)!
  sim.player.invulnerable = 100
  sim['spawnTimer'] = sim['nextChampion'] = sim['nextScarab'] = sim.flies['next'] = 0
  assert.ok(!sim['spawnEnemy']('shooter', 6))
  let signature = false
  for (let n = 0; n < ticks; n++) {
    sim.step(still)
    signature ||= !!boss.volley || sim.host.hazards.some(h => h.active) || !!sim.guardian?.fallen.length
    assert.ok(sim['activeEnemies'].length === 1 && sim['activeEnemies'][0] === boss)
    assert.equal(sim.duelOpponent, boss)
    assert.equal(sim.flies.lanes.length, 0)
  }
  assert.ok(signature)
}

test('the first stair clears threats before the rise and no reinforcement enters during the throws', () => {
  const sim = campaign(1, true)
  const boss = crowd(sim)
  assert.equal(sim.guardian?.foe, boss)
  assert.equal(sim.guardian?.mode, 'rise')
  press(sim, 740)
  assert.equal(sim.rift, null)
  boss.health = 1
  sim.step(still)
  for (let t = 0; t < 900 && sim.guardian?.finishing; t++)
    sim.step({ ...still, finish: sim.guardian.waiting })
  assert.equal(sim.guardian?.mode, 'dead')
  assert.equal(sim.chests.length, 1)
  assert.ok(sim['spawnEnemy']('grunt', 5))
})

for (const stage of [1, 2, 3, 4]) {
  test('campaign ' + stage + ' keeps the boss alone without suppressing its own attacks', () => {
    const sim = campaign(stage)
    const boss = crowd(sim)
    assert.equal(boss.kind, 'boss')
    assert.ok(sim.bossSpawned)
    if (stage === 4) {
      // Cross his first threshold to exercise the fourth knock and the recovery behind it.
      boss.health = boss.maxHealth * 0.68
      sim.host.brace(boss, boss.maxHealth * 1000)
    }
    press(sim, stage === 4 ? 1_500 : 540)
    if (stage === 4) assert.ok(sim.host.part >= 1)
  })
}

test('a full actor pool cannot prevent a necessary boss from entering', () => {
  const sim = campaign(2)
  for (const _ of sim.enemies) assert.ok(sim['spawnEnemy']('grunt', 4))
  sim.step(still)
  const live = sim.enemies.filter(e => e.active)
  assert.equal(live.length, 1)
  assert.equal(live[0].kind, 'boss')
  assert.equal(new Set(sim['enemyFree']).size, sim.enemies.length - 1)
  assert.ok(!sim['enemyFree'].includes(live[0].id))
})
