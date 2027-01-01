// PROFILES=veteran,peak PILOTS=expert,casual REPORT=1 node scripts/aerie-balance.mjs 4
// Each seed starts after Liv's campaign. A death ends that attempt. Later
// chapters are reached only through real victories, including both inputs.
// Hold the loadout constant. No user save, scenery, device timing or shopping.
import assert from 'node:assert/strict'
import { count, profiles, select } from './route-report.mjs'
import { pilotStep, rng } from './pilot.ts'
import { eyries, nestLevel, readyToFly } from '../src/aerie.ts'
import { chapterLimit } from '../src/campaign.ts'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import { crossingAt } from '../src/voyageSites.ts'

const runs = count(4)
const names = select('PROFILES', ['hearth', 'veteran', 'peak', 'bastion', 'rewired'], ['veteran', 'peak'])
const pilots = select('PILOTS', ['expert', 'casual'])

function play(seed, name, pilot) {
  const profile = profiles[name], rows = []
  const save = new Progression({ hero: { level: profile.profileLevel }, memories: ['a4-won'], unlockedStage: 4 })
  assert.ok(save.chooseVoyage('aerie', 'liv'))
  for (const [i, index] of eyries.entries()) {
    const { campaign } = save.state, stage = i + 1
    assert.equal(nestLevel(campaign), i)
    assert.equal(chapterLimit(campaign), stage)
    const s = new CombatSim({ ...profile, seed, stage, campaign, route: true, expedition: true,
      ringbreaker: stage === 1, wardenFinales: true })
    assert.equal(s.afterIndex, index)
    assert.ok(s.sounding && !s.guardian && !s.dragon)
    const go = pilotStep(s, seed, pilot, profile)
    const goals = []
    let boss, finish
    for (let frame = 0; frame < 60 * 1050 && s.status !== 'victory' && s.status !== 'dead'; frame++) {
      const o = s.activeObjective
      if (o && o.id !== goals.at(-1)) goals.push(o.id)
      go(frame)
      if (s.bossSpawned) boss ??= s.elapsed
      if (s.finale) finish ??= s.elapsed
    }
    const { status, phase, level, kills, activity, score, threat } = s
    const win = status === 'victory', time = Math.floor(s.elapsed)
    if (!win && status !== 'dead') throw Error('Stalled ' + [seed, name, pilot, index, s.activeObjective?.id])
    if (boss !== undefined) {
      assert.deepEqual(goals, ['rune', 'door1', 'ore', 'door2', 'relay'])
      assert.ok(s.gatesCleared && s.sounding.signals === 3)
    }
    if (win) assert.ok(finish > boss)
    rows.push({ seed, name, pilot, stage, win, goals, level, time, kills, hp: Math.round(s.player.health),
      signals: s.sounding.signals, boss, fight: boss === undefined ? undefined : Math.round((finish ?? s.elapsed) - boss),
      cause: win ? undefined : s.fallenTo || s.endReason })
    assert.ok(save.finishRun({
      id: 'aerie-' + stage + '-' + seed, stage, threat, activity, outcome: win ? 'victory' : 'death',
      passage: s.sounding.receipt, run: { time, score, mode: 'map' + stage, depth: phase, level, kills },
      fieldGoal: s.objectives.some(o => o.complete), vein: s.objectives[1].complete, relay: s.objectives[2].complete,
    }, rng(seed ^ 0x454747)))
    assert.equal(nestLevel(save.state.campaign), i + Number(win))
    if (!win) break
    assert.ok(save.tendNest(i))
    assert.equal(readyToFly(save.state.campaign), stage === eyries.length)
  }
  return rows
}

for (const name of names) for (const pilot of pilots) {
  const attempts = Array.from({ length: runs }, (_, i) => play(101 + i, name, pilot))
  for (const [i, index] of eyries.entries()) {
    const rows = attempts.map(r => r[i]).filter(Boolean)
    const median = key => {
      const values = rows.map(r => r[key]).filter(Number.isFinite).sort((a,b) => a - b)
      const n = values.length
      return n ? (values[(n - 1) >> 1] + values[n >> 1]) / 2 : '–'
    }
    console.log(crossingAt(index).location, name, pilot, 'wins', rows.filter(r => r.win).length + '/' + rows.length,
      'boss', rows.filter(r => r.boss !== undefined).length, 'seconds', median('time'), 'fight', median('fight'),
      'level', median('level'), 'HP', median('hp'), 'causes', rows.map(r => r.cause).filter(Boolean).join(',') || '–')
    if (process.env.REPORT === '1') for (const row of rows) console.log(JSON.stringify(row))
  }
}
