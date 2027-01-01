import { talismanPaths } from './fieldTalismans.ts'
import { GRADES, type Grade } from './deal.ts'
import { expeditionPaths } from './expeditionPerks.ts'
import { sealPaths } from './sealPaths.ts'
import { traitPaths } from './traitPaths.ts'
import { oathPaths } from './oathPaths.ts'
import { groundPaths } from './groundPaths.ts'
import { arcanaPaths } from './arcana.ts'
import { packPaths } from './packPaths.ts'
import { strikePaths } from './strikePaths.ts'
import type { CardChoice } from './combat.ts'
import type { PathOption } from './refinement.ts'

// Stable path keys are scoped to a card, never to its rarity or its position in the hand.
const keys = ['p1', 'p2', 'p3', 'p4', 'p5'] as const
const colors = ['#ffc777', '#72e7cf', '#ce9eff', '#ff966f', '#84bfff']
type Perk = [title: string, icon: string, text: string]
export type Five = [Perk, Perk, Perk, Perk, Perk]

const passives = new Map<string, Five>([
  ...expeditionPaths,
  ...sealPaths,
  ...traitPaths,
  ...oathPaths,
  ...groundPaths,
  ...packPaths,
  ...talismanPaths,
  ...arcanaPaths,
  ...strikePaths,
  [
    'edge',
    [
      ['Honed steel', 'keen', '+4% base damage'],
      ['Open arc', 'katana', 'Widen regular katana sweeps by 5°'],
      ['Bodkin', 'pierce', 'Non-rocket rounds pierce one more target'],
      ['Break plate', 'execution', '+8% katana damage to Brutes'],
      ['Long grip', 'reachblade', '+0.10 m katana reach'],
    ],
  ],
  [
    'tempo',
    [
      ['Quick hands', 'quick', '+4% base attack rate'],
      ['Fast feed', 'magazine', '−3% reload time'],
      ['Quick draw', 'pistol', '−0.02 s maximum recovery on weapon swap'],
      ['Gold notch', 'focus', '+0.03 s perfect reload window, up to 95% of the reload'],
      ['Riposte', 'katana', '+5% katana attack rate'],
    ],
  ],
  [
    'stride',
    [
      ['Light feet', 'stride', '+3% speed rating'],
      ['Long step', 'dash', '+0.20 m per dash'],
      ['Second breath', 'quick', '−4% dash cooldown, minimum 0.37 s'],
      ['Slipstream', 'dodge', '+0.03 s invulnerability per dash'],
      ['Afterwind', 'rush', '+6% speed rating for 1 s after dashing'],
    ],
  ],
  [
    'vital',
    [
      ['Stout heart', 'vital', '+8 maximum HP now'],
      ['Second pulse', 'heart', 'Heal 10 extra HP now. Excess shields the next hit.'],
      ['Red sap', 'vamp', '+10% healing from pickups'],
      ['First aid', 'brace', 'Absorb 6 damage from the next hit'],
      ['Last stand', 'block', 'Take 3% less damage below 25% HP'],
    ],
  ],
  [
    'field',
    [
      ['Far reach', 'field', '+0.18 m pickup radius'],
      ['Undertow', 'rift', 'Pull loot 10% faster'],
      ['Static', 'storm', '+5% electric shot damage'],
      ['Tithe', 'scavenger', 'Gain 1 extra XP every 10 XP runes'],
      ['Finders', 'field', '+0.40 m pickup radius while below half health'],
    ],
  ],
  [
    'stock',
    [
      ['Quartermaster', 'magazine', '+5 percentage points on this and future Field Supplies refills'],
      ['Deep pockets', 'sling', '+6% reserve capacity'],
      ['Hot load', 'focus', '+5% base special attack damage'],
      ['Primer', 'electric-shot', '+1 special charge. If full or locked, add and fill 4% reserve instead.'],
      ['Salvage', 'scavenger', '+7 percentage points on ammo found after a kill'],
    ],
  ],
])

export type SlotTraining = 'common' | 'new' | 'early' | 'middle' | 'late'
type Effect = SlotTraining | 'cover' | 'step' | 'charge' | 'heal' | 'advance' | 'reserve' | 'damage' | 'health' |
  'refit' | 'magazines' | 'salvage' | 'triage' | 'balanced' | 'burst'
