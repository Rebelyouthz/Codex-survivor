import { isConstellationWeapon } from './fieldWeapons.ts'
import {
  ARMS, BALLISTICS, CARDS, EXTRAS, MANUALS, OVERDRIVE, RESUPPLY, SYNERGIES, VAULT,
  isField, petSlot, type CardDefinition, type CombatSim
} from './combat.ts'
import { CHALLENGES, discoveriesFor, type ProgressionState } from './progression.ts'
import { goalValue } from './medallions.ts'
import { SEALED, deedFor } from './arsenal.ts'
import { deedProgress } from './deeds.ts'
import { arcana, isArcanum, learnedCards } from './arcana.ts'
import { ALL_CALLING_CARDS, CALLINGS, CALLING_LEVEL } from './callings.ts'
import { SLOT_CARDS } from './deal.ts'
import { weapons } from './manualLoadout.ts'
import { TRIAL_ARMS } from './trialArms.ts'
import { cardType } from './cardPortrait.ts'
import { isAction } from './fieldActions.ts'
import { MAX_RANK, pathsFor } from './refinement.ts'

// Merge the real sources by stable ID. A signal, for instance, can also be found in the vault.
const entries = new Map<string, CardDefinition>()
const blade: CardDefinition = {
  id: 'katana', title: 'Red Knot', kind: 'manual', rarity: 'Rare', description: 'Reinforce your katana and equip it.'
}
const callings = CALLINGS.map(({ id, name, line }): CardDefinition => ({
  id, title: name, description: line, rarity: 'Mythical', kind: 'calling'
}))
for (const card of [blade, ...MANUALS, ...ARMS, ...CARDS, ...EXTRAS, ...BALLISTICS,
  ...VAULT, ...SEALED, ...TRIAL_ARMS, ...learnedCards, ...SYNERGIES,
  ...callings, ...ALL_CALLING_CARDS, ...SLOT_CARDS, ...RESUPPLY, OVERDRIVE]) entries.set(card.id, card)

export const catalogue: ReadonlyMap<string, CardDefinition> = entries
const vault = new Set(VAULT.map(c => c.id))
const forgeable = new Set<string>(Object.values(weapons))
const prizes = new Map(CHALLENGES.flatMap(g => g.prize.kind === 'arm' ? [[String(g.prize.id), g] as const] : []))
const callingCards = new Set(ALL_CALLING_CARDS.map(c => c.id))
const conditions: Record<string, string> = {
  'storm-tide': 'Carry Chain Lightning and Waterfall.',
  firestorm: 'Carry Rune Guard and Meteor Shower.',
  shatterpoint: 'Combine a source of cold with electric hits.',
  convergence: 'Carry three automatic powers.',
  'glass-path': 'Requires Dash.', 'cinder-step': 'Requires Dash.', hourglass: 'Requires Dash.',
  opener: 'Carry a weapon with a magazine.', 'two-breaths': 'Carry a weapon with a magazine.',
  'still-hand': 'Equip a gun with spread.', 'blade-rush': 'Carry your katana.',
  'rapid-fire': 'Carry a ranged weapon.', 'electric-shot': 'Carry physical or electric rounds.',
  'cold-front': 'Carry a weapon with a magazine.', suture: 'Carry a weapon with a magazine.',
  split: 'Carry a ranged weapon or Spinning Blades.', stock: 'Carry a ranged weapon or unlock specials.',
  conductor: 'Carry Waterfall.', windfall: 'Requires breakable scenery.',
  crossbrand: 'Carry an automatic power.', edgewatch: 'Carry a projectile weapon.',
  focus: 'Unlock special attacks.', wildspark: 'Unlock special attacks.', pierce: 'Carry a piercing weapon.',
  'supply-health': 'Requires missing health.', 'supply-rounds': 'Requires missing ammo or charge.',
}

function family(c: CardDefinition) {
  if (c.kind === 'calling') return 'Calling'
  if (c.kind === 'slot') return 'Extra slot'
  if (c === OVERDRIVE || c.id.startsWith('supply-')) return 'Reserve'
  if (callingCards.has(c.id)) return 'Calling perk'
  if (SYNERGIES.some(s => s.id === c.id)) return 'Synergy'
  if (isField(c.id)) return 'Ground'
  if (isAction(c.id)) return 'Active'
  return petSlot(c.id) ?? ({ manual: 'Manual', auto: 'Auto', environment: 'Environment', passive: 'Passive' } as const)[cardType(c)]
}

export function previewPaths(c: CardDefinition) {
  const instant = c.kind === 'calling' || c.kind === 'slot' || c === OVERDRIVE || c.id.startsWith('supply-')
  const level = instant ? 0 : 1
  return pathsFor({ ...c, level, nextLevel: level + 1 }, 0, {}, true)
}

