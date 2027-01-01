// Fixed campaign snapshots, one terminal receipt per seed. Examples:
// MAP=1 PROFILES=first,ready,veteran node scripts/pacing.mjs 2
// REPORT=1 MAP=1 PILOTS=casual PROFILES=ready node scripts/pacing.mjs 12
// MAP=1 PILOTS=expert,duelist PROFILES=ready node scripts/pacing.mjs 12
// First = unprepared, can return at the relay. Ready = Keen + level-two pistol.
// Ring = Ringbreaker at the first stair. Boss = Warden at the end of the map.
import { count, play, profiles, select } from './route-report.mjs'

const runs = count(10)
const pilots = select('PILOTS', ['expert', 'casual', 'duelist', 'sidestep'], ['expert', 'casual'])
const names = select('PROFILES', Object.keys(profiles))
const stages = select('MAP', ['1', '2', '3', '4'], ['1', '2', '3']).map(Number)
const report = process.env.REPORT === '1'

const mmss = (t) =>
  t == null ? '-' : Math.floor(Math.round(t) / 60) + ':' + String(Math.round(t) % 60).padStart(2, '0')
const median = (xs) => {
  const values = xs.filter((x) => x != null).sort((a, b) => a - b)
  const half = Math.floor(values.length / 2)
  if (!values.length) return null
  return values.length % 2 ? values[half] : (values[half - 1] + values[half]) / 2
}

const rows = []
for (const pilot of pilots)
  for (const name of names)
    for (const stage of stages) {
      if (stage !== 1 && (name === 'first' || name === 'ready')) continue
      const r = Array.from({ length: runs }, (_, i) => play(101 + i, stage, name, pilot))
      if (report) for (const run of r) console.log(JSON.stringify(run))
      const stat = (fn) => median(r.map(fn))
      const share = (fn) => Math.round((100 * r.filter(fn).length) / runs) + '%'
      const at = (n) => mmss(stat((x) => x.levels[n - 2]))
      const deaths = new Map()
      for (const { cause } of r) if (cause) deaths.set(cause, (deaths.get(cause) ?? 0) + 1)
      rows.push({
        pilot, profile: name, map: stage, runs,
        '90s': share((x) => x.at90),
        relay: name === 'first' ? share((x) => x.outcome === 'relay') : '-',
        ring: stage === 1 && !r[0].blocked ? share((x) => x.ring !== null) : '-',
        'ring killed': stage === 1 && !r[0].blocked ? share((x) => x.ringDown !== null) : '-',
        'boss reached': r[0].blocked ? '-' : share((x) => x.boss !== null),
        win: r[0].blocked ? '-' : share((x) => x.outcome === 'victory'),
        length: mmss(stat((x) => x.time)),
        'sector 2': mmss(stat((x) => x.sectors[0])),
        'sector 3': mmss(stat((x) => x.sectors[1])),
        boss: mmss(stat((x) => x.boss)),
        'boss fight': mmss(stat((x) => x.bossDown)),
        level: stat((x) => x.level),
        lv2: at(2), lv5: at(5), lv10: at(10), lv15: at(15),
        kills: stat((x) => x.kills),
        'profile xp': stat((x) => x.profileXp),
        parts: stat((x) => x.parts),
        coins: stat((x) => x.coins),
        scrap: stat((x) => x.secured.scrap),
        essence: stat((x) => x.secured.essence),
        deaths: [...deaths].map(([cause, n]) => cause + ' ' + n).join(', '),
      })
    }
if (!rows.length) throw Error('The first and ready profiles only enter map 1')
if (!report) console.table(rows)
