// Both reports use the same pilot, expedition rules, boss prompts and receipt.
// No field harvesting or camp spending here. Use campaign.mjs for those.
import { CombatSim } from '../src/combat.ts'
import { weaponBonuses } from '../src/equipment.ts'
import { bankedOnLoss, GOODS } from '../src/goods.ts'
import { heroKit } from '../src/heroKit.ts'
import { outfitStats } from '../src/outfit.ts'
import { HERO, Progression, prepared } from '../src/progression.ts'
import { runXp } from '../src/session.ts'
import { BRANCHES, CIRCUITS } from '../src/talents.ts'
import { pilotStep, rng } from './pilot.ts'

// A brand-new save can only return at the sealed stairs. The first eligible
// save has invested in Keen and upgraded its equipped service pistol once.
function openingSave(ready) {
  const p = new Progression(ready ? {
    preparation: { hero: false, weapon: false },
    buildings: { hearth: 3, home: 4, stash: 3, forge: 4 },
    workshop: { sorties: 2, chapter: 1 },
    hero: { level: 2, skills: ['keen'] },
    blueprints: ['pistol'],
    inventory: {
      items: [{ id: 'p', kind: 'pistol', rarity: 'Common', level: 2, tier: 1, mods: {} }],
      equipped: { ranged: 'p' },
    },
  } : undefined)
  p.findBlade()
  if (prepared(p.state) !== ready) throw Error('Invalid opening profile')
  return p
}

function kit(ready) {
  const game = openingSave(ready)
  return { ...heroKit(game), preparationBlocked: !prepared(game.state) }
}

// Save states along the meta curve. A pilot never edits HP, kills or objectives.
// A stress test with five Mythical parts, rather than a promise about typical gear.
const perfect = { level: 20, rarity: 'Mythical' }
const parts = ['barrel', 'muzzle', 'sight', 'magazine', 'guard']
const fitted = weaponBonuses(
  [...parts, 'rune'].map((id) => ({ id, ...perfect })),
  { ...perfect, mods: Object.fromEntries(parts.map((id) => [id, id])), runeId: 'rune' },
)
export const profiles = {
  first: kit(false),
  ready: kit(true),
  hearth: {
    profileLevel: 3,
    moveSpeed: HERO.speed + 0.26,
    starter: 'pistol',
    unlockedManuals: ['pistol'],
    maxHealth: 112,
    skills: ['keen', 'gather', 'counter', 'siphon'],
  },
  veteran: {
    profileLevel: 24,
    movement: { acceleration: 6, steering: 6, braking: 5, strafe: 5, retreat: 5 },
    moveSpeed: 6.1,
    starter: 'pistol',
    unlockedManuals: ['pistol', 'shotgun'],
    reserveWeapon: 'shotgun',
    maxHealth: 160,
    damageMultiplier: 1.26,
    skills: BRANCHES.flatMap((b) => b.ids),
    tuning: Object.fromEntries(Object.keys(CIRCUITS).map((k) => [k, 3])),
  },
}

profiles.peak = {
  ...profiles.veteran,
  profileLevel: 80,
  implants: { 'infrared-optics': 24, 'hydraulic-legs': 24, 'titan-frame': 24, 'neural-link': 24 },
  movement: { acceleration: 10, steering: 10, braking: 10, strafe: 10, retreat: 10 },
  starter: 'rifle',
  unlockedManuals: ['rifle', 'pistol', 'shotgun'],
  maxHealth: 540,
  moveSpeed: 7.6,
  damageMultiplier: 3.12,
  attackSpeed: 1.32,
  bonuses: { rifle: fitted, katana: fitted },
  haste: 20,
  grit: 20,
  luck: 20,
  reach: 16,
  resonance: 25,
  pet: { species: 'sparkwing', grade: 0, level: 5, traits: [] },
}
// The old peak estimate included a chest piece in the health total.
// Replace it with actual fully upgraded suit and socket values.
const suit = (kinds) =>
  outfitStats(
    Object.fromEntries(
      ['armor', 'trousers', 'boots', 'amulet', 'rings', 'earrings'].map((slot, i) => [
        slot,
        { ...perfect, kind: kinds[i], runeId: 'rune' + i },
      ]),
    ),
  )
profiles.peak.maxHealth = 336
profiles.peak.outfit = suit(['mantle', 'trousers', 'boots', 'amulet', 'rings', 'earrings'])
profiles.bastion = { ...profiles.peak, outfit: suit(['armor', 'greaves', 'sabatons', 'seal', 'bands', 'studs']) }
profiles.rewired = { ...profiles.bastion, programs: Object.keys(profiles.peak.implants) }

