import type { CardDefinition, Enemy, PowerEffectId, WeaponId } from './combat.ts'
import type { Five } from './fieldPaths.ts'
import type { PathId } from './refinement.ts'
import { Bleeding } from './anatomy.ts'

export const relicArts = [
  { id: 'scarlet-thread', title: 'Scarlet Thread', rarity: 'Uncommon', kind: 'stat',
    description: 'Manual hits leave a cut. Each cut bleeds independently over 1.5 s.' },
  { id: 'hollow-heart', title: 'Hollow Heart', rarity: 'Epic', kind: 'stat',
    description: 'Drain a share of the HP your weapons actually remove. Overkill never heals.' },
  { id: 'rimeheart', title: 'Rimeheart', rarity: 'Rare', kind: 'stat',
    description: 'Manual hits chill the target. Further strikes hit chilled foes harder.' },
  { id: 'drowned-pearl', title: 'Drowned Pearl', rarity: 'Rare', kind: 'stat',
    description: 'Direct hits soak targets. While wet they take 25% more frost and lightning damage.' },
  { id: 'witch-oath', title: 'Witch’s Oath', rarity: 'Epic', kind: 'stat',
    description: 'A manual hit brands the target. Further strikes from weapons and powers exploit the curse.' },
] as const satisfies readonly CardDefinition[]
export type RelicArt = (typeof relicArts)[number]['id']
export const relicPaths: [RelicArt, Five][] = [
  ['scarlet-thread', [
    ['Barb', 'scarlet-thread', '+2% of impact dealt as bleeding'],
    ['Long seam', 'katana', 'Katana hits bleed for another 5%'],
    ['Pinhole', 'pierce', 'Shots crossing a body bleed for another 4%'],
    ['Red moon', 'vamp', 'Bleed +4% when the target is below half HP'],
    ['Spindle', 'aura', 'Automatic strikes also apply half the bleed'],
  ]],
  ['hollow-heart', [
    ['Deep cup', 'hollow-heart', '+0.15 percentage points of lifesteal'],
    ['Last sip', 'vamp', '+0.35% lifesteal under 35% HP'],
    ['Close vein', 'katana', '+0.3% katana lifesteal'],
    ['Tithe', 'guard', 'Automatic hits also heal for half the rate'],
    ['Giant’s blood', 'execution', '+0.35% lifesteal from brutes and bosses'],
  ]],
  ['rimeheart', [
    ['Cold steel', 'rimeheart', '+2% against cold targets'],
    ['Long winter', 'hourglass', '+0.3 s chill'],
    ['Winter storm', 'lightning', '+4% electric damage to chilled targets'],
    ['Deep ice', 'frost', '+4% against frozen targets'],
    ['Sleet', 'aura', 'Powers can also chill on contact'],
  ]],
  ['drowned-pearl', [
    ['High tide', 'drowned-pearl', '+0.4 s wet duration'],
    ['Conductor', 'lightning', '+4% electric damage against wet targets'],
    ['Hail', 'frost', '+4% frost damage against wet targets'],
    ['Wake', 'aura', 'Powers also drench their targets'],
    ['Undertow', 'hourglass', 'Soaked targets are slowed for 0.4 s'],
  ]],
  ['witch-oath', [
    ['Dead script', 'witch-oath', '+1.5% damage against cursed targets'],
    ['Nightfall', 'hourglass', '+0.5 s curse duration'],
    ['Pact', 'aura', 'Automatic strikes can also curse'],
    ['Frailty', 'execution', '+3% against cursed targets under half HP'],
    ['Black fire', 'flame', '+4% fire damage against cursed targets'],
  ]],
]
export const isRelicArt = (id: string): id is RelicArt => relicArts.some(r => r.id === id)
type Ranks = Partial<Record<PathId, number>>
export const thread = (n: number, p?: Ranks) => n * .03 + (p?.p1 ?? 0) * .02
export const heart = (n: number, p?: Ranks) => n * .002 + (p?.p1 ?? 0) * .0015
export const rime = (n: number, p?: Ranks) => n * .024 + (p?.p1 ?? 0) * .02
export const pearl = (n: number, p?: Ranks) => 42 + Math.round(14*n) + 24*(p?.p1 ?? 0)
export const curse = (n: number, p?: Ranks) => n * .02 + (p?.p1 ?? 0) * .015
export const frostTime = (n: number, p?: Ranks) => .21 + n * .07 + .3*(p?.p2 ?? 0)
const fmt = (n: number) => +n.toFixed(2)
export function relicMetric(id: RelicArt, weight: number, p?: Ranks) {
  switch (id) {
    case 'scarlet-thread': return '+'+fmt(100*thread(weight,p))+'% bleed · 1.5 s'
    case 'hollow-heart': return fmt(100*heart(weight,p))+'% lifesteal'
    case 'rimeheart': return '+'+fmt(100*rime(weight,p))+'% vs cold · '+fmt(frostTime(weight,p))+' s chill'
    case 'drowned-pearl': return fmt(pearl(weight,p)/60)+' s wet · +25% ice & lightning'
    case 'witch-oath': return '+'+fmt(100*curse(weight,p))+'% vs cursed · '+fmt(2+.5*(p?.p2 ?? 0))+' s'
  }
}

export function bleed(e: Enemy, amount: number, weapon: WeaponId | 'enemy', power?: PowerEffectId) {
  if (amount <= 0 || e.health <= 0) return
  ;(e.bleeding ??= new Bleeding()).add(amount, weapon, power)
}

export function drainBleed(e: Enemy) {
  const pool = e.bleeding
  if (!pool?.remaining) return 0
  const loss = pool.drain()
  e.bleedWeapon = pool.weapon
  e.bleedPower = pool.power
  return loss
}

export function drench(e: Enemy, tick: number, duration: number, slow: number) {
  e.wetUntil = Math.max(e.wetUntil ?? 0, tick + duration)
  if (slow) e.slowed = Math.max(e.slowed ?? 0, tick + 24 * slow)
}
export function brand(e: Enemy, tick: number, duration: number, strength: number) {
  // Native hexes and the passive can overlap without a permanent high-strength refresh.
  e.curseUntil = tick + duration
  e.curseBonus = strength
}
