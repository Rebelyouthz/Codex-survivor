import type { CardDefinition, Enemy } from './combat.ts'
import type { Five } from './fieldPaths.ts'
import type { PathId } from './refinement.ts'

export type Omen = 'runeshell' | 'galeheart' | 'wildspark' | 'crossbrand' | 'edgewatch'
export const OMENS: (CardDefinition & { id: Omen })[] = [
  {
    id: 'runeshell', title: 'Rune Shell', kind: 'stat', rarity: 'Uncommon',
    description: 'Collect XP runes to block damage from the next blow. Holds one shell.',
  },
  {
    id: 'galeheart', title: 'Gale Heart', kind: 'stat', rarity: 'Rare',
    description: 'Losing HP releases a gust that pushes and slows nearby enemies. Bosses stand firm.',
  },
  {
    id: 'wildspark', title: 'Wild Spark', kind: 'stat', rarity: 'Rare',
    description: 'Defeat foes without losing HP to refill special charge and shorten its cooldown.',
  },
  {
    id: 'crossbrand', title: 'Crossbrand', kind: 'stat', rarity: 'Epic',
    description: 'An automatic hit marks the foe. Your next direct weapon hit spends that mark for extra damage.',
  },
  {
    id: 'edgewatch', title: 'Hawk’s Eye', kind: 'stat', rarity: 'Rare',
    description: 'Direct weapon hits against distant foes at full HP deal extra damage.',
  },
]
export function isOmen(id: string): id is Omen {
  return id === 'runeshell' || id === 'galeheart' || id === 'wildspark' || id === 'crossbrand' || id === 'edgewatch'
}

export const omenPaths = new Map<Omen, Five>([
  ['runeshell', [
    ['Engrave', 'runeshell', '+1.5 damage absorbed per shell'],
    ['Tight weave', 'field', 'Need 1 fewer XP rune per shell'],
    ['Bright shard', 'aura', 'XP pickups worth at least 12 count for 1 more rune'],
    ['Refuge', 'heart', 'Absorb 2 more damage below 40% HP'],
    ['Brace', 'block', 'Recover 3 guard on forming a shell'],
  ]],
  ['galeheart', [
    ['Headwind', 'galeheart', '+1.5 m/s to the outward gust'],
    ['Firebreak', 'field', '+0.45 m gust radius'],
    ['Hang time', 'hourglass', '+0.15 s slow duration'],
    ['Return gale', 'tempo', '−0.5 s gust cooldown'],
    ['Break away', 'dash', 'Recover 0.2 s of dash cooldown when the gust catches a foe'],
  ]],
  ['wildspark', [
    ['Live coal', 'wildspark', '+0.6 special charge per streak'],
    ['Quick fuse', 'quick', 'Need 1 fewer defeat per streak'],
    ['Trophy', 'execution', 'Brutes, champions and bosses add 1 extra defeat'],
    ['Fast return', 'tempo', 'Reduce special cooldown by another 0.2 s per streak'],
    ['Conduit', 'block', 'Recover 3 guard per streak, even at full charge'],
  ]],
  ['crossbrand', [
    ['Deep imprint', 'crossbrand', '+5 percentage points to marked hit damage'],
    ['Slow fade', 'hourglass', '+0.35 s mark duration'],
    ['Royal seal', 'execution', '+6% marked hit damage against Brutes, champions and bosses'],
    ['Black ink', 'vamp', '+5% marked hit damage against foes below half HP'],
    ['Aftershock', 'focus', '+0.2 special charge per mark spent'],
  ]],
  ['edgewatch', [
    ['Keen eye', 'edgewatch', '+5 percentage points to opening hit damage'],
    ['Near sight', 'horizon', 'Opening hits work 0.75 m closer'],
    ['Falconry', 'ravens', '+8% opening hit damage against flyers'],
    ['Far sight', 'field', '+8% opening hit damage at 12 m or farther'],
    ['Piercing gaze', 'pierce', '+6% opening hit damage on headshots'],
  ]],
])

type Mods = Partial<Record<PathId,number>>
const none: Mods = {}
const fmt = (n: number) => String(+n.toFixed(2))
const heavy = (e: Enemy) => !!e.temper || e.kind === 'brute' || e.kind === 'boss'

// The card faces, clocks and combat use the same curves. Higher grades are
// already included in weight. Durations use fixed simulation ticks.
export const shellNeed = (mods = none) => 9 - (mods.p2 ?? 0)
export const shellBlock = (weight: number, mods = none) => 1 + 1.6 * weight + 1.5 * (mods.p1 ?? 0)
export const sparkNeed = (mods = none) => 5 - (mods.p2 ?? 0)
export const sparkGain = (weight: number, mods = none) => 1.2 + .4 * weight + .6 * (mods.p1 ?? 0)
export const sparkHaste = (weight: number, mods = none) => .18 * weight + .2 * (mods.p4 ?? 0)
export const gustWait = (mods = none) => 300 - 30 * (mods.p4 ?? 0)
export const gustRange = (weight: number, mods = none) => 3 + .2 * weight + .45 * (mods.p2 ?? 0)
const gustSpeed = (weight: number, mods: Mods) => 4 + .6 * weight + 1.5 * (mods.p1 ?? 0)
const gustSlow = (weight: number, mods: Mods) => Math.round(24 + 3 * weight) + 9 * (mods.p3 ?? 0)
export const markTicks = (mods = none) => 90 + 21 * (mods.p2 ?? 0)
export const markBonus = (weight: number, mods = none) => 7 + 4 * weight + 5 * (mods.p1 ?? 0)
export const hawkRange = (mods = none) => 7.5 - .75 * (mods.p2 ?? 0)
export const hawkBonus = (weight: number, mods = none) => 9 + 5 * weight + 5 * (mods.p1 ?? 0)

