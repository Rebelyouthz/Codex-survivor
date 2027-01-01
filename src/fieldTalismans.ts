import type { Five } from './fieldPaths.ts'
import type { PathId } from './refinement.ts'
import type { Enemy } from './combat.ts'

export const rites = {
  earthdrum: { name: 'Earth Drum', tint: '#ff8060', ticks: 1, recharge: 12 },
  greenward: { name: 'Green Ward', tint: '#81ebb3', ticks: 1, recharge: 17 },
  nightglass: { name: 'Nightglass', tint: '#cba3ff', ticks: 1, recharge: 15 },
} as const
export type FieldRite = keyof typeof rites
export const isFieldRite = (id: string): id is FieldRite => Object.hasOwn(rites, id)
type Charm = 'hawkeye' | 'windboot' | 'luckycoin' | 'ironheart'
export const isCharm = (id: string): id is Charm => id === 'hawkeye' || id === 'windboot' || id === 'luckycoin' || id === 'ironheart'
type Paths = Partial<Record<PathId,number>>
const n = (v: number) => Number(v.toFixed(2))

export const talismanPaths = new Map<FieldRite | Charm, Five>([
  ['earthdrum', [
    ['Wide hide', 'earthdrum', '+0.45 m shock wave radius'],
    ['Bronze beater', 'keen', '+8 base damage per foe'],
    ['Heavy step', 'quake', '+1.5 m/s push against ordinary enemies'],
    ['Double beat', 'earthdrum', 'A second pulse after 0.3 s deals +25% of the first blow per pick'],
    ['Fast hands', 'quick', '−5% Earth Drum cooldown'],
  ]],
  ['greenward', [
    ['Thick bark', 'greenward', 'Absorb 6 more damage per cast'],
    ['Evergreen', 'heart', '+1 s shield duration'],
    ['Deep roots', 'block', 'Recover 3 guard on each absorbed hit'],
    ['New shoots', 'vital', 'Heal 5 HP when the shield breaks from damage'],
    ['Spring rain', 'quick', '−5% Green Ward cooldown'],
  ]],
  ['nightglass', [
    ['High moon', 'nightglass', '+0.9 m targeting range'],
    ['Obsidian', 'keen', '+5 base damage per spear'],
    ['Starburst', 'field', '+0.2 m impact radius'],
    ['Constellation', 'nightglass', '+1 falling spear'],
    ['Short night', 'quick', '−5% Nightglass cooldown'],
  ]],
  ['windboot', [
    ['Light soles', 'windboot', '+3% movement rating'],
    ['Tail feathers', 'stride', '+5% movement rating during a burst'],
    ['Long gust', 'rush', '+0.3 s burst duration'],
    ['Firm landing', 'block', 'Restore 3 guard when a burst begins'],
    ['Quick heels', 'quick', '−0.3 s moving time to trigger a burst'],
  ]],
  ['hawkeye', [
    ['Eagle lens', 'hawkeye', '+2% Hawk Eye damage'],
    ['Long sight', 'hawkeye', 'Reduce the distance requirement by 0.6 m'],
    ['Fresh prey', 'hawkeye', 'Lower the health requirement by 5 percentage points'],
    ['Dive', 'hawkeye', '+7% on qualifying headshots'],
    ['High watch', 'hawkeye', '+5% on qualifying hits against Brutes and bosses'],
  ]],
  ['luckycoin', [
    ['Four leaves', 'luckycoin', '+1 luck for XP runes, cards and chests'],
    ['Heads', 'keen', '+1 percentage point to the coin’s critical chance'],
    ['Tails', 'coins', '+1 s bonus after picking up a coin'],
    ['Gold edge', 'edge', '+2 percentage points to the bonus critical chance after collecting gold'],
    ['Mint mark', 'block', 'Recover 2 guard per manual critical hit during the gold bonus'],
  ]],
  ['ironheart', [
    ['Rivets', 'ironheart', '+4 max HP and heal 4 now'],
    ['Hot metal', 'vital', 'Heal 8 extra HP on this pick'],
    ['Tempered', 'brace', '+3 percentage points of damage resistance at low HP'],
    ['Early warning', 'heart', 'Iron Heart activates 5 percentage points earlier'],
    ['Iron ribs', 'guard', '+4 max guard and restore 4 guard now'],
  ]],
])