export type Access = 'Locked' | 'Ready' | 'Unlocked' | 'Conditional' | 'Full rank'
export function catalogueView(s: ProgressionState, run?: CombatSim) {
  const owned = new Map(discoveriesFor(s).map(c => [String(c.id), c]))
  const crafted = new Set<string>(s.blueprints.map(id => weapons[id]))
  const pool = run?.fusionPool()
  const hasPet = s.pets.some(p => p.assignment === 'expedition')
  return Array.from(entries.values(), c => {
    const id = c.id
    const type = family(c)
    const goal = prizes.get(id)
    const deed = deedFor(id)
    const held = owned.get(id)
    const ingredient = pool?.ingredient(id)
    const rank = ingredient?.rank ?? 0
    const companion = petSlot(id)
    const synergy = SYNERGIES.find(q => q.id === id)
    let route = 'Part of the basic expedition deck.'
    let needs = conditions[id] ?? ''
    let status: Access = 'Unlocked'
    let meter: { text: string; ratio: number } | undefined
    if (goal) {
      // Match the journal's live meter. Only settled progress can qualify for collection.
      const have = held ? goal.target : goalValue(s, goal, run)
      const pending = !held && have === goal.target && goal.read(s) < goal.target
      route = goal.title + ' · ' + goal.task + '.'
      meter = { text: pending ? 'On return' : have + ' / ' + goal.target, ratio: have / goal.target }
      if (!held) {
        status = !pending && have === goal.target ? 'Ready' : 'Locked'
        needs = pending ? 'Return to camp to confirm progress, then claim at the Challenge Board.'
          : 'Collect this prize at the Challenge Board in camp.'
      }
    } else if (deed) {
      const progress = deedProgress(deed, held ? deed.goal : s.deeds[deed.count])
      route = 'Seal · ' + deed.text + '.'
      meter = { text: progress.value, ratio: progress.have / deed.goal }
      if (!held) status = 'Locked'
    } else if (isArcanum(id)) {
      route = 'Spell school · ' + arcana[id].requirement + '.'
      if (!held) status = 'Locked'
    } else if (synergy) {
      route = 'Learn ' + c.title.replace('Synergy · ', '') + ' in the skill tree.'
      status = s.hero.skills.some(skill => skill === synergy.skill) ? 'Conditional' : 'Locked'
    } else if (c.kind === 'slot') {
      route = 'From run level 5, fill this row while it still has room to expand.'
      status = 'Conditional'
    } else if (c.kind === 'calling' || callingCards.has(id)) {
      const calling = CALLINGS.find(t => id === t.id || id.startsWith(t.id + '-'))!
      route = 'Choose ' + calling.name + ' at expedition level ' + CALLING_LEVEL + '.'
      status = callingCards.has(id) && run?.calling === calling.id ? 'Unlocked' : 'Conditional'
    } else if (type === 'Reserve') {
      route = 'Offered as a fallback during an expedition.'
      status = 'Conditional'
    } else if (vault.has(id)) {
      route = id === 'rift' || id === 'nova'
        ? 'Decode the ' + (id === 'rift' ? 'first' : 'second') + ' signal or find this in the Card Vault.'
        : 'Draw this in the Card Vault or find it in an eligible chest.'
      // Solar Disc and Stormspire have a second source. Crafting opens
      // the school and base card without granting the vault's rarity.
      if (forgeable.has(id)) route = 'Craft at the Forge, draw in the Card Vault or find in an eligible chest.'
      if (companion) needs = 'Bring a companion with a free ' + companion.toLowerCase() + ' slot.'
      if (!held && !crafted.has(id)) status = 'Locked'
      else if (companion && !hasPet) status = 'Conditional'
    } else if (id === 'katana') {
      route = 'Learn Moon Edge in the skill tree.'
      needs = 'Take a second weapon into the fight.'
      if (!s.hero.skills.includes('keen')) status = 'Locked'
    } else if (id === 'pistol') route = 'Your first sidearm. Equip the pistol or carry only your katana.'
    else if (c.kind === 'manual' && id !== 'harpoon') {
      route = isConstellationWeapon(id) ? 'Buy with Star Gems in the shop’s Constellation collection.' : 'Unlock the weapon blueprint in camp.'
      if (!crafted.has(id) && !held) status = 'Locked'
    }

    // Only the real live deck determines temporary restrictions. Never simulate a draw or consume a roll.
    if (rank >= MAX_RANK) status = 'Full rank'
    else if (ingredient && !synergy && c.kind !== 'calling' && c.kind !== 'slot' && type !== 'Reserve' && !callingCards.has(id)) {
      const { reason } = ingredient
      if (!reason) status = 'Unlocked'
      else if (status !== 'Locked' && status !== 'Ready') {
        status = 'Conditional'
        if (reason !== 'Discovery required') needs = reason + '.'
        else if (isAction(id)) needs = 'Active cards require a main expedition.'
        if (isField(id) && run!.grounds >= run!.groundSlots && !rank && reason !== 'Banished this run') needs = 'Both ground slots are full.'
      }
    }
    const search = [c.title, id, type, route, needs, c.description].join(' ').toLowerCase()
    return { c, type, route, needs, status: status as Access, meter, held, rank, goal, search }
  })
}
export type CatalogueEntry = ReturnType<typeof catalogueView>[number]