type Single = [...Perk, Effect]
type Singles = [Single, Single, Single, Single, Single]

function slotOptions(row: 'Manual' | 'Auto' | 'Passive', first: Single): Singles {
  return [
    first,
    ['Fresh start', 'focus', 'New ' + row.toLowerCase() + ' cards draw one grade higher, up to Epic', 'new'],
    ['First steps', 'quick', row + ' upgrades to ranks 2–3 draw one grade higher, up to Epic', 'early'],
    ['Momentum', 'rush', row + ' upgrades to ranks 4–5 draw one grade higher, up to Epic', 'middle'],
    ['Final stretch', 'execution', row + ' upgrades to ranks 6–7 draw one grade higher, up to Epic', 'late'],
  ]
}

// Promote the actual roll, so the portrait, worth and on-pick benefits all
// agree. A chest keeps its own rarity and a level-up consumes no extra rolls.
export function trainedGrade(grade: Grade, level: number, next: number, training: readonly SlotTraining[]) {
  if (!training.length || GRADES.indexOf(grade) >= GRADES.indexOf('Epic')) return grade
  const band = !level ? 'new' : next <= 3 ? 'early' : next <= 5 ? 'middle' : 'late'
  const gain = training.filter(t => t === band || (t === 'common' && grade === 'Common')).length
  return GRADES[Math.min(GRADES.indexOf('Epic'), GRADES.indexOf(grade) + gain)]
}

const heal: Single = ['Patch up', 'heart', 'Heal 6 HP. Excess shields the next hit.', 'heal']
const heart: Single = ['Iron heart', 'vital', '+3 maximum HP and heal 3 HP', 'health']
const supplies = new Map<string, Singles>([
  ['slot-manual', slotOptions('Manual', ['Deep holster', 'magazine', '+8% reserve capacity and refill that amount', 'reserve'])],
  ['slot-automatic', slotOptions('Auto', ['Open circuit', 'quick', 'Advance active automatic timers by 1 s', 'advance'])],
  ['slot-passive', slotOptions('Passive', ['Clear memory', 'focus', 'Common passive cards draw one grade higher', 'common'])],
  [
    'supply-rounds',
    [
      ['Extra pouch', 'magazine', '+6% reserve capacity and refill that amount', 'reserve'],
      ['Full crate', 'sling', '+2% reserve capacity and refill 75% instead of 50%', 'refit'],
      ['Primer', 'focus', '+1 special charge. If full or locked, add and fill 4% reserve instead.', 'charge'],
      ['Speed loader', 'magazine', 'Top up each magazine by half. Add and fill 2% reserve.', 'magazines'],
      ['Scrounger', 'scavenger', '+3 percentage points on ammo found after a kill', 'salvage'],
    ],
  ],
  [
    'supply-health',
    [
      heal,
      ['Bandage', 'block', 'Absorb 6 damage from the next hit', 'cover'],
      ['Recovery', 'dodge', '+0.25 s invulnerability when play resumes', 'step'],
      ['Triage', 'heart', 'Heal 3 extra HP and shield 3 damage. Excess healing adds to the shield.', 'triage'],
      heart,
    ],
  ],
  [
    'overdrive',
    [
      heart,
      ['Redline', 'keen', '+2% base damage this run', 'damage'],
      heal,
      ['Balance', 'vital', '+1% base damage, +1 maximum HP and heal 1 HP', 'balanced'],
      ['Overload', 'flame', 'Extend the +20% attack damage boost by 4 s', 'burst'],
    ],
  ],
])

export function fieldOptions(card: CardChoice, ranks: Partial<Record<PathOption['id'], number>>) {
  const once = supplies.get(card.id)
  const table = once ?? (card.level || card.kind === 'calling' ? passives.get(card.id) : undefined)
  if (!table) return
  const options: PathOption[] = []
  for (const [i, id] of keys.entries()) {
    const picked = once ? 0 : (ranks[id] ?? 0)
    const cap = once || card.kind === 'calling' ? 1 : 2
    if (picked >= cap) continue
    const [title, icon, text] = table[i]
    options.push({ id, title, icon, text, color: colors[i], picked, cap })
  }
  return options
}

export function fieldEffect(card: CardChoice, key: PathOption['id']) {
  const i = keys.findIndex((k) => k === key)
  return supplies.get(card.id)?.[i]?.[3]
}
