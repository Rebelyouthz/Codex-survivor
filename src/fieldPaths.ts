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
      ['Primer', 'electric-shot', 'Gain 1 special charge now. Excess shields 4 damage.'],
      ['Salvage', 'scavenger', '+7 percentage points on ammo found after a kill'],
    ],
  ],
])

type Effect = 'cover' | 'step' | 'charge' | 'sprint' | 'heal' | 'volley' | 'advance' | 'reserve' | 'damage' | 'health'
type Single = [...Perk, Effect]
const cover: Single = ['Take cover', 'block', 'Absorb 6 damage from the next hit', 'cover']
const step: Single = ['Clear passage', 'dodge', '+0.25 s invulnerability when play resumes', 'step']
const charge: Single = ['Live wire', 'focus', 'Gain 1 special charge. Excess shields 4 damage.', 'charge']
const sprint: Single = ['Tailwind', 'stride', 'Extend the +16% speed blessing by 4 s', 'sprint']
const heal: Single = ['Patch up', 'heart', 'Heal 6 HP. Excess shields the next hit.', 'heal']
const volley: Single = ['Quick volley', 'quick', 'Extend the +15% attack rate blessing by 3 s', 'volley']
const heart: Single = ['Iron heart', 'vital', '+3 maximum HP and heal 3 HP', 'health']
const supplies = new Map<string, [Single, Single, Single, Single, Single]>([
  [
    'slot-manual',
    [
      ['Deep holster', 'magazine', '+8% reserve capacity and refill that amount', 'reserve'],
      volley,
      sprint,
      cover,
      charge,
    ],
  ],
  [
    'slot-automatic',
    [
      ['Open circuit', 'quick', 'Advance active automatic timers by 1 s and shield 3 damage', 'advance'],
      step,
      charge,
      cover,
      sprint,
    ],
  ],
  ['slot-passive', [heal, cover, step, sprint, charge]],
  [
    'supply-rounds',
    [
      ['Extra pouch', 'magazine', '+6% reserve capacity and refill that amount', 'reserve'],
      volley,
      charge,
      step,
      cover,
    ],
  ],
  ['supply-health', [heal, cover, step, sprint, heart]],
  ['overdrive', [heart, ['Redline', 'keen', '+2% base damage this run', 'damage'], cover, volley, charge]],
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