function payout(s, profile, seed) {
  const { stage, activity, phase, level, kills, score, status, threat } = s
  const p = profile === 'first' || profile === 'ready'
    ? openingSave(profile === 'ready')
    : new Progression({ unlockedStage: stage, workshop: { sorties: 2 }, hero: { level: profiles[profile].profileLevel } })
  const before = p.state
  const secured = {}, loot = {}
  for (const key of GOODS) {
    secured[key] = bankedOnLoss(key, s.securedLoot[key])
    loot[key] = s.securedLoot[key] - secured[key]
  }
  if (!p.finishRun({
    id: 'pacing-' + seed,
    outcome: s.atReturnRelay ? 'extract' : status === 'dead' ? 'death' : 'victory',
    safeReturn: s.atReturnRelay, stage, threat, activity, secured, loot, spoils: s.spoils,
    fieldGoal: s.objectives.some((o) => o.complete),
    run: { time: Math.floor(s.elapsed), mode: 'map' + stage, depth: phase, level, kills, score },
    xp: runXp({ stage, phase, level, kills, status, threat, route: true, elapsed: activity.seconds }),
  }, rng(seed ^ 0x454747))) throw Error('Rejected receipt for ' + profile + '/' + seed)
  const after = p.state
  return {
    profileXp: after.hero.xp - before.hero.xp,
    coins: after.coins - before.coins,
    parts: after.workshop.parts - before.workshop.parts,
    echoes: after.echoes - before.echoes,
    secured: Object.fromEntries(GOODS.map((key) => [key, after.resources[key] - before.resources[key]])),
  }
}

export function play(seed, stage, name, pilot) {
  const profile = name === 'first' || name === 'ready' ? kit(name === 'ready') : profiles[name]
  const s = new CombatSim({
    seed, stage, route: true, expedition: true, ringbreaker: stage === 1, wardenFinales: true, ...profile,
  })
  const step = pilotStep(s, seed, pilot, profile)
  const levels = [], sectors = []
  let ring = null, ringDown = null, boss = null, at90 = null, duel = null
  let lastLevel = s.level, lastPhase = s.phase
  // Combat time stops during finishers and Ringbreaker's entrance.
  // Leave headroom for pauses. A stuck pilot fails the report, never a free victory.
  for (let i = 0; i < 60 * 1050 && s.status !== 'dead' && s.status !== 'victory' && !s.atReturnRelay; i++) {
    step(i)
    if (s.level !== lastLevel) {
      lastLevel = s.level
      levels.push(s.elapsed)
    }
    if (s.phase !== lastPhase) {
      lastPhase = s.phase
      sectors.push(s.elapsed)
    }
    if (!at90 && s.elapsed >= 90) at90 = { level: s.level, kills: s.kills, hp: s.player.health }
    if (ring === null && s.guardian?.foe) ring = s.elapsed
    if (ringDown === null && s.guardian?.mode === 'dead') ringDown = s.elapsed
    if (boss === null && s.bossSpawned) {
      boss = s.elapsed
      duel = { entered: s.player.health, slams: 0, hits: 0, counters: 0, rescues: 0 }
    }
    // Observe the actual impact and rescue events. Finishing with HP to
    // spare can mean Last Breath saved the run, not that every swing missed.
    if (duel) for (const event of s.events) {
      if (event.type === 'attack' && event.message === 'Mace') duel.slams++
      if (event.type === 'hurt' && event.message === s.wardenName) duel.hits++
      if (event.opening) duel.counters++
      if (event.type === 'surge' && (event.message === 'Last Breath' || event.message === 'Second Wind')) duel.rescues++
    }
  }
  if (!s.atReturnRelay && s.status !== 'dead' && s.status !== 'victory')
    throw Error('Stalled ' + [name, pilot, seed, stage, s.status, s.elapsed, s.activeObjective?.id].join('/'))
  const outcome = s.atReturnRelay ? 'relay' : s.status
  if (outcome === 'victory' && boss === null) throw Error('No Warden in campaign victory')
  const cause = outcome === 'dead' ? (s.endReason === 'timeout' ? 'timeout' : s.fallenTo || s.endReason) : null
  return {
    profile: name, pilot, stage, seed, outcome, cause, move: s.defeatMove, blocked: s.preparationBlocked,
    time: s.elapsed, level: s.level, kills: s.kills, hp: s.player.health, levels, sectors, at90, ring, ringDown, boss,
    bossDown: outcome === 'victory' && boss !== null ? s.elapsed - boss : null, duel,
    ...payout(s, name, seed),
  }
}

export function select(key, options, defaults = options) {
  const values = process.env[key]?.split(',') ?? defaults
  if (values.some((v) => !options.includes(v))) throw Error(key + ' expects ' + options.join(','))
  return [...new Set(values)]
}

export function count(defaultRuns) {
  const n = Number(process.argv[2] ?? defaultRuns)
  if (!Number.isSafeInteger(n) || n < 1) throw Error('Expected a positive run count')
  return n
}
