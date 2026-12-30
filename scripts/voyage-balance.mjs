// Fixed skill and loadout snapshots. The player reads the same visible
// signals as in play. Scenery, device speed and human reaction are unmodelled.
// PROFILES=veteran,peak PILOTS=expert,casual CROSSINGS=1,5 node scripts/voyage-balance.mjs 6
// STATIONS=1 PROFILES=veteran PILOTS=expert,casual REPORT=1 node scripts/voyage-balance.mjs 6
import assert from 'node:assert/strict'
import { count, profiles, select } from './route-report.mjs'
import { pilotStep, rng } from './pilot.ts'
import { CombatSim } from '../src/combat.ts'
import { Progression } from '../src/progression.ts'
import { artifactGate } from '../src/coffer.ts'
import { chapterLimit } from '../src/campaign.ts'
import { page, rescued, pageRecord, stationAccess, voyagePrefix } from '../src/voyage.ts'
import { doorsAt, isStation, PHAROS, stations, tokenPrize } from '../src/farStations.ts'
import { crossingAt, sites } from '../src/voyageSites.ts'
import { bankedOnLoss, GOODS } from '../src/goods.ts'
import { runXp } from '../src/session.ts'

const runs = count(4)
const crossings = process.env.STATIONS === '1' ? stations : select('CROSSINGS', sites.map((_, i) => String(i + 1))).map(x => Number(x) - 1)
const names = select('PROFILES', Object.keys(profiles).filter(n => n !== 'first' && n !== 'ready'), ['veteran','peak'])
const pilots = select('PILOTS', ['expert','casual'], ['expert'])

// Account for duplicates and the free pistol on a first return. An item
// counts only if it survived both settlement and save normalization.
function missingFinds(before, after, spoils) {
  const bank = after.inventory.items.slice(before.inventory.items.length)
  return spoils.finds.filter(({kind, rarity}) => {
    const at = bank.findIndex(item => item.kind === kind && item.rarity === rarity)
    if (at < 0) return true
    bank.splice(at, 1)
    return false
  })
}

