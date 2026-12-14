import { CombatSim } from '../src/combat.ts'
import { BRANCHES, CIRCUITS } from '../src/talents.ts'

// A reproducible route through the first chapter. Never changes HP, kills or
// objectives directly. Pilot quality is deliberately held fixed across saves.
const profiles = {
  first: {},
  hearth: {
    starter: 'pistol',
    unlockedManuals: ['pistol'],
    maxHealth: 112,
    skills: ['keen', 'gather', 'counter', 'siphon'],
  },
  veteran: {
    starter: 'pistol',
    unlockedManuals: ['pistol', 'shotgun'],
    reserveWeapon: 'shotgun',
    maxHealth: 160,
    damageMultiplier: 1.26,
    skills: BRANCHES.flatMap((b) => b.ids),
    tuning: Object.fromEntries(Object.keys(CIRCUITS).map((k) => [k, 3])),
  },
}
function play(seed, profile) {
  const s = new CombatSim({ seed, route: true, expedition: true, moveSpeed: 6, ...profile })
  for (let i = 0; i < 60 * 905 && !['dead', 'victory'].includes(s.status); i++) {
    if (s.status === 'cards') {
      const choice = s.cardChoices.find((c) => c.kind === 'power') ?? s.cardChoices[0]
      s.chooseCard(choice.id)
    }
    const p = s.player,
      o = s.activeObjective
    let aimX = 0,
      aimY = 1,
      min = Infinity
    for (const e of s.enemies) {
      if (!e.active) continue
      const x = e.x - p.x,
        y = e.y - p.y,
        d = x * x + y * y
      if (d < min) {
        min = d
        aimX = x
        aimY = y
      }
    }
    const dx = o ? o.x - p.x : 9 * Math.sin(i / 90) - p.x,
      dy = o ? o.y - p.y : 9 * Math.cos(i / 90) - p.y
    const d = Math.hypot(dx, dy)
    s.step({
      moveX: d > 0.7 ? dx / d : 0,
      moveY: d > 0.7 ? dy / d : 0,
      aimX,
      aimY,
      attack: true,
      interact: !!o && d < 1.6,
      special: s.specialTier === 3,
      swap: i === 1 && !!profile.starter,
      dash: s.rift?.ticks === 6,
      dashX: dx,
      dashY: dy,
    })
  }
  return {
    seed,
    hp: Math.round(s.player.health),
    time: Math.round(s.elapsed),
    sector: s.phase,
    kills: s.kills,
    level: s.level,
    outcome: s.status,
  }
}
for (const [profile, config] of Object.entries(profiles)) {
  console.log(profile)
  console.table(Array.from({ length: 12 }, (_, i) => play(101 + i, config)))
}
