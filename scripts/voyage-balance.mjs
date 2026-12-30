// Fixed skill and loadout snapshots. The player reads the same visible
// signals as in play. Scenery, device speed and human reaction are unmodelled.
// PROFILES=veteran,peak PILOTS=expert,casual CROSSINGS=1,5 node scripts/voyage-balance.mjs 6
import { count, profiles, select } from './route-report.mjs'
import { pilotStep, rng } from './pilot.ts'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import { chapterLimit } from '../src/campaign.ts'
import { page, rescued } from '../src/voyage.ts'
import { sites } from '../src/voyageSites.ts'
import { bankedOnLoss, GOODS } from '../src/goods.ts'
import { runXp } from '../src/session.ts'

const runs = count(4)
const crossings = select('CROSSINGS', sites.map((_, i) => String(i + 1))).map(x => Number(x) - 1)
const names = select('PROFILES', Object.keys(profiles).filter(n => n !== 'first' && n !== 'ready'), ['veteran','peak'])
const pilots = select('PILOTS', ['expert','casual'], ['expert'])

function run(index, seed, name, pilot) {
  const prior = () => ({ ...page(), time: 200, signals: 3, kills: 120, level: 10, trips: 1, threat: 1 })
  const p = new Progression({
    hero: { level: profiles[name].profileLevel }, workshop: { sorties: 6 },
    memories: ['a4-won'], unlockedStage: 4, campaign: { log: { pages: Array.from({length: index}, prior) } },
  })
  const stage = index % 4 + 1
  if (!p.chooseVoyage(index < 4 ? 'soundings' : 'eclipse', 'liv') || chapterLimit(p.state.campaign) !== stage)
    throw Error('Wrong frontier at crossing ' + (index + 1))
  const profile = profiles[name]
  const s = new CombatSim({
    ...profile, seed, stage, campaign: p.state.campaign, route: true,
    expedition: true, ringbreaker: stage === 1, wardenFinales: true,
  })
  if (!s.sounding || s.afterIndex !== index || s.guardian) throw Error('Unexpected chapter')
  const go = pilotStep(s, seed, pilot, profile)
  let spawn, finish, board, arrival
  const sectors = []
  for (let i = 0; i < 60 * 1050 && s.status !== 'dead' && s.status !== 'victory'; i++) {
    go(i)
    if (s.phase - 1 > sectors.length) sectors.push(s.elapsed)
    if (s.gatesCleared) arrival ??= s.elapsed
    if (s.bossSpawned) spawn ??= s.elapsed
    if (s.finale) finish ??= s.elapsed
    if (s.onBoard) board ??= s.elapsed
  }
  const { status, score, elapsed, activity, phase, level, kills, threat } = s
  const win = status === 'victory'
  if (status !== 'dead' && !win) throw Error('Stalled ' + [name, pilot, seed, index, s.activeObjective?.id, s.elapsed])
  if (win && (!finish || !spawn || !arrival || (index === 7 && !board))) throw Error('Skipped a required step')
  const secured = {}, loot = {}
  for (const key of GOODS) {
    secured[key] = bankedOnLoss(key, s.securedLoot[key])
    loot[key] = s.securedLoot[key] - secured[key]
  }
  const before = p.state
  const receipt = {
    id: 'voyage-' + index + '-' + seed, stage, threat, outcome: win ? 'victory' : 'death',
    run: { time: Math.floor(elapsed), score, mode: 'map'+stage, depth: phase, level, kills },
    activity, secured, loot, spoils: s.spoils, passage: s.sounding.receipt,
    fieldGoal: s.objectives.some(o => o.complete), relay: s.objectives[2].complete, vein: s.objectives[1].complete,
    xp: runXp({stage, phase, level, kills, status, threat, route: true, elapsed: activity.seconds}),
  }
  if (!p.finishRun(receipt, rng(seed ^ 0x454747)) || p.finishRun(receipt)) throw Error('Receipt handling failed')
  if (rescued(new Progression(p.state).state.campaign) !== index + Number(win)) throw Error('Could not restore the log')
  return {
    seed, crossing: index + 1, profile: name, pilot, win, signals: s.sounding.signals, level, kills, phase,
    hp: Math.round(s.player.health), time: Math.round(elapsed), sectors, arrival, boss: spawn, finish, board,
    fight: spawn ? Math.round((finish ?? elapsed) - spawn) : undefined,
    cause: win ? '' : s.endReason === 'timeout' ? 'timeout' : s.fallenTo ?? 'death',
    parts: p.state.workshop.parts - before.workshop.parts,
    coins: p.state.coins - before.coins, xp: p.state.hero.xp - before.hero.xp,
  }
}

for (const pilot of pilots) for (const name of names) for (const index of crossings) {
  const rows = Array.from({length: runs}, (_, i) => run(index, 101 + i, name, pilot))
  const med = key => rows.filter(r => r[key] !== undefined).map(r => Math.round(r[key])).sort((a,b) => a-b)
  const middle = key => { const sorted = med(key); return sorted[sorted.length >> 1] ?? '-' }
  console.log([index + 1, sites[index].location.split(' · ')[0], name, pilot,
    'wins', rows.filter(r => r.win).length + '/' + runs, 'reached', rows.filter(r => r.boss).length,
    'seconds', middle('time'), 'fight', middle('fight'), 'level', middle('level'), 'XP', middle('xp'), 'coins', middle('coins'),
    'causes', rows.map(r => r.cause).filter(Boolean).join(',') || '–'].join(' '))
  if (process.env.REPORT === '1') for (const row of rows) console.log(JSON.stringify(row))
}
