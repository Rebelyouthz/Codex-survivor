import { outfitStats } from '../src/outfit.ts'
import { HERO } from '../src/progression.ts'
import { GEAR, weaponBonuses } from '../src/equipment.ts'
// Pacing report for the campaign: when each level arrives, how long sectors
// last, when the boss appears, how runs end and what a run pays out.
// Node 22.6+: node --experimental-strip-types scripts/pacing.mjs [runs]
import { CombatSim } from '../src/combat.ts'
import { BRANCHES, CIRCUITS } from '../src/talents.ts'
import { runXp } from '../src/session.ts'
import { pilotStep } from './pilot.ts'

const runs = Number(process.argv[2] ?? 10)

// Save states along the meta curve. A pilot never edits HP, kills or objectives.
// A stress test with five Mythical parts, rather than a promise about typical gear.
const perfect = { level: 20, rarity: 'Mythical' }
const parts = ['barrel', 'muzzle', 'sight', 'magazine', 'guard']
const fitted = weaponBonuses(
  [...parts, 'rune'].map((id) => ({ id, ...perfect })),
  { ...perfect, mods: Object.fromEntries(parts.map((id) => [id, id])), runeId: 'rune' },
)
const profiles = {
  first: {
    profileLevel: 1,
    maxHealth: HERO.health,
    moveSpeed: HERO.speed,
    damageMultiplier: HERO.damage * GEAR.base,
    unlockedManuals: [],
  },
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
function play(seed, stage, profile, pilot) {
  const s = new CombatSim({ seed, stage, route: true, expedition: true, ...profile })
  const step = pilotStep(s, seed, pilot, profile)
  const levels = [],
    sectors = []
  let boss = null,
    bossDown = null,
    lastLevel = s.level,
    lastPhase = s.phase
  for (let i = 0; i < 60 * 905 && !['dead', 'victory'].includes(s.status); i++) {
    step(i)
    if (s.level !== lastLevel) {
      lastLevel = s.level
      levels.push(s.elapsed)
    }
    if (s.phase !== lastPhase) {
      lastPhase = s.phase
      sectors.push(s.elapsed)
    }
    if (boss === null && s.enemies.some((e) => e.active && e.kind === 'boss')) boss = s.elapsed
  }
  if (s.status === 'victory') bossDown = s.elapsed - boss
  return {
    outcome: s.status,
    time: s.elapsed,
    level: s.level,
    kills: s.kills,
    levels,
    sectors,
    boss,
    bossDown,
    profileXp: runXp(s),
    secured: { ...s.securedLoot },
  }
}

const mmss = (t) =>
  t == null ? '  -  ' : Math.floor(Math.round(t) / 60) + ':' + String(Math.round(t) % 60).padStart(2, '0')
const median = (xs) => {
  const v = xs.filter((x) => x != null).sort((a, b) => a - b)
  return v.length ? v[Math.floor(v.length / 2)] : null
}

const rows = []
for (const pilot of ['expert', 'casual'])
  for (const [name, profile] of Object.entries(profiles))
    for (const stage of [1, 2, 3]) {
      const r = Array.from({ length: runs }, (_, i) => play(101 + i, stage, profile, pilot))
      const wins = r.filter((x) => x.outcome === 'victory').length
      const at = (n) => median(r.map((x) => x.levels[n - 2]))
      rows.push({
        pilot,
        profile: name,
        map: stage,
        win: Math.round((100 * wins) / runs) + '%',
        length: mmss(median(r.map((x) => x.time))),
        'sector 2': mmss(median(r.map((x) => x.sectors[0]))),
        'sector 3': mmss(median(r.map((x) => x.sectors[1]))),
        boss: mmss(median(r.map((x) => x.boss))),
        'boss fight': mmss(median(r.map((x) => x.bossDown))),
        level: median(r.map((x) => x.level)),
        lv2: mmss(at(2)),
        lv5: mmss(at(5)),
        lv10: mmss(at(10)),
        lv15: mmss(at(15)),
        kills: median(r.map((x) => x.kills)),
        'profile xp': median(r.map((x) => x.profileXp)),
        essence: median(r.map((x) => x.secured.essence)),
      })
    }
console.table(rows)
