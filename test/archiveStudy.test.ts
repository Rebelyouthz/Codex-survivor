import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { Progression, type RunResult } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { gate } from '../src/paths.ts'
import { pilotStep } from '../scripts/pilot.ts'

function walk(run: CombatSim, target: { x: number; y: number }) {
  const x = target.x - run.player.x, y = target.y - run.player.y
  const d = Math.hypot(x, y)
  run.step({ moveX: x / d, moveY: y / d, aimX: x / d, aimY: y / d, attack: false })
}

test('marks from a Chalk Archive clear count on immediate withdrawal, without a second payout', () => {
  const game = new Progression()
  game.findBlade()
  const run = new CombatSim({ ...heroKit(game), route: true, ringbreaker: true, preparationBlocked: true, seed: 101 })
  for (let i = 0; i < 600 && !run.atArchive; ++i) walk(run, run.vaultSite)
  assert.ok(run.atArchive && game.archiveStep(1) && game.archiveStep(2))
  const before = run.activity, tick = run.tick
  assert.ok(!before.contact && !run.kills)
  const inside = run.enterArchive(true)!
  const fight = pilotStep(inside, 101, 'casual')
  for (let i = 0; i < 4800 && inside.status !== 'dead' && !inside.passage!.crossed; ++i) {
    if (inside.passage!.clear) walk(inside, gate)
    else fight(i)
  }
  assert.ok(inside.passage!.crossed && game.archiveStep(3))
  const paid = inside.study!.practice.katana!
  assert.ok(paid > 2 + 2 * run.elapsed)
  assert.ok(run.leaveArchive(inside))
  assert.ok(!run.leaveArchive(inside))
  assert.equal(run.tick, tick)
  assert.equal(run.kills, 0)
  assert.deepEqual(run.activity, { ...before, studySeconds: Math.floor((tick + inside.tick) / 60) })
  const receipt: RunResult = {
    id: 'early-vault', stage: 1, outcome: 'extract', xp: 12,
    activity: run.activity, practice: run.study!.practice, seals: run.study!.seals,
    run: { mode: 'map1', time: Math.floor(run.elapsed), kills: run.kills, score: run.score,
      depth: run.phase, level: run.level },
  }
  const control = new Progression(game.state)
  assert.ok(control.finishRun({ ...receipt, activity: before }))
  assert.ok(game.finishRun(receipt))
  assert.deepEqual(game.state, { ...control.state, disciplines: { weapons: { katana: { practice: paid, learned: [] } } } })
  const restored = new Progression(game.state)
  assert.ok(!restored.finishRun(receipt))
  assert.equal(restored.state.disciplines.weapons.katana?.practice, paid)
})

test('an abandoned quiet room earns no time. A death below transfers a real hit without advancing the map', () => {
  for (const fight of [false, true]) {
    const run = new CombatSim({ ...heroKit(new Progression()), route: true })
    Object.assign(run.player, run.vaultSite)
    const inside = run.enterArchive(true)!
    if (!fight) inside.passage!.wax.fill(false)
    else {
      const advance = pilotStep(inside, 101, 'expert')
      for (let i = 0; i < 1200 && !inside.study!.practice.katana; ++i) advance(i)
      assert.ok(inside.study!.practice.katana)
      inside.player.invulnerable = 0
      inside['hurt'](10000, false)
    }
    assert.ok(run.leaveArchive(inside))
    assert.equal(run.activity.contact, false)
    assert.equal(run.activity.seconds, 0)
    assert.equal('studySeconds' in run.activity, fight)
    assert.equal(run.status === 'dead', fight)
    assert.deepEqual(run.study!.practice, inside.study!.practice)
  }
})

test('only a solved vault extends the single practice limit and only Rúnar studies that time', () => {
  const pages = Array.from({ length: 8 }, () => ({ time: 400, signals: 3, trips: 1, kills: 665, level: 17 }))
  for (const [archive, time, kept] of [[1, 80, 0], [2, NaN, 0], [2, -1, 0], [2, 10, 22], [3, 80, 80]]) {
    for (const person of [1, 2]) {
      const p = new Progression({ paths: { archive }, unlockedStage: 4, memories: ['a4-won'],
        campaign: { log: { pages, carrying: person } } })
      assert.ok(p.finishRun({ id: 'cold', xp: 0, stage: 1, outcome: 'death', souvenir: person,
        practice: { pistol: 98 }, activity: { seconds: 1, contact: false, studySeconds: time },
        run: { mode: 'map1', level: 2, time: 1, score: 0, depth: 1, kills: 0 } }))
      assert.equal(p.state.disciplines.weapons.pistol?.practice ?? 0, kept)
      assert.equal(p.state.campaign.log!.lessons?.[person]?.marks ?? 0,
        person === 2 && kept ? Math.min(64, 1 + time * 2) : 0)
      assert.equal(p.state.workshop.sorties, 0)
      assert.equal(p.state.homestead.nights, 0)
    }
  }
})
