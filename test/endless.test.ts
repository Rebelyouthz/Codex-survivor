import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, DEPTH_SECONDS, OVERDRIVE, endlessThreat } from '../src/combat.ts'
import { improvedRecords, normalizeSave, Progression, type RunSummary } from '../src/progression.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }

function skipTo(sim: CombatSim, seconds: number) {
  while (sim.elapsed < seconds && sim.status !== 'dead') {
    if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[0].id)
    sim.step(idle)
  }
}

test('an Endless dive descends a depth every five minutes, with a lull and a Warden', () => {
  const sim = new CombatSim({ endless: true, expedition: true, maxHealth: 1e9, seed: 5 })
  assert.equal(sim.depth, 1)
  assert.equal(sim.depthBonus, 1)
  skipTo(sim, DEPTH_SECONDS - 1 / 60)
  const before = sim.enemies.filter((e) => e.active).length
  let depthEvent = false
  for (let i = 0; i < 3 && !depthEvent; i++) {
    sim.step(idle)
    depthEvent = sim.events.some((e) => e.type === 'depth' && e.power === 2)
  }
  assert.ok(depthEvent)
  assert.equal(sim.depth, 2)
  assert.equal(sim.depthBonus, 1.25)
  // No new foes during the lull, and no Warden until it ends.
  for (let i = 0; i < 6 * 60; i++) sim.step(idle)
  assert.ok(sim.enemies.filter((e) => e.active).length <= before)
  assert.ok(!sim.enemies.some((e) => e.active && e.kind === 'boss'))
  for (let i = 0; i < 2 * 60; i++) sim.step(idle)
  assert.ok(sim.enemies.some((e) => e.active && e.kind === 'boss'))
})

test('a depth Warden pays out but never ends the dive', () => {
  const sim = new CombatSim({ endless: true, expedition: true, maxHealth: 1e9, seed: 8, damageMultiplier: 1e6 })
  skipTo(sim, DEPTH_SECONDS + 9)
  const warden = sim.enemies.find((e) => e.active && e.kind === 'boss')!
  assert.ok(warden)
  assert.equal(warden.guise, 'reptile')
  const essence = sim.securedLoot.essence
  Object.assign(sim.player, { x: warden.x - 0.9, y: warden.y })
  for (let i = 0; i < 240 && warden.active; i++) {
    if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[0].id)
    sim.step({ ...idle, attack: true, aimX: warden.x - sim.player.x, aimY: warden.y - sim.player.y })
  }
  assert.equal(warden.active, false)
  assert.notEqual(sim.status, 'victory')
  assert.ok(sim.securedLoot.essence > essence)
})

test('threat keeps rising and accelerates, so every dive ends', () => {
  for (const steady of [420, 1500]) {
    const at = (minutes: number) => endlessThreat(minutes * 60, steady)
    assert.equal(at(0), 1)
    // Each ten minutes adds more threat than the ten before.
    for (let m = 10; m <= 50; m += 10) assert.ok(at(m + 10) - at(m) > at(m) - at(m - 10))
  }
  // Forty minutes in: foes have about nine times the health and deal five times the damage.
  assert.ok(endlessThreat(40 * 60, 420) > 9 && endlessThreat(40 * 60, 1500) > 5)
})

test('Overdrive is offered deep in a dive and stacks without limit', () => {
  const sim = new CombatSim({ endless: true, expedition: true, maxHealth: 1e9, seed: 4 })
  let offered = 0
  for (let i = 0; i < 40 && sim.status !== 'dead'; i++) {
    sim.xp = sim.xpRequired
    sim.step(idle)
    for (let t = 0; t < 400 && sim.status === 'surge'; t++) sim.step(idle)
    if (sim.status !== 'cards') continue
    const overdrive = sim.cardChoices.find((c) => c.id === OVERDRIVE.id)
    if (overdrive) {
      offered++
      const health = sim.player.maxHealth
      assert.ok(sim.chooseCard(OVERDRIVE.id))
      assert.equal(sim.player.maxHealth, health + 10)
    } else sim.chooseCard(sim.cardChoices[0].id)
  }
  assert.ok(sim.level >= 30)
  assert.ok(offered >= 6)
  assert.equal(sim.overdrive, offered)
})

test('the record book keeps the best of every mode, fastest victory on maps', () => {
  const base = { time: 0, score: 0, kills: 0, level: 0, depth: 0 }
  const dive: RunSummary = { mode: 'endless', time: 1500, score: 9000, kills: 800, level: 30, depth: 6 }
  assert.deepEqual(improvedRecords(base, dive, false), ['time', 'score', 'kills', 'level', 'depth'])
  assert.deepEqual(improvedRecords({ ...dive }, { ...dive, time: 1400, score: 9500 }, false), ['score'])
  const map: RunSummary = { mode: 'map1', time: 430, score: 5000, kills: 700, level: 13, depth: 0 }
  assert.deepEqual(improvedRecords({ ...base, time: 450 }, map, true), ['time', 'score', 'kills', 'level'])
  assert.deepEqual(improvedRecords({ ...base, time: 450 }, map, false), ['score', 'kills', 'level'])

  const progression = new Progression({ stats: { victories: 1 } })
  progression.finishRun({ id: 'a', outcome: 'death', xp: 10, run: dive })
  progression.finishRun({ id: 'b', outcome: 'death', xp: 10, run: { ...dive, time: 900, score: 12000, depth: 4 } })
  assert.deepEqual(progression.state.records.endless, { time: 1500, score: 12000, kills: 800, level: 30, depth: 6 })
  progression.finishRun({ id: 'c', outcome: 'victory', xp: 10, stage: 1, run: map })
  progression.finishRun({ id: 'd', outcome: 'victory', xp: 10, stage: 1, run: { ...map, time: 470 } })
  assert.equal(progression.state.records.map1.time, 430)
  // Saves survive a round trip and reject junk.
  const saved = normalizeSave(JSON.parse(JSON.stringify(progression.state)))
  assert.deepEqual(saved.records, progression.state.records)
  assert.deepEqual(normalizeSave({ records: { endless: { time: -4, score: 'x' } } }).records.endless, base)
})
