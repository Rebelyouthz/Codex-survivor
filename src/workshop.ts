import { isConstellationWeapon } from './fieldWeapons.ts'
import { chapters, dueSite, sites, trained, type Homecoming } from './homecoming.ts'
import { isEarnedArm } from './fieldArms.ts'
import { isTrialPower } from './trialArms.ts'
import { modelIds, partModel } from './makers.ts'
import { CAMP_GROUND, campSpent, groundKey, type MillChoice } from './campFinds.ts'
import type { ProvisionId } from './provisions.ts'
import type { Implant, Building, ItemKind, ProgressionState, RunResult } from './progression.ts'
import type { Tuning } from './talents.ts'
import { isWear, SETS, WEAR } from './sets.ts'

/** Where the buried sets lie. */
export const MAPS = ['Salisbury Plain', 'the Glass Desert', 'Antarctica', 'Blåkulla'] as const

export const phases = chapters
export const itinerary = sites
export const lessons: Record<Building, string> = {
  hearth: 'Claim “A fire at the water” in Quests',
  home: 'Spend an attribute point or learn a skill',
  stash: 'Check your loadout in Gear & Inventory',
  forge: 'Forge a Grip Wrap and fit it in Gear → Mods',
  questboard: 'Decode a signal card',
  shop: 'Inspect the Trading Post offers',
  hatchery: 'Inspect the nursery',
  ripperdoc: 'Inspect the Implant Clinic',
  observatory: 'Inspect your cards at the Star lens',
}
export const ammoPaths = {
  hollow: ['Hollow Point', 'hearth', 'Claim the Hearth contract'],
  dumdum: ['Dumdum', 'apprentice', 'Claim My First Forging'],
  armor: ['Armor-Piercing', 'tuning', 'Claim the weapon mod contract'],
  ice: ['Ice', 'cache', 'Claim Beneath the Chalk'],
  fire: ['Fire', 'hunt', 'Claim Shadows over the ring'],
  poison: ['Poison', 'archive', 'Claim A Voice in the Static'],
  electric: ['Electric', 'passage', 'Claim Over the threshold'],
} as const
export type Round = keyof typeof ammoPaths
export type Workshop = {
  homecoming?: Homecoming
  /** Active campaign time banked across short trips, in simulation ticks. */
  effort: { ticks: number; kills: number; contact: boolean }
  grimoire: import('./spells.ts').Grimoire
  fusion?: import('./mastery.ts').FusionId
  stations: import('./stationRanks.ts').StationRanks
  chapter: number
  visited: Building[]
  parts: number
  /** Warden couplings: what seats a part in a weapon. Found only in the field. */
  couplings: number
  alloy: number
  weave: number
  programs: Implant[]
  activePrograms: Implant[]
  sold: string[]
  /** What she has laid out to take along. It is paid for as she leaves. */
  packed: ProvisionId[]
  calibrated: boolean
  purchased: boolean
  partOrder?: CaravanPart
  reservedPart?: CaravanPart
  millOrder?: MillChoice
  millReady?: MillChoice
  sorties: number
  boxes: number
  crafted: ItemKind[]
  ammo: Round[]
  powers: Partial<Record<keyof Tuning, number>>
}
export function lesson(s: ProgressionState, id: Building) {
  if (s.workshop.homecoming) return trained(s, id)
  switch (id) {
    case 'hearth':
      return s.claimed.includes('hearth')
    case 'home':
      return s.hero.skills.length > 0 ||
        Object.values(s.hero.attributes).some(Boolean) ||
        (s.workshop.visited.includes(id) && !s.hero.skillPoints)
    case 'forge':
      return s.workshop.calibrated
    case 'questboard':
      return !!s.research.length
    default:
      return s.workshop.visited.includes(id)
  }
}
export function gate(s: ProgressionState, id: Building, finished: (s: ProgressionState, b: Building) => boolean) {
  if (s.workshop.homecoming) {
    if (finished(s, id)) return ''
    const due = dueSite(s, finished)
    if (!due) return 'Deploy · a new site opens after your next expedition'
    if (due === id) return ''
    return finished(s, due) ? lessons[due] : 'Finish the marked building first'
  }
  if (s.buildings[id] > 0) return ''
  const batch = s.workshop.chapter
  const pair = phases[batch]
  if (!pair) return ''
  for (const b of pair) {
    if (id === b) return ''
    if (!finished(s, b))
      return (
        'Build ' +
        {
          hearth: 'Hearth',
          home: 'Cabin',
          stash: 'Gear & Inventory',
          forge: 'Forge',
          questboard: 'Mission House',
          shop: 'Trading Post',
          hatchery: 'Hatchery',
          ripperdoc: 'Implant Clinic',
          observatory: 'Observatory',
        }[b] +
        ' first'
      )
  }
  for (const b of pair) if (!lesson(s, b)) return lessons[b]
  return returnHint(s.workshop)
}

