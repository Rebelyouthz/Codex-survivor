import type { CardDefinition, Enemy } from './combat.ts'
import type { Five } from './fieldPaths.ts'
import type { Grimoire } from './spells.ts'

/** These are active expedition cards. They coexist with the bound reload spell. */
export const arcana = {
  emberfan: { name: 'Dragon Breath', tint: '#ffa55f', ticks: 1, recharge: 10, requirement: 'Foxfire II' },
  rimegate: { name: 'Ice Gate', tint: '#8fdbff', ticks: 1, recharge: 13, requirement: 'Rime Thorns II' },
  boltstep: { name: 'Storm Step', tint: '#b5caff', ticks: 1, recharge: 11, requirement: 'Storm Thread II' },
  witchfire: { name: 'Blood Lantern', tint: '#ff8092', ticks: 1, recharge: 16, requirement: 'Learn all three spells' },
  starfall: { name: 'Zenith', tint: '#ffe990', ticks: 1, recharge: 15, requirement: 'Master all three spells' },
} as const
export type Arcanum = keyof typeof arcana
export const isArcanum = (id: string): id is Arcanum => Object.hasOwn(arcana, id)
export const arcanaIds = Object.keys(arcana) as Arcanum[]

function card(id: Arcanum, rarity: CardDefinition['rarity'], description: string) {
  return { id, title: arcana[id].name, description, rarity, kind: 'stat' as const }
}
export const learnedCards = [
  card('emberfan', 'Rare', 'Burn a fan of enemies in the direction you aim.'),
  card('rimegate', 'Rare', 'Trap nearby enemies in ice. Bosses slow instead.'),
  card('boltstep', 'Rare', 'Blink along your aim and shock foes in your path. Needs clear ground.'),
  card('witchfire', 'Epic', 'Drain the weakest nearby enemies to heal Liv.'),
  card('starfall', 'Legendary', 'Call down a thunderbolt on the strongest foe. Its centre takes extra damage.'),
]

export function learned(id: Arcanum, book: Grimoire) {
  const { fire = 0, electric = 0, ice = 0 } = book.ranks
  switch (id) {
    case 'emberfan': return fire >= 2
    case 'rimegate': return ice >= 2
    case 'boltstep': return electric >= 2
    case 'witchfire': return Math.min(fire, ice, electric) >= 1
    case 'starfall': return Math.min(fire, ice, electric) >= 3
  }
}

export const arcanaPaths = new Map<Arcanum, Five>([
  ['emberfan', [
    ['Long breath', 'reachblade', '+0.6 m reach'],
    ['Red coals', 'keen', '+7 base damage per foe'],
    ['Spread flame', 'field', 'Widen the fan by 18°'],
    ['Pitch', 'emberfan', '+0.4 s burn duration'],
    ['Hot wind', 'quick', '−5% Dragon Breath cooldown'],
  ]],
  ['rimegate', [
    ['Glacial ring', 'field', '+0.45 m freeze radius'],
    ['Blue ice', 'frost', '+5 base damage per foe'],
    ['Deep freeze', 'rimegate', '+0.3 s immobilisation or boss slow'],
    ['Ice mail', 'brace', 'Restore 6 guard on a successful cast'],
    ['Thaw', 'quick', '−5% Ice Gate cooldown'],
  ]],
  ['boltstep', [
    ['Long arc', 'stride', '+0.6 m blink distance'],
    ['Static', 'storm', '+6 base shock damage per foe'],
    ['Forked path', 'field', 'Widen the lightning lane by 0.4 m'],
    ['Safe landing', 'dodge', '+0.1 s invulnerability on arrival'],
    ['Quick flash', 'quick', '−5% Storm Step cooldown'],
  ]],
  ['witchfire', [
    ['Far light', 'field', '+0.7 m drain radius'],
    ['Fangs', 'keen', '+6 base damage per foe'],
    ['Chorus', 'witchfire', 'Drain one extra foe per cast'],
    ['Red thread', 'heart', 'Heal 0.5 more HP per drained foe'],
    ['Second pulse', 'quick', '−5% Blood Lantern cooldown'],
  ]],
  ['starfall', [
    ['Clear sky', 'reachblade', '+1 m target range'],
    ['Corona', 'storm', '+9 base damage throughout the blast'],
    ['Shock front', 'field', '+0.35 m blast radius'],
    ['Bullseye', 'starfall', '+20% base damage to the central target'],
    ['Orbit', 'quick', '−5% Zenith cooldown'],
  ]],
])

