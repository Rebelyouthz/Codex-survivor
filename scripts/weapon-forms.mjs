// Design comparison only. One ordinary rank-8 cast without secondary effects.
import assert from 'node:assert/strict'
import { powerWeight } from '../src/refinement.ts'
import { WEAPON_SPECS } from '../src/combat.ts'
const samples = 10000,
  seed = 190483
let state = seed
const uniform = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
const weight = powerWeight(8),
  radius = 2.45 + 0.32 * weight,
  damage = 53 + 10 * weight
const toRad = (a) => (a * Math.PI) / 180
const round = (n) => +n.toFixed(4)
const centres = [0, 120, 240].map((a) => [0.56 * radius * Math.cos(toRad(a)), 0.56 * radius * Math.sin(toRad(a))])
function meteor(x, y, split) {
  let total = 0
  for (const [a, b] of split ? centres : [[0, 0]]) {
    const d = Math.hypot(x - a, y - b)
    if (d <= radius * (split ? 0.69 : 1) + 0.45) total += damage * (split ? 0.62 : 1) * Math.max(0.55, 1 - 0.12 * d)
  }
  return Math.min(total, damage * 1.05)
}
const m = [0, 0],
  hits = [0, 0],
  sc = [0, 0],
  scDamage = 27 + 7.5 * weight
for (let t = 0; t < samples; t++) {
  for (let j = 0; j < 41; j++) {
    const d = j ? Math.sqrt(uniform()) * 9 : 0,
      a = uniform() * 2 * Math.PI
    for (const k of [0, 1]) {
      const v = meteor(d * Math.cos(a), d * Math.sin(a), k)
      m[k] += v
      hits[k] += Number(v > 0)
    }
  }
  for (let j = 0; j < 12; j++) {
    const a = j ? Math.abs(2 * uniform() - 1) * Math.PI : 0
    if (a <= 4.1 / 2) sc[0] += scDamage
    if (a <= toRad(75) || a >= toRad(105)) sc[1] += 0.9 * scDamage
  }
}
const pair = ([a, b]) => ({ normal: round(a / samples), changed: round(b / samples), relative: round(b / a - 1) })
const data = {
  samples,
  seed,
  meteor: { damage: pair(m), targets: pair(hits), centre: [meteor(0, 0, false), round(meteor(0, 0, true))] },
  scythe: { damage: pair(sc), front: [scDamage, round(0.9 * scDamage)], rear: [0, round(0.9 * scDamage)] },
}
for (const k of ['meteor', 'scythe']) assert(Math.abs(data[k].damage.relative) < 0.25)
// Compare one point at a time. Proposed accumulator carries fractions between cycles.
data.manual = Object.entries(WEAPON_SPECS).map(([id, s]) => {
  const frames = s.cadence * 60,
    reload = Math.ceil(s.reload * 60 - 1e-8)
  const base = Math.ceil(frames - 1e-8),
    count = s.magazine || 1
  const per = (spd, load) => (60 * count) / ((base * count) / spd + Math.ceil(s.reload * 60 * load - 1e-8))
  return {
    id,
    base,
    mag: s.magazine,
    reload,
    raw: s.damage,
    rate: round(per(1, 1)),
    fast: round(per(1.08, 1)),
    quick: round(per(1, 0.88)),
  }
})
assert.equal(data.manual.length, 19)
console.log(JSON.stringify(data, null, 2))