// Keep the tablet, action button and damage calculation on the same curves.
// Casts snapshot the numbers once so a mid-volley rank never changes a mark.
export function drum(weight: number, p?: Paths) {
  return {
    radius: 3.05 + .28 * weight + .45 * (p?.p1 ?? 0),
    damage: Math.round(30 + 9 * weight + 8 * (p?.p2 ?? 0)),
    push: 5 + .55 * weight + 1.5 * (p?.p3 ?? 0),
    echo: .25 * (p?.p4 ?? 0),
  }
}
export function leaves(weight: number, p?: Paths) {
  return {
    capacity: Math.round(11 + 5 * weight + 6 * (p?.p1 ?? 0)),
    ticks: Math.round(210 + 21 * weight + 60 * (p?.p2 ?? 0)),
    guard: 3 * (p?.p3 ?? 0),
    mend: 5 * (p?.p4 ?? 0),
  }
}
export function night(weight: number, p?: Paths) {
  return {
    range: 8 + .26 * weight + .9 * (p?.p1 ?? 0),
    damage: Math.round(17 + 5 * weight + 5 * (p?.p2 ?? 0)),
    radius: 1.5 + .08 * weight + .2 * (p?.p3 ?? 0),
    count: 2 + Math.min(3, Math.floor(weight / 2)) + (p?.p4 ?? 0),
  }
}

// Pick the nearest distinct bodies first. A lone target can draw more than
// one spear. Each marker will stay where it was placed, even if its owner dies.
export function moonTargets(hero: {x:number, y:number}, foes: readonly Enemy[], range: number, count: number,
  blocked?: (x: number, y: number, u: number, v: number) => boolean) {
  const targets: Enemy[] = []
  for (let shot = 0; shot < count; shot++) {
    let pick: Enemy | undefined
    let best = range * range
    for (const foe of foes) {
      if (!foe.active || foe.health <= 0 || targets.includes(foe)) continue
      const d = (foe.x - hero.x) ** 2 + (foe.y - hero.y) ** 2
      if (d > best || (d === best && pick && pick.id < foe.id)) continue
      if (blocked?.(hero.x, hero.y, foe.x, foe.y)) continue
      best = d
      pick = foe
    }
    if (!pick) break
    targets.push(pick)
  }
  return targets
}

export function riteMetric(id: FieldRite, weight: number, p: Paths) {
  if (id === 'earthdrum') {
    const s = drum(weight, p)
    return s.damage + ' dmg · ' + n(s.radius) + ' m' + (s.echo ? ' · ' + 100*s.echo + '% echo' : '')
  }
  if (id === 'greenward') {
    const s = leaves(weight, p)
    return s.capacity + ' shield · ' + n(s.ticks/60) + ' s'
  }
  const s = night(weight, p)
  return s.count + ' × ' + s.damage + ' dmg · ' + n(s.radius) + ' m each'
}

export function riteFacts(id: FieldRite, weight: number, p?: Paths): string[][] {
  if (id === 'earthdrum') {
    const s = drum(weight,p)
    return [['Impact', s.damage + ' base damage · ' + n(s.radius) + ' m'],
      ['Push', n(s.push) + ' m/s · bosses hold their ground'],
      ['Echo', s.echo ? n(s.damage*s.echo) + ' base damage at the same spot after 0.3 s' : 'Double beat adds a delayed strike']]
  }
  if (id === 'greenward') {
    const s = leaves(weight,p)
    return [['Shield', s.capacity + ' damage over ' + n(s.ticks/60) + ' s · replaces the previous shield'],
      ['On contact', '+' + s.guard + ' guard per absorbed hit'],
      ['On break', '+' + s.mend + ' HP · no healing on expiry']]
  }
  const s = night(weight,p)
  return [['Volley', s.count + ' spears · ' + s.damage + ' base damage each'],
    ['Reach', n(s.range) + ' m search · ' + n(s.radius) + ' m per impact'],
    ['Aim', 'Nearest visible enemies first. Spears can share a target. Marks stay on the ground.']]
}