/** For every skill, p1 to p4 control reach, damage, shape and a secondary effect. */
export function arcaneStats(id: Arcanum, weight: number, reach = 0, force = 0, shape = 0, bonus = 0) {
  switch (id) {
    case 'emberfan': return { reach: 4.8 + .6 * reach, damage: 23 + 5 * weight + 7 * force, shape: 80 + 18 * shape, bonus: .4 * bonus }
    case 'rimegate': return { reach: 3.2 + .45 * reach, damage: 12 + 3 * weight + 5 * force, shape: .75 + .1 * weight + .3 * shape, bonus: 6 * bonus }
    case 'boltstep': return { reach: 3.8 + .6 * reach, damage: 19 + 4 * weight + 6 * force, shape: 1.4 + .4 * shape, bonus: .18 + .1 * bonus }
    case 'witchfire': return { reach: 5 + .7 * reach, damage: 18 + 4 * weight + 6 * force, shape: 3 + shape, bonus: 1 + .15 * weight + .5 * bonus }
    case 'starfall': return { reach: 8 + reach, damage: 32 + 7 * weight + 9 * force, shape: 1.85 + .35 * shape, bonus: 1.5 + .2 * bonus }
  }
}
type Stats = ReturnType<typeof arcaneStats>
const n = (value: number) => Number(value.toFixed(2))
export function arcaneMetric(id: Arcanum, stats: Stats) {
  const { damage, reach, shape, bonus } = stats
  switch (id) {
    case 'emberfan': return n(damage) + ' dmg · ' + shape + '° · ' + n(reach) + ' m'
    case 'rimegate': return n(shape) + ' s hold · ' + n(reach) + ' m'
    case 'boltstep': return n(damage) + ' dmg · ' + n(reach) + ' m blink'
    case 'witchfire': return '+' + n(bonus) + ' HP × ' + shape + ' targets'
    case 'starfall': return n(damage * bonus) + ' centre · ' + n(damage) + ' splash'
  }
}
export function arcaneFacts(id: Arcanum, stats: Stats): string[][] {
  const { damage, reach, shape, bonus } = stats
  const facts: string[][] = [['Range', n(reach) + ' m · cover blocks magic']]
  switch (id) {
    case 'emberfan':
      facts.push(['Fan', shape + '° ahead · ' + n(damage) + ' base fire damage'], ['Burn', n(1.2 + bonus) + ' s before other bonuses'])
      break
    case 'rimegate':
      facts.push(['Ice', n(damage) + ' base damage · ' + n(shape) + ' s hold or boss slow'], ['Guard', '+' + bonus + ' on cast'])
      break
    case 'boltstep':
      facts.push(['Path', n(shape) + ' m wide · ' + n(damage) + ' base shock'], ['Landing', n(bonus) + ' s invulnerability · can blink without a target'])
      break
    case 'witchfire':
      facts.push(['Drain', shape + ' lowest HP foes · ' + n(damage) + ' base damage each'], ['Healing', n(bonus) + ' HP each · up to ' + n(shape * bonus) + ' HP'])
      break
    case 'starfall':
      facts.push(['Target', 'Highest HP · ' + n(damage * bonus) + ' base shock'], ['Splash', n(damage) + ' base shock within ' + n(shape) + ' m'])
      break
  }
  return facts
}

type Point = { x: number; y: number }
type Blocked = (x: number, y: number, tx: number, ty: number) => boolean

/** Snapshot each enemy generation once per press. A fatal hit can recycle the
 * enemy slot before the next target. Never charge for a blocked blink. */
export function aimArcana(id: Arcanum, stats: Stats, player: Point & { aimX: number; aimY: number; radius: number },
  foes: readonly Enemy[], boundary: number, blocked?: Blocked) {
  const { reach, shape } = stats
  const { x, y, aimX, aimY } = player
  let cx = x, cy = y
  let centre: Enemy | undefined
  if (id === 'boltstep') {
    cx += aimX * reach
    cy += aimY * reach
    const radius = player.radius
    if (Math.hypot(cx, cy) + radius > boundary) return
    if (blocked) for (const edge of [0, -radius, radius]) {
      const px = -aimY * edge, py = aimX * edge
      if (blocked(x + px, y + py, cx + px, cy + py)) return
    }
  } else if (id === 'starfall') {
    for (const foe of foes) {
      if (!foe.active || foe.gilded || foe.health <= 0 || (centre && centre.health >= foe.health)) continue
      if (Math.hypot(foe.x - x, foe.y - y) > reach || blocked?.(x, y, foe.x, foe.y)) continue
      centre = foe
    }
    if (!centre) return
    cx = centre.x
    cy = centre.y
  }
  const targets = []
  const angle = id === 'emberfan' ? Math.cos(shape * Math.PI / 360) : 0
  for (const foe of foes) {
    if (!foe.active || foe.gilded || foe.health <= 0) continue
    const dx = foe.x - x, dy = foe.y - y
    const distance = Math.hypot(dx, dy)
    if (id === 'starfall') {
      if (foe !== centre && (Math.hypot(foe.x - cx, foe.y - cy) > shape + foe.radius || blocked?.(cx, cy, foe.x, foe.y))) continue
    } else {
      if (id === 'boltstep') {
        const along = Math.max(0, Math.min(reach, dx * aimX + dy * aimY))
        if (Math.hypot(dx - along * aimX, dy - along * aimY) > shape / 2 + foe.radius) continue
      } else {
        if (distance > reach + foe.radius) continue
        if (id === 'emberfan' && dx * aimX + dy * aimY < distance * angle) continue
      }
      if (blocked?.(x, y, foe.x, foe.y)) continue
    }
    targets.push({ foe, generation: foe.generation, dx: distance ? dx / distance : aimX, dy: distance ? dy / distance : aimY,
      damage: stats.damage * (centre === foe ? stats.bonus : 1) })
  }
  if (id === 'witchfire' && targets.length > shape) {
    targets.sort((a, b) => a.foe.health - b.foe.health || a.foe.id - b.foe.id)
    targets.length = shape
  }
  if (!targets.length && id !== 'boltstep') return
  return { x: cx, y: cy, targets }
}
