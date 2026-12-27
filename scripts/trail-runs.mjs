// Fixed-input comparison. This drives normal movement, attacks, card choices and gate crossings.
// It does not write a profile, open a route in the game or count as human play.
// node scripts/trail-runs.mjs [seeds per kit and stage] [tier | --threat=live | --threat=all | --threat=7]
// Default 30 seeds × 3 kits × 4 trails. 'live' covers the five playable tiers.
// 'all' includes eight hypothetical budgets. Those rows have no tier or payout.
import { Progression } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { CombatSim } from '../src/combat.ts'
import { prepareRoom, trailGrid } from './trail-grid.ts'
import { gate, paths } from '../src/paths.ts'
// Compare a blade user who holds the edge of a swing with the original straight approach.
// node scripts/trail-runs.mjs 30 --threat=12 --footwork
const footwork = process.argv.includes('--footwork')
// --paths picks the first suggested bonus. --passives gives priority to passive
// upgrades. Combine with --skip-passive-paths to isolate their bonus effects.
const bonuses = process.argv.includes('--paths')
const passives = process.argv.includes('--passives')
const skipPassive = process.argv.includes('--skip-passive-paths')
const passive = c => c.kind === 'stat' || c.kind === 'weapon'
// --fresh uses the starting katana and pistol without spending points or upgrading equipment.
// Campaign receipts unlock the route. No trail tiers or simulated character upgrades are granted.
const fresh = process.argv.includes('--fresh')
const seedArg = process.argv.find(arg => arg.startsWith('--seed='))
const firstSeed = seedArg ? Number(seedArg.slice(7)) : 7100
if (!Number.isSafeInteger(firstSeed) || firstSeed < 0) throw Error('Expected --seed=<non-negative integer>')
const args = process.argv.slice(2).filter(arg => arg !== seedArg && !['--fresh','--footwork','--paths','--passives','--skip-passive-paths'].includes(arg))
const samples = args[0]?.startsWith('--') ? 30 : Number(args.shift() ?? 30)
if (!Number.isSafeInteger(samples) || samples < 1 || args.length > 1)
  throw Error('Expected a positive seed count followed by at most one tier or threat selector')
const grid = trailGrid(args[0])
if (fresh && grid.some(sample => sample.trailThreat !== 0)) throw Error('Fresh profiles can play Base only')
const sets = [
  { name: 'blade', starter: 'katana', loadout: ['katana'], autoPowers: { aura: 1 } },
  { name: 'ranger', starter: 'pistol', loadout: ['pistol', 'katana'], autoPowers: { lightning: 1 } },
  {
    name: 'switch',
    starter: 'shotgun',
    loadout: ['shotgun', 'smg', 'katana'],
    autoPowers: { meteor: 1 },
    skills: ['carousel', 'harness'],
  },
]
function play(seed, stage, kit, sample) {
  let start
  if (fresh) {
    const game = new Progression()
    game.findBlade()
    for (let i = 1; i <= stage; i++)
      if (!game.finishRun({ stage: i, xp: 50, outcome: 'victory' })) throw Error('Missing campaign receipt')
    if (!game.beginPath(stage, 'fresh')) throw Error('Locked trail')
    start = heroKit(game)
  }
  const s = new CombatSim(start ? { ...start, seed, stage, passage: 'trail' } : {
    ...kit,
    unlockedManuals: kit.loadout,
    reserveWeapon: kit.loadout[1],
    stage,
    trailTier: sample.trailTier ?? 0,
    seed,
    passage: 'trail',
    profileLevel: 4 * stage,
    expedition: true,
    maxHealth: 110 + stage * 24,
    damageMultiplier: 0.88 + stage * 0.38,
    oneHand: true,
    attackSpeed: 1.04 + stage * 0.055,
  })
  const p = s.player,
    path = s.passage,
    cards = [],
    choices = [],
    ammo = {},
    times = []
  prepareRoom(path, sample)
  const starting = { ...s['magazines'] }
  const input = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: true }
  let turns = 0,
    rooms = 0
  for (; turns < 60 * 360; turns++) {
    if (path.clear && times.length === rooms) times.push(+s.elapsed.toFixed(2))
    if (path.crossed) {
      rooms++
      if (path.exit || !s.advanceRoom()) break
      prepareRoom(path, sample)
    }
    if (s.status === 'chest') {
      s.closeHaul()
      continue
    }
    if (s.status === 'surge') {
      s.step(input)
      continue
    }
    if (s.status === 'cards') {
      const preferred = passives
        ? s.cardChoices.find(c => passive(c) && c.level > 0) ?? s.cardChoices.find(passive)
        : undefined
      const pick = preferred ?? s.cardChoices.find((c) => c.kind === 'power') ?? s.cardChoices[0]
      if (!pick) throw Error('Empty hand at level ' + s.level)
      const path = bonuses && !(skipPassive && passive(pick)) ? s.optionsFor(pick)[0]?.id : undefined
      if (!s.chooseCard(pick.id, path)) throw Error('Invalid choice for ' + pick.id)
      cards.push(pick.id)
      choices.push(path ?? null)
    }
    if (s.status !== 'active') break
    let near = null,
      dist = Infinity
    for (const e of s.enemies) {
      if (!e.active) continue
      const d = (p.x - e.x) ** 2 + (p.y - e.y) ** 2
      if (d < dist) {
        dist = d
        near = e
      }
    }
    const goal = path.clear ? (path.armed ? gate : { x: 0, y: 0 }) : (near ?? { x: 0, y: 0 })
    const dx = goal.x - p.x,
      dy = goal.y - p.y,
      r = Math.hypot(dx, dy) || 1
    const ranged = near && !path.clear && s.currentWeapon !== 'katana'
    const circle = footwork && near && !path.clear && !ranged
    const go = ranged && r < 4 ? -0.5 : circle && r < 1.7 ? -0.42 : 1,
      side = ranged && r < 7 ? 0.78 : circle && r < 2.45 ? 0.72 : 0
    input.moveX = (go * dx + side * dy) / r
    input.moveY = (go * dy - side * dx) / r
    input.aimX = dx / r
    input.aimY = dy / r
    input.swap = turns === 0 && kit.starter !== 'katana'
    s.step(input)
    for (const id in starting) {
      const current = s['magazines'][id]
      if (current < starting[id]) ammo[id] = (ammo[id] || 0) + starting[id] - current
      starting[id] = current
    }
  }
  return {
    seed,
    stage,
    ...sample,
    kit: footwork ? 'blade-footwork' : kit.name,
    ...(start && { fresh, damage: start.damageMultiplier, weapon: start.bonuses.katana.damage }),
    seconds: +s.elapsed.toFixed(2),
    rooms,
    fragments: sample.interpolated ? null : times.length + (times.length === 3 ? sample.trailTier : 0),
    times,
    hp: p.health,
    max: p.maxHealth,
    kills: s.kills,
    choices,
    cards,
    ammo,
    result: rooms === 3 ? 'clear' : s.status === 'active' ? 'timeout' : s.status,
    cause: p.health <= 0 ? s['assailant'] : undefined,
  }
}
for (const sample of grid)
  for (const kit of footwork ? sets.slice(0, 1) : fresh ? sets.slice(0, 2) : sets)
    for (let stage = 1; stage <= paths.length; stage++)
      for (let n = 0; n < samples; n++) console.log(JSON.stringify(play(firstSeed + n, stage, kit, sample)))