function run(index, seed, name, pilot) {
  const station = isStation(index) ? index : undefined
  const rescuedAtStart = station ? doorsAt(station) : index
  const prior = () => ({ ...page(), time: 200, signals: 3, kills: 120, level: 10, trips: 1, threat: 1 })
  const p = new Progression({
    hero: { level: profiles[name].profileLevel }, workshop: { sorties: 6 },
    memories: ['a4-won'], unlockedStage: 4, campaign: { log: { pages: Array.from({length: rescuedAtStart}, prior) } },
  })
  const stage = station ? 4 : index % 4 + 1
  const book = station ? (station === PHAROS ? 'soundings' : 'eclipse') : (index < 4 ? 'soundings' : 'eclipse')
  if (!p.chooseVoyage(book, 'liv') || chapterLimit(p.state.campaign) !== stage ||
      (station && !stationAccess(p.state.campaign, station)))
    throw Error('Wrong frontier at crossing ' + (index + 1))
  const profile = profiles[name]
  const s = new CombatSim({
    ...profile, seed, stage, station, campaign: p.state.campaign, route: true,
    expedition: true, ringbreaker: stage === 1, wardenFinales: true,
  })
  if (!s.sounding || s.afterIndex !== index || s.guardian) throw Error('Unexpected chapter')
  if (station) assert.equal(s.eclipse, book === 'eclipse')
  const go = pilotStep(s, seed, pilot, profile)
  let spawn, finish, board, arrival
  const sectors = [], signalAt = [], marks = []
  const final = s.objectives[2], steps = station === PHAROS ? 4 : 5
  let bossHp, bossLevel, heldTicks = 0, lastProgress = 0
  for (let i = 0; i < 60 * 1050 && s.status !== 'dead' && s.status !== 'victory'; i++) {
    go(i)
    if (s.phase - 1 > sectors.length) sectors.push(s.elapsed)
    if (s.gatesCleared) arrival ??= s.elapsed
    if (station) {
      if (s.sounding.signals > signalAt.length) signalAt.push(Math.round(s.elapsed))
      // Only count credited ticks after raising the mirror / waking the
      // receivers. Moving or waiting in the dark cannot advance these.
      if (final.progress > lastProgress) {
        if (lastProgress >= final.target / steps) {
          if (station === PHAROS) assert.ok(s.sounding.lightAt(s.tick))
          heldTicks++
        }
        lastProgress = final.progress
        if (Math.floor(steps * lastProgress / final.target) > marks.length) marks.push(Math.round(s.elapsed))
      }
      if (s.bossSpawned && !spawn) {
        bossHp = Math.round(s.player.health)
        bossLevel = s.level
      }
    }
    if (s.bossSpawned) spawn ??= s.elapsed
    if (s.finale) finish ??= s.elapsed
    if (s.onBoard) board ??= s.elapsed
  }
  const { status, score, elapsed, activity, phase, level, kills, threat } = s
  const win = status === 'victory'
  if (status !== 'dead' && !win) throw Error('Stalled ' + [name, pilot, seed, index, s.activeObjective?.id, s.elapsed])
  if (win && (!finish || !spawn || !arrival || (index === 7 && !board))) throw Error('Skipped a required step')
  // Settle outstanding parcels exactly as the end-of-run view does.
  if (station) s.collectParcels()
  const secured = {}, loot = {}
  for (const key of GOODS) {
    secured[key] = bankedOnLoss(key, s.securedLoot[key])
    loot[key] = s.securedLoot[key] - secured[key]
  }
  const before = p.state
  const receipt = {
    id: 'voyage-' + index + '-' + seed, stage, threat, outcome: win ? 'victory' : 'death',
    run: { time: Math.floor(elapsed), score, mode: 'map'+stage, depth: station ? s.depth : phase, level, kills },
    activity, secured, loot, spoils: s.spoils, passage: s.sounding.receipt,
    ...(station && {
      souvenir: s.souvenir, defeatMove: win ? undefined : s.defeatMove,
      powerPicks: Object.keys(s.powerLevels).filter(k => s.powerLevels[k] > 0),
      perfectReloads: s.perfectReloads, timberHits: s.timberHits, wings: s.wingKills,
      perfectDodges: s.perfectDodges, bestChain: s.bestChain, tally: s.tally, hunt: s.hunt,
      practice: s.study?.practice, seals: s.study?.seals, unsealed: s.unsealed,
    }),
    fieldGoal: s.objectives.some(o => o.complete), relay: s.objectives[2].complete, vein: s.objectives[1].complete,
    xp: runXp({stage, phase, level, kills, status, threat, route: true, elapsed: activity.seconds}),
  }
  if (!p.finishRun(receipt, rng(seed ^ 0x454747)) || p.finishRun(receipt)) throw Error('Receipt handling failed')
  const save = new Progression(p.state)
  const after = save.state
  if (rescued(after.campaign) !== rescuedAtStart + Number(win && !station)) throw Error('Could not restore the log')
  const extra = {}
  if (station) {
    // The optional chart has a separate receipt. It cannot change a rescue,
    // become a regular chapter record or grant a second settlement on reload.
    assert.equal(save.finishRun(receipt), false)
    assert.deepEqual(after.campaign.log.pages, before.campaign.log.pages)
    assert.deepEqual(after.records.map4, before.records.map4)
    const row = pageRecord(after.campaign, stage, station)
    assert.equal(row?.trips, 1)
    assert.equal(row.signals, s.sounding.signals)
    assert.equal(row.time, win ? receipt.run.time : 0)
    assert.equal(row.threat, Number(win))
    assert.equal(after.memories.includes(voyagePrefix(index) + 'won'), win)
    assert.equal(board, undefined)
    if (spawn) {
      assert.equal(marks.length, steps)
      assert.equal(heldTicks, final.target - final.target / steps)
    }
    const stock = Object.fromEntries(GOODS.map(k => [k, after.resources[k] - before.resources[k]]))
    for (const k of GOODS) assert.equal(stock[k], secured[k] + (win ? loot[k] : 0), k)
    const tokens = after.coffer.tokens - before.coffer.tokens
    const promotion = before.hero.level < artifactGate && after.hero.level >= artifactGate
    const chests = after.coffer.chests.map((n, i) => n - before.coffer.chests[i])
    assert.equal(tokens, (s.spoils.tokens || 0) + (win ? 1 + tokenPrize(station) : 0) + Number(promotion))
    assert.equal(chests.at(-1), Number(win))
    assert.equal(chests.reduce((a,b) => a+b, 0), Number(win) + Number(promotion))
    const missing = missingFinds(before, after, s.spoils)
    const missingEggs = s.spoils.eggs.length - (after.pets.length - before.pets.length)
    Object.assign(extra, {
      station, signalAt, marks, heldTicks, bossHp, bossLevel, threat: row.threat,
      stock, lost: win ? {} : loot, tokens, couplings: after.workshop.couplings - before.workshop.couplings,
      chests, missing, missingEggs,
      spoils: s.spoils, wire: after.clinic.wire - before.clinic.wire, cores: after.clinic.cores - before.clinic.cores,
    })
  }
  return {
    ...extra, seed, crossing: station ? 5 : index + 1, profile: name, pilot, win, signals: s.sounding.signals, level, kills, phase,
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
  console.log([isStation(index) ? 5 : index + 1, crossingAt(index).location.split(' · ')[0], name, pilot,
    'wins', rows.filter(r => r.win).length + '/' + runs, 'reached', rows.filter(r => r.boss).length,
    ...(isStation(index) ? [
      'all signals', rows.filter(r => r.signals === 3).length,
      'missing items/eggs', rows.reduce((a,r) => a + r.missing.length, 0) + '/' + rows.reduce((a,r) => a + r.missingEggs, 0),
    ] : []),
    'seconds', middle('time'), 'fight', middle('fight'), 'level', middle('level'), 'XP', middle('xp'), 'coins', middle('coins'),
    'causes', rows.map(r => r.cause).filter(Boolean).join(',') || '–'].join(' '))
  if (process.env.REPORT === '1') for (const row of rows) console.log(JSON.stringify(row))
}
