// Per-seed Stonehenge diagnostics, equivalent to MAP=1 in pacing.mjs.
// PROFILES=first,ready PILOTS=expert,casual node scripts/route-balance.mjs 2
import { count, play, profiles, select } from './route-report.mjs'

const runs = count(12)
const names = select('PROFILES', Object.keys(profiles), ['first', 'ready', 'hearth', 'veteran'])
const pilots = select('PILOTS', ['expert', 'casual', 'duelist', 'sidestep'], ['expert'])
const seconds = (t) => t === null ? '-' : Math.round(t)
for (const pilot of pilots)
  for (const name of names) {
    console.log(name, pilot, profiles[name].preparationBlocked ? '(relay only, needs hero + weapon upgrades)' : '')
    console.table(Array.from({ length: runs }, (_, i) => {
      const r = play(101 + i, 1, name, pilot)
      return {
        seed: r.seed, hp: Math.round(r.hp), time: seconds(r.time), sector: 1 + r.sectors.length,
        kills: r.kills, level: r.level, 'hp 90s': r.at90 ? Math.round(r.at90.hp) : '-',
        ring: seconds(r.ring), 'ring killed': seconds(r.ringDown), warden: seconds(r.boss),
        'entered HP': r.duel ? Math.round(r.duel.entered) : '-',
        'mace hits': r.duel ? r.duel.hits + '/' + r.duel.slams : '-',
        'counters': r.duel?.counters ?? '-', 'rescues': r.duel?.rescues ?? '-',
        outcome: r.outcome, cause: r.cause ?? '-', xp: r.profileXp, parts: r.parts,
        coins: r.coins, scrap: r.secured.scrap, essence: r.secured.essence,
      }
    }))
  }