export const RUN_LEVEL_XP = 12
const survivalSeconds = 20
const targetKills = 12
const targetSeconds = 45
const contactSeconds = 90
const ticksPerSecond = 60
export const effortCap = { ticks: contactSeconds * ticksPerSecond, kills: targetKills }
export const returnRules =
  `Finish a map objective or win. Short trips add up · ${targetSeconds} active seconds with ${targetKills} kills, ` +
  `or ${contactSeconds} active seconds with combat. Endless · ${survivalSeconds} seconds or 8 kills.`

export function returnHint(w: Workshop) {
  return `Deploy · objective, ${activityGoals(w).join(', or ')}`
}

export function activityGoals({ effort }: Workshop) {
  const seconds = Math.floor(effort.ticks / ticksPerSecond)
  const active = `${Math.min(seconds, targetSeconds)}/${targetSeconds}s active + ${effort.kills}/${targetKills} kills`
  const combat = `${seconds}/${contactSeconds}s active + combat${effort.contact ? ' ✓' : ''}`
  return [active, combat]
}

// Update the campaign meter in the same transaction as the receipt. One
// long run pays once. A failed write cannot consume the meter.
export function campaignBonus(s: ProgressionState, r: RunResult) {
  const { activity, run } = r
  if (!run) return true
  // Trials and dives have no activity sample. A hit can score before the
  // first kill, and Liv can die before landing a hit herself.
  if (run.mode === 'quick' || run.mode === 'endless') {
    return (
      r.outcome === 'victory' || !!r.fieldGoal || (r.outcome === 'death' && run.time > 0) ||
      run.time >= survivalSeconds || run.score > 0 || run.kills > 0 || run.level > 1
    )
  }
  // Older callers had no activity samples. Even then an immediate withdrawal
  // cannot qualify for free level-one XP.
  if (!activity) return r.outcome !== 'extract' || !!r.fieldGoal || run.kills > 0 || run.time > 0
  const { effort, sorties } = s.workshop
  const seconds = Number.isFinite(activity.seconds) ? Math.max(0, activity.seconds) : 0
  const kills = Number.isSafeInteger(run.kills) ? Math.max(0, run.kills) : 0
  const fought = activity.contact === true || kills > 0
  effort.ticks = Math.min(effortCap.ticks, effort.ticks + Math.round(seconds * ticksPerSecond))
  effort.kills = Math.min(effortCap.kills, effort.kills + kills)
  effort.contact ||= fought
  if (
    r.outcome === 'victory' || r.fieldGoal ||
    (!sorties && r.outcome === 'death' && fought) ||
    (effort.ticks >= targetSeconds * ticksPerSecond && effort.kills >= targetKills) ||
    (effort.ticks >= effortCap.ticks && effort.contact)
  ) {
    s.workshop.effort = { ticks: 0, kills: 0, contact: false }
    return true
  }
  // An empty camp layout otherwise exposes all 22 sites before the first payout.
  if (!sorties && !s.depleted.length && !s.stats.deaths && !s.stats.extractions && !s.stats.victories)
    s.depleted = CAMP_GROUND.map((place) => groundKey(...place))
  return false
}

