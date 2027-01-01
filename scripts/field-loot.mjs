// Fixed workload, not player telemetry. Compare this script against the same
// workload on the prior revision. Run with Node 24, e.g. node scripts/field-loot.mjs 512.
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { GOODS, bankedOnLoss } from '../src/goods.ts'

const seeds = Number(process.argv[2] ?? 512)
assert.ok(Number.isInteger(seeds) && seeds > 0)
const sum = list => list.reduce((a, b) => a + b, 0)
const load = sim => sum(GOODS.map(good => sim.securedLoot[good]))
const kept = sim => sum(GOODS.map(good => bankedOnLoss(good, sim.securedLoot[good])))

// Approach each fallen foe and open the field cache at arm's length. Run the
// actual pickup physics until every single drop is collected.
function collect(sim) {
  for (let t = 0; sim.activePickups.length && t < 180; ++t) {
    sim.tick++
    sim.updatePickups()
  }
  assert.equal(sim.activePickups.length, 0)
}
const route = ['grunt','grunt','grunt','shooter','grunt','wing','grunt','grunt','brute','grunt','grunt','grunt']
function run(seed) {
  const sim = new CombatSim({ seed, stage: 1, profileLevel: 1, expedition: true, route: true })
  sim.step({ moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false })
  for (const foe of [...sim.activeEnemies]) sim.releaseEnemy(foe)
  const metrics = {}
  for (let k = 1; k <= 96; k++) {
    const kind = k <= 8 ? 'grunt' : route[(k - 1) % route.length]
    const swarm = k > 8 && (k % 12 === 10 || k % 12 === 11 || k % 12 === 0)
    assert.ok(sim.spawnEnemy(kind, 6, swarm ? 0 : undefined))
    const foe = sim.activeEnemies.at(-1)
    Object.assign(foe, { x: sim.player.x, y: sim.player.y, z: 0, health: 1 })
    sim.hit(foe, 1e6, 'pistol', 'physical', 1, 0, 'core', 'pistol')
    assert.ok(!foe.active)
    collect(sim)
    if (k === 8 || k === 24 || k === 96) {
      metrics['goods' + k] = load(sim)
      metrics['kept' + k] = kept(sim)
    }
  }
  const cache = sim.caches[0]
  Object.assign(sim.player, { x: cache.x, y: cache.y })
  const before = { ...sim.securedLoot }
  sim.openCache(cache)
  collect(sim)
  metrics.cacheGrade = cache.grade
  metrics.duplicateScrap = Number(GOODS.every(g => g === 'scrap' || before[g] === sim.securedLoot[g]))
  metrics.cacheGoods = load(sim) - metrics.goods96
  sim.dropChest(cache.x, cache.y, 'trial')
  const chest = sim.chests.at(-1)
  sim.openChest(chest)
  metrics.chestGrade = chest.grade
  metrics.chestCoins = sim.haul.coins
  metrics.totalCoins = sim.spoils.coins
  metrics.totalGoods = load(sim)
  metrics.keptOnDeath = kept(sim)
  metrics.finds = sim.spoils.finds.length
  metrics.essence = sim.securedLoot.essence
  metrics.goldOre = sim.securedLoot.goldOre
  if (process.env.RAW) console.log(JSON.stringify({seed, ...metrics,
    xp: sim.xp, cards: sim.haul.gifts.map(g => g.id), items: sim.spoils.finds, eggs: sim.spoils.eggs,
    state: [sim.randomState, sim.scatterState,sim.pockets(),sim.fortune(),sim.nest()] }))
  return metrics
}

// Spread the starts over the same non-negative 31-bit space as main.ts.
const data = Array.from({length:seeds}, (_, i) => run(Math.imul(0x9e3779b9, i+1) >>> 1))
if (!process.env.RAW) {
  console.log('Expeditions', data.length)
  console.table(Object.fromEntries(Object.keys(data[0]).map(key => {
    const xs = data.map(m => m[key]).sort((a,b) => a-b)
    const mean = sum(xs)/xs.length
    const percentile = n => xs[Math.floor((xs.length-1)*n/100)]
    const deviation = Math.sqrt(sum(xs.map(n => (n-mean)**2))/xs.length)
    return [key,{mean: +mean.toFixed(3), sd: +deviation.toFixed(3), p10: percentile(10), p50: percentile(50),
      p90: percentile(90), zero: xs.filter(n => n===0).length}]
  })))
}
