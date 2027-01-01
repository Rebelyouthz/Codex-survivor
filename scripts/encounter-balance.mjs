// A fixed 192-run comparison. Copy this script to an older checkout to repeat
// the same scenario matrix against its simulation, pilot and saved profiles.
// node scripts/encounter-balance.mjs > encounters.jsonl
import { profiles } from './route-report.mjs'
import { CombatSim } from '../src/combat.ts'
import { pilotStep } from './pilot.ts'
import { campaignFrom } from '../src/campaign.ts'

const liv = ['l1', 'l2', 'l3', 'l4']
const crossings = ['a1', 'a2', 'a3', 's1', 'e3', 'p4', 'r4']
const both = ['expert', 'casual']
const matrix = [
  ['first', ['l1'], [0], 6, both],
  ['ready', ['l1'], [0], 6, both],
  ['hearth', ['l1'], [0], 4, ['duelist']],
  ['veteran', liv, [0], 4, ['duelist', 'casual']],
  ['peak', liv, [0, 12], 3, both],
  ['peak', crossings, [0, 12], 3, ['expert']],
  ['veteran', crossings, [0], 3, both],
]

function passage(route, threat) {
  const stage = Number(route[1])
  const book = route[0]
  if (book === 'l') return { stage }
  const voyage = {a:'aerie', s:'soundings', e:'eclipse', p:'soundings', r:'eclipse'}[book]
  const station = book === 'p' ? 16 : book === 'r' ? 17 : undefined
  const page = () => ({ trips:1, signals:3, time:350, kills:600, level:19, threat })
  // Threat runs revisit an already cleared route. Normal runs discover the
  // next chapter in order. A station needs the preceding four pages.
  const complete = stage - (station || threat ? 0 : 1)
  const pages = Array.from({ length: book === 'a' ? 0 : (voyage === 'eclipse' ? 4 : 0) + complete }, page)
  const aerie = Array.from({ length: book === 'a' ? complete : 0 }, page)
  const stations = station && threat ? { [station]: page() } : undefined
  const campaign = campaignFrom({ voyage, hard:true, log:{ pages, aerie, stations } }, 4)
  return { stage, campaign, station }
}

function run(seed, profile, pilot, route, threat) {
  const location = passage(route, threat)
  const s = new CombatSim({ ...profiles[profile], ...location, seed, threat, route:true,
    expedition:true, ringbreaker:location.stage === 1, wardenFinales:true })
  if (location.campaign && s.afterIndex === undefined) throw Error('Invalid passage ' + route)
  const step = pilotStep(s, seed, pilot, profiles[profile])
  const r = { seed, profile, pilot, route, threat, boss:null, at90:null, max:0,
    field:0, active:0, alert:0, alerts:0, fieldhits:0, bosshits:0, fieldloss:0,
    bossloss:0, contacts:0, idle:0, pauses:0, death:null }
  for (let frame=0; frame<60*1050 && s.status!=='victory' && s.status!=='dead' && !s.atReturnRelay; frame++) {
    const hp = s.player.health
    step(frame)
    if (s.bossSpawned && r.boss === null) {
      r.boss = Math.round(s.elapsed)
      r.into = Math.round(s.player.health)
      r.maxHp = Math.round(s.player.maxHealth)
      r.intoLvl = s.level
    }
    if (s.elapsed >= 90 && r.at90 === null) r.at90 = Math.round(s.player.health)
    if (s.player.health < hp) {
      r[s.bossSpawned ? 'bosshits' : 'fieldhits']++
      r[s.bossSpawned ? 'bossloss' : 'fieldloss'] += hp - s.player.health
    }
    if (s.bossSpawned || s.status !== 'active' || frame % 5) continue
    let bodies=0, alerts=0, close=false
    for (const e of s.activeEnemies) {
      if (!e.active) continue
      bodies++
      if (e.telegraph > 0) alerts++
      if ((e.x-s.player.x)**2 + (e.y-s.player.y)**2 < 9) close = true
    }
    r.field++
    r.active += bodies
    r.alert += alerts
    r.alerts = Math.max(alerts, r.alerts)
    r.max = Math.max(bodies, r.max)
    r.contacts += Number(close)
    r.idle += Number(!bodies)
    r.pauses += Number(bodies < 3)
  }
  for (const key of ['active','alert','contacts','idle','pauses'])
    r[key] = r.field ? +(r[key]/r.field).toFixed(3) : null
  return { ...r, status:s.atReturnRelay ? 'relay' : s.status, sector:s.phase,
    fieldloss:Math.round(r.fieldloss), bossloss:Math.round(r.bossloss),
    death:s.fallenTo ?? s.endReason, kills:s.kills, level:s.level, hp:Math.round(s.player.health),
    elapsed:Math.round(s.elapsed), fight:r.boss === null ? undefined : Math.round(s.elapsed)-r.boss }
}

for (const [profile, routes, heats, count, pilots] of matrix)
  for (const route of routes)
    for (const threat of heats)
      for (const pilot of pilots)
        for (let seed=101; seed<101+count; seed++)
          console.log(JSON.stringify(run(seed, profile, pilot, route, threat)))
