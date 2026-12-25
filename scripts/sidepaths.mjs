// Design worksheet. Run with Node 24, no browser, profile writes or game entry points.
import assert from 'node:assert/strict'
import { CombatSim, WEAPON_SPECS } from '../src/combat.ts'
import { powerWeight } from '../src/refinement.ts'
import { threatHealth, threatDamage, threatPay } from '../src/threat.ts'
const samples = 10000,
  seed = 190483
let state = seed
const uniform = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
const sum = (a) => a.reduce((x, y) => x + y, 0)
const round = (n) => Math.round(n * 10000) / 10000
const input = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: true }
// Measure the first actual cycle in isolation without timed reload, buffs, movement or target damage.
function cycle(guns) {
  const sim = new CombatSim({
    seed,
    profileLevel: 8,
    primary: guns[0],
    secondary: guns.at(-1),
    loadout: guns,
    skills: ['carousel'],
  })
  const shots = [],
    starts = []
  for (let t = 0; t < 900; t++) {
    sim.step(input)
    if (sim.events.some((e) => e.type === 'loaded')) {
      assert(sim.events.some((e) => e.type === 'attack'))
      const damage = sum(shots.map((id) => WEAPON_SPECS[id].damage))
      assert.equal(shots.length, sum(guns.map((id) => WEAPON_SPECS[id].magazine)))
      return { guns, starts, damage, ticks: t, nominal: round((60 * damage) / t) }
    }
    if (sim.events.some((e) => e.type === 'attack')) {
      if (shots.at(-1) !== sim.currentWeapon) starts.push(t)
      shots.push(sim.currentWeapon)
    }
  }
  throw Error('missing reload')
}
const guns = [['pistol'], ['smg'], ['rifle'], ['pistol', 'smg'], ['pistol', 'smg', 'rifle']].map(cycle)
const permutations = (a) =>
  a.length === 1 ? [a] : a.flatMap((k) => permutations(a.filter((x) => x !== k)).map((r) => [k, ...r]))
const orders = ['rifle', 'rocket'].flatMap((id) => permutations(['pistol', 'smg', id]).map(cycle))
const dual = guns
  .filter((r) => r.guns.includes('smg'))
  .map((r) => {
    // Prototype. One shared magazine, 12 paired volleys of 2 rounds, 9 ticks apart.
    const s = WEAPON_SPECS.smg
    const ticks = r.ticks - s.magazine * Math.ceil(s.cadence * 60) + (9 * s.magazine) / 2
    const damage = r.damage - 0.1 * s.damage * s.magazine
    return {
      guns: r.guns,
      damage,
      ticks,
      nominal: round((60 * damage) / ticks),
      lift: round((60 * damage) / ticks / r.nominal - 1),
    }
  })
// Compare paired fields with the same positions. Rank 8, no gear. Raw main hit only.
const w = powerWeight(8),
  r = 2.45 + 0.32 * w
const parts = [0, 0, 0],
  chains = [0, 0, 0, 0, 0]
const nearest = (pts, x, y, range, seen) => {
  let min = range * range,
    at = -1
  for (let i = 0; i < pts.length; i++) {
    if (seen.has(i)) continue
    const d = (pts[i][0] - x) ** 2 + (pts[i][1] - y) ** 2
    if (d < min) {
      min = d
      at = i
    }
  }
  return at
}
const disk = (R) => {
  const a = uniform() * Math.PI * 2,
    d = Math.sqrt(uniform()) * R
  return [d * Math.cos(a), d * Math.sin(a)]
}
for (let t = 0; t < samples; t++) {
  for (let i = 0; i < 41; i++) {
    const d = i === 0 ? 0 : Math.sqrt(uniform()) * 9
    for (const [j, R] of [r, r * 1.1, r * 1.1].entries()) {
      if (d > R + 0.45) continue
      parts[j] += (53 + 10 * w) * Math.max(0.55, 1 - 0.12 * d) * (j === 2 && d < 0.45 * R ? 1.16 : 1)
    }
  }
  const pts = Array.from({ length: 28 }, () => disk(10)),
    seen = new Set()
  let x = 0,
    y = 0,
    base = 0
  for (let j = 0; j < 10; j++) {
    const k = nearest(pts, x, y, j ? 3.8 + 0.25 * w : 13, seen)
    if (k < 0) break
    seen.add(k)
    ;[x, y] = pts[k]
    base += Math.max(0.55, 1 - 0.11 * j)
  }
  let add = 0
  for (let j = 0; j <= 4; j++) {
    chains[j] += (17 + 6 * w) * (base + add)
    const k = nearest(pts, 0, 0, 13, seen)
    if (k < 0) continue
    seen.add(k)
    add = Math.min(0.25 * base, add + 0.4)
  }
}
function results(a) {
  return a.map((total) => ({ mean: round(total / samples), lift: round(total / a[0] - 1) }))
}
// Proposed point cost for three rooms. Number of actual bodies is limited separately.
const kinds = ['grunt', 'wing', 'shooter', 'brute', 'ram', 'seer']
const packs = [
  [26, 8, 6, 2, 2, 0],
  [28, 10, 9, 4, 3, 2],
  [32, 12, 10, 6, 4, 4],
]
const routes = []
for (let stage = 1; stage <= 4; stage++) {
  const s = new CombatSim({ stage, profileLevel: 4, route: true, expedition: true, seed })
  const hp = kinds.map((id) => {
    s.spawnEnemy(id, 6)
    return s.enemies.find((e) => e.active && e.kind === id).health
  })
  const health = packs.map((pack) => sum(pack.map((count, i) => count * hp[i])))
  const effective = [65, 100, 135, 170][stage - 1] // Scenario assumptions including movement and area hits
  const seconds = [0.75, 1, 1.25].map((speed) => round(sum(health) / (speed * effective) + 30))
  routes.push({ stage, hp, health, effective, seconds })
}
const threat = Array.from({ length: 13 }, (_, level) => ({
  level,
  health: round(threatHealth(level)),
  damage: round(threatDamage(level)),
  pay: round(threatPay(level)),
}))
const economy = [0.6, 0.75, 0.85, 0.95].map((p) => ({
  p,
  clear: round(p ** 3),
  runs: round(1 / p ** 3),
  shards: round(p + p * p + p ** 3),
}))
assert.equal(w, 5)
assert.equal(WEAPON_SPECS.smg.magazine, 24)
assert.equal(guns.at(-1).ticks, 512)
assert(results(chains).at(-1).lift <= 0.25)
assert(results(parts).at(-1).lift <= 0.25)
console.log(
  JSON.stringify(
    {
      seed,
      samples,
      guns,
      orders,
      dual,
      meteor: results(parts),
      lightning: results(chains),
      kinds,
      packs,
      routes,
      threat,
      economy,
    },
    null,
    2,
  ),
)