export function fieldReturn(
  s: ProgressionState,
  r: RunResult,
  finished: (s: ProgressionState, b: Building) => boolean,
) {
  const run = r.run
  if (
    !run ||
    !['map1', 'map2', 'map3', 'map4', 'endless'].includes(run.mode) ||
    ((!r.activity || run.mode === 'endless') && run.time < survivalSeconds && run.kills < 8 && r.outcome !== 'victory')
  )
    return
  const w = s.workshop
  w.purchased = false
  w.sold = []
  w.reservedPart = w.partOrder
  w.partOrder = undefined
  s.coins += Math.min(10, 3 + Math.floor(run.kills / 20))
  if (r.outcome === 'victory') {
    w.alloy += 2
    w.weave += 2
  } else if (w.sorties % 2 === 0) w.weave++
  else w.alloy++
  const pair = phases[w.chapter]
  if (pair?.every((b) => finished(s, b) && lesson(s, b))) w.chapter++
  w.sorties++
  w.millReady = w.sorties > 1 && (r.fieldGoal || r.outcome === 'victory') ? w.millOrder : undefined
  if (w.millReady) w.millOrder = undefined
  s.depleted = campSpent(w.sorties, w.millReady)
  w.parts += 2 + Number(run.kills >= 45) + Number(run.time >= 150) + (r.outcome === 'victory' ? 2 : 0)
  for (const id of r.powerPicks ?? []) w.powers[id] = Math.min(99, 1 + (w.powers[id] ?? 0))
}
// The training wrap is the first guaranteed recipe. Further patterns have
// deterministic sources as well as an expedition fallback for unlucky players.
const tiers: ItemKind[][] = [
  ['wrap', 'katana', 'pistol'],
  ['smg', 'boots', 'mantle', 'magazine', 'trousers'],
  ['longbow', 'guard', 'optic', 'armor', 'shotgun', 'greaves', 'sabatons'],
  ['revolver', 'barrel', 'edge', 'rifle', 'amulet', 'rings', 'ember-rune'],
  ['blunderbuss', 'sheath', 'muzzle', 'earrings', 'bands', 'seal', 'studs', 'frost-rune'],
  ['machinegun', 'prism', 'crossbow', 'flaregun'],
  ['launcher', 'frost', 'repeater'],
  ['sun', 'storm', 'chakram', 'needler'],
  ['railgun', 'slugger'],
]
export function pattern(s: ProgressionState, id: ItemKind) {
  const w = s.workshop
  // What came out of a mound is copied from the real thing: find a piece first, and the pattern is yours.
  const fromBoard = isWear(id) && (WEAR[id].set === 'Nightglass' || WEAR[id].set === 'Nacre')
  const buried = isWear(id) && (fromBoard || !!SETS[WEAR[id].set].stage)
  const spec = partModel(id)
  const constellation = isConstellationWeapon(id)
  const tier = constellation ? 9 : buried ? 4 : spec?.marks ?? tiers.findIndex((row) => row.includes(id))
  const cost = 1 + Number(tier >= 3) + Number(tier >= 5)
  const score = w.sorties + Math.min(3, w.boxes) + s.stats.victories * 2
  const material: 'weave' | 'alloy' | undefined = isWear(id)
    ? 'weave'
    : spec || ['optic', 'magazine', 'barrel', 'muzzle', 'edge', 'guard', 'sheath'].includes(id)
      ? 'alloy'
      : undefined
  const known = constellation ? s.blueprints.includes(id) :
    w.crafted.includes(id) ||
    s.blueprints.includes(id) ||
    (buried ? s.inventory.items.some((item) => item.kind === id) : score >= tier)
  return {
    cost,
    material,
    ready: known && w.parts >= cost && (!material || w[material] > 0),
    requirement: 'Precision parts · ' + cost + (material ? ' + 1 ' + materials[material] : ''),
    known,
    hint: known
      ? ''
      : constellation ? 'Constellation · Buy with Star Gems at the shop'
      : fromBoard ? 'Challenge Board · Earn this piece first'
      : buried
        ? 'Find one first · ' + MAPS[SETS[WEAR[id].set].stage! - 1]
        : 'Pattern · ' + score + '/' + tier + ' marks · expeditions, first 3 chests or Wardens (+2)',
  }
}
export function tuneGate(s: ProgressionState, id: keyof Tuning, index: 0 | 1) {
  if (isEarnedArm(id) && !s.vault.some(card => card.id === id)) return 'Break this card’s seal first'
  if (isTrialPower(id) && !s.vault.some(card => card.id === id)) return 'Claim this challenge card first'
  const w = s.workshop
  if (index && !(s.tuning[id]! & 1)) return 'Fit the first circuit first'
  const needed = index ? 3 : 1
  const used = w.powers[id] ?? 0
  if (used < needed) return 'Return with this power · ' + used + '/' + needed + ' expeditions'
  if (w.parts < index + 1) return 'Recover more parts on an expedition'
  return ''
}

export const materials = { weave: 'Anchor silk', alloy: 'Star alloy' } as const
export const specialPrice = 24

// A finite caravan consignment. Prices are in earned coins. Inventory IDs
// are resolved in Progression, never supplied by a button or a saved quote.
export const shipment = {
  wire: { price: 18, units: 3, label: 'Synapse Wire' },
  core: { price: 54, units: 1, label: 'Warden Core' },
}
const wear: ItemKind[] = [
  'boots',
  'mantle',
  'trousers',
  'armor',
  'greaves',
  'sabatons',
  'rings',
  'amulet',
  'earrings',
  'seal',
  'bands',
  'studs',
]
const parts = [
  'wrap',
  'magazine',
  'optic',
  'edge',
  'barrel',
  'guard',
  'muzzle',
  'sheath',
] as const satisfies readonly ItemKind[]
type CaravanPart = (typeof parts)[number] | (typeof modelIds)[number]
export const caravanParts = [
  'optic',
  ...modelIds.filter(id => partModel(id)!.slot === 'sight'),
  'magazine',
  ...modelIds.filter(id => partModel(id)!.slot === 'magazine'),
  'barrel',
  ...modelIds.filter(id => partModel(id)!.slot === 'barrel'),
  'muzzle',
  'edge',
  'guard',
  'sheath',
  'wrap',
] as const satisfies readonly CaravanPart[]
export function caravanPart(id: unknown): CaravanPart | undefined {
  return caravanParts.find((part) => part === id)
}
// Both the quote and the eventual sale read the ordinary rotation's price.
// A reservation redirects one part slot for one return. No bonus stock or rerolls.
function shipmentAt(n: number, request?: CaravanPart) {
  const rarity = n >= 9 && n % 3 === 0 ? ('Rare' as const) : ('Uncommon' as const)
  const price = rarity === 'Rare' ? 58 : 32
  return [
    { id: wear[n % wear.length]!, price, rarity },
    { id: request ?? parts[n % parts.length]!, price: price - 6, rarity },
  ] as const
}
export function consignment(w: Workshop) {
  return shipmentAt(w.sorties, w.reservedPart)
}
export function nextPart(w: Workshop) {
  return shipmentAt(w.sorties + 1, w.partOrder)[1]
}

export function chestPart(boxes: number, grade: number): ItemKind | undefined {
  if (grade < 2 && boxes % 3 !== 0) return
  return parts[(boxes + grade) % parts.length]
}