export const windRating = (w: number, p?: Paths) => .05 * w + .03 * (p?.p1 ?? 0)
export const windBurst = (p?: Paths) => .15 + .05 * (p?.p2 ?? 0)
export const windCharge = (p?: Paths) => 240 - 18 * (p?.p5 ?? 0)
export const windTicks = (p?: Paths) => 60 + 18 * (p?.p3 ?? 0)
export const coinLuck = (w: number, p?: Paths) => 2 * w + (p?.p1 ?? 0)
export const coinTicks = (p?: Paths) => 180 + 60 * (p?.p3 ?? 0)
export const coinCrit = (w: number, p?: Paths, gold = false) =>
  .012 * w + .01 * (p?.p2 ?? 0) + (gold ? .06 + .02 * (p?.p4 ?? 0) : 0)
export const ironThreshold = (p?: Paths) => .35 + .05 * (p?.p4 ?? 0)
export const ironResist = (w: number, p?: Paths) => Math.min(.38, .025 * w + .03 * (p?.p3 ?? 0))
export const ironHP = (w: number, p?: Paths) => Math.round(8 * w) + 4 * (p?.p1 ?? 0)

const hawkReach = (p?: Paths) => 6 - .6 * (p?.p2 ?? 0)
const hawkHealth = (p?: Paths) => .9 - .05 * (p?.p3 ?? 0)
const hawkDamage = (w: number, p?: Paths) => .06 * w + .02 * (p?.p1 ?? 0)
export function hawkBonus(w: number, p: Paths|undefined, enemy: Enemy, x: number, y: number, head: boolean) {
  const d2 = (enemy.x - x) ** 2 + (enemy.y - y) ** 2
  if (d2 < hawkReach(p) ** 2 && enemy.health <= enemy.maxHealth * hawkHealth(p)) return 0
  return hawkDamage(w,p) + (head ? .07 * (p?.p4 ?? 0) : 0) +
    (enemy.kind === 'brute' || enemy.kind === 'boss' ? .05 * (p?.p5 ?? 0) : 0)
}

export function charmMetric(id: Charm, w: number, p?: Paths) {
  if (id === 'hawkeye') return '+' + n(hawkDamage(w,p)*100) + '% at ' + n(hawkReach(p)) + ' m or above ' + n(hawkHealth(p)*100) + '% HP'
  if (id === 'windboot') return '+' + n(windRating(w,p)*100) + '% speed rating · +' + n(windBurst(p)*100) + '% on burst'
  if (id === 'luckycoin') return '+' + n(coinLuck(w,p)) + ' luck · ' + n(100*coinCrit(w,p)) + '% crit roll'
  return '+' + ironHP(w,p) + ' max HP · −' + n(100*ironResist(w,p)) + '% damage at low HP'
}
export function charmFacts(id: Charm, w: number, p?: Paths): string[][] {
  if (id === 'hawkeye') return [
    ['Manual hits', '+' + n(hawkDamage(w,p)*100) + '% damage · once per hit'],
    ['Trigger', 'At least ' + n(hawkReach(p)) + ' m away or above ' + n(hawkHealth(p)*100) + '% HP'],
    ['Eligible hits', '+' + 7*(p?.p4 ?? 0) + '% headshots · +' + 5*(p?.p5 ?? 0) + '% vs Brutes and bosses'],
  ]
  if (id === 'windboot') return [
    ['Movement rating', '+' + n(windRating(w,p)*100) + '% · speed approaches 7.6 m/s'],
    ['Burst speed', '+' + n(windBurst(p)*100) + '% rating for ' + n(windTicks(p)/60) + ' s'],
    ['Trigger', 'Dash or move for ' + n(windCharge(p)/60) + ' s · +' + 3*(p?.p4 ?? 0) + ' guard'],
  ]
  if (id === 'luckycoin') return [
    ['Luck', '+' + n(coinLuck(w,p)) + ' · cards and chests use up to 20 total'],
    ['Critical roll', n(100*coinCrit(w,p)) + '% on manual hits that did not already crit'],
    ['After a coin', n(100*coinCrit(w,p,true)) + '% for ' + coinTicks(p)/60 + ' s · +' + 2*(p?.p5 ?? 0) + ' guard on crit'],
  ]
  return [['Iron Heart', '+' + ironHP(w,p) + ' max HP · +' + 4*(p?.p5 ?? 0) + ' max guard'],
    ['Resistance', n(100*ironResist(w,p)) + '% less incoming damage below ' + n(100*ironThreshold(p)) + '% HP']]
}