export function omenMetric(id: Omen, weight: number, mods = none) {
  switch (id) {
    case 'runeshell': return fmt(shellBlock(weight,mods)) + ' damage blocked · ' + shellNeed(mods) + ' runes'
    case 'galeheart': return fmt(gustRange(weight,mods)) + ' m radius · ' + fmt(gustSpeed(weight,mods)) + ' m/s push'
    case 'wildspark': return '+' + fmt(sparkGain(weight,mods)) + ' charge · ' + sparkNeed(mods) + ' defeats'
    case 'crossbrand': return '+' + fmt(markBonus(weight,mods)) + '% marked hit · ' + fmt(markTicks(mods)/60) + ' s mark'
    case 'edgewatch': return '+' + fmt(hawkBonus(weight,mods)) + '% first hit · from ' + fmt(hawkRange(mods)) + ' m'
  }
}

export function omenDetails(id: Omen, weight: number, mods = none): [string,string][] {
  switch (id) {
    case 'runeshell': return [
      ['Shell', 'Held until hit · one at a time · other shields absorb first'],
      ['Bright runes', 1+(mods.p3 ?? 0) + ' toward a shell when worth at least 12 XP'],
      ['Below 40% HP', fmt(shellBlock(weight,mods) + 2 * (mods.p4 ?? 0)) + ' damage blocked'],
    ]
    case 'galeheart': return [
      ['After losing HP', '−40% speed for ' + fmt(gustSlow(weight,mods)/60) + ' s · bosses immune'],
      ['Recovery', fmt(gustWait(mods)/60) + ' s · available at the start'],
    ]
    case 'wildspark': return [
      ['Streak', 'Resets on HP loss · ' + (1+(mods.p3 ?? 0)) + ' per champion, Brute or boss'],
      ['Special', 'Recover ' + fmt(sparkHaste(weight,mods)) + ' s of cooldown per streak · charge capped at 12'],
    ]
    case 'crossbrand': return [
      ['One mark per foe', 'Automatic hits refresh it. The next direct hit spends it, even in a volley.'],
      ['Heavy foes', '+' + fmt(markBonus(weight,mods) + 6 * (mods.p3 ?? 0)) + '% marked damage'],
    ]
    case 'edgewatch': return [
      ['Opening', 'Full HP when struck · distance from Liv at impact · first pellet only'],
      ['From 12 m', '+' + fmt(hawkBonus(weight,mods) + 8 * (mods.p4 ?? 0)) + '% first hit damage'],
    ]
  }
}

// No allocations on the hit path. Each pooled enemy owns its own expiry
// ticks, both cleared on respawn. Gusts never feed the elemental status loop.
export class OmenState {
  runes = 0
  shell = false
  streak = 0
  gustReady = 0
  sparkCue = 0
  markCue = 0
  hawkCue = 0
  gather(value: number, mods = none) {
    if (this.shell) return false
    this.runes += 1 + (value >= 12 ? mods.p3 ?? 0 : 0)
    if (this.runes < shellNeed(mods)) return false
    this.runes = 0
    this.shell = true
    return true
  }
  block(weight: number, low: boolean, mods = none) {
    this.shell = false
    return shellBlock(weight,mods) + (low ? 2 * (mods.p4 ?? 0) : 0)
  }
  defeat(enemy: Enemy, mods = none) {
    this.streak += 1 + (heavy(enemy) ? mods.p3 ?? 0 : 0)
    const need = sparkNeed(mods)
    if (this.streak < need) return false
    this.streak -= need
    return true
  }
  gust(tick: number, x: number, y: number, enemies: readonly Enemy[], weight: number, mods = none) {
    if (tick < this.gustReady) return 0
    const radius = gustRange(weight,mods)
    let caught = false
    for (const foe of enemies) {
      if (!foe.active || foe.kind === 'boss' || foe.practiceDummy || foe.gilded) continue
      const dx = foe.x - x, dy = foe.y - y
      if (dx * dx + dy * dy > radius * radius) continue
      const length = Math.hypot(dx,dy), speed = gustSpeed(weight,mods)
      foe.knockX = length ? speed * dx / length : speed
      foe.knockY = length ? speed * dy / length : 0
      foe.gustUntil = tick + gustSlow(weight,mods)
      caught = true
    }
    if (!caught) return 0
    this.gustReady = tick + gustWait(mods)
    return radius
  }
  spend(enemy: Enemy, weight: number, mods = none) {
    enemy.crossUntil = 0
    return markBonus(weight,mods) + (heavy(enemy) ? 6 * (mods.p3 ?? 0) : 0) +
      (enemy.health < enemy.maxHealth * .5 ? 5 * (mods.p4 ?? 0) : 0)
  }
  ambush(enemy: Enemy, x: number, y: number, head: boolean, weight: number, mods = none) {
    const d2 = (enemy.x - x)**2 + (enemy.y - y)**2
    if (d2 < hawkRange(mods)**2) return 0
    return hawkBonus(weight,mods) + (enemy.kind === 'wing' || enemy.bug ? 8 * (mods.p3 ?? 0) : 0) +
      (d2 >= 144 ? 8 * (mods.p4 ?? 0) : 0) + (head ? 6 * (mods.p5 ?? 0) : 0)
  }
}
