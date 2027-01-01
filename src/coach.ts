import type { Building, ProgressionState } from './progression.ts'
import { BUILDINGS, VAULT_COST } from './progression.ts'
import { COUPLING_COST } from './spoils.ts'
import { lesson } from './workshop.ts'

/** One thing to do in a house. The first of its buttons that can be pressed right now is the one that glows. */
export type Step = { text: string; buttons: string[]; done: boolean }

/** What a house is for, in one line. It also stands in the building's circle when nothing else is asked for. */
export const purpose: Record<Building, string> = {
  hearth: 'Claim quests and open chests',
  home: 'Skills, attributes and home projects',
  stash: 'Equip gear and fit mods',
  forge: 'Master weapons and craft gear',
  questboard: 'Draw new cards for your deck',
  shop: 'Trade scrap for materials',
  hatchery: 'Hatch and raise companions',
  ripperdoc: 'Install implants',
  observatory: 'Raise cards and learn spells',
}

/** Teach the fitting on the blade that will actually leave camp. */
export function gripBlade({ items, equipped }: ProgressionState['inventory']) {
  return items.find(i => i.id === equipped.melee && i.kind === 'katana') ??
    items.find(i => i.kind === 'katana')
}

/** A rare field drop may cost more than the new Forge has supplied.
 * Guide the player only to a grip they can actually fit in Gear. */
export function looseWrap({ buildings, inventory, workshop }: ProgressionState) {
  if (workshop.calibrated || !workshop.couplings || buildings.forge !== BUILDINGS.forge.phases.length) return
  const wrap = inventory.items.find(i => i.kind === 'wrap' && COUPLING_COST[i.rarity] <= workshop.couplings)
  if (wrap && gripBlade(inventory)) return wrap
}

/**
 * The first visit, one press at a time. `seen` holds the buttons pressed since the guide opened.
 * Steps the camp cannot pay for are left out, unless the building order waits for them.
 */
export function steps(state: ProgressionState, site: Building, seen: ReadonlySet<string>): Step[] {
  const pressed = (key: string) => [...seen].some((k) => k.startsWith(key))
  const { resources: bag, workshop, claimed, coins } = state
  switch (site) {
    case 'hearth':
      return [
        {
          text: 'Claim “A fire at the water”. Every quest pays here.',
          buttons: ['quest-hearth', 'tab-journal'],
          done: claimed.includes('hearth'),
        },
        { text: 'Open Camp plan to see what to build next.', buttons: ['tab-build'], done: pressed('tab-build') },
      ]
    case 'home':
      return [
        {
          text: 'Open the Skill Tree and learn one skill. You keep it for good.',
          buttons: ['tab-skills'],
          done: state.hero.skills.length > 0 || !state.hero.skillPoints,
        },
        ...(state.hero.attributePoints || pressed('attribute-')
          ? [
              {
                text: 'Spend an attribute point. Strength adds damage.',
                buttons: ['attribute-strength', 'tab-character'],
                done: pressed('attribute-'),
              },
            ]
          : []),
      ]
    case 'stash': {
      const wrap = looseWrap(state)
      if (wrap)
        return [
          {
            text: 'Fit the Grip Wrap on your katana.',
            buttons: ['bind', 'item-' + wrap.id, 'socket-wrap', 'tab-mods'],
            done: false,
          },
        ]
      if (state.memories.includes('guided-stash')) return []
      return [
        {
          text: 'Tap a slot to see everything that fits it.',
          buttons: ['slot-ranged', 'slot-melee', 'tab-arsenal'],
          done: pressed('slot-'),
        },
        { text: 'Open Weapons to compare and load ammo.', buttons: ['tab-guns'], done: pressed('tab-guns') },
        ...(state.buildings.forge === BUILDINGS.forge.phases.length
          ? [{ text: 'Open Mods. Parts from the Forge go here.', buttons: ['tab-mods'], done: pressed('tab-mods') }] : []),
      ]
    }
    case 'forge':
      return [
        {
          text: workshop.parts
            ? 'Fit your first mod to open the Mission House path.'
            : 'Bring a precision part home from an expedition.',
          buttons: workshop.parts ? ['forge-wrap', 'filter-parts', 'tab-forge'] : [],
          done:
            workshop.calibrated ||
            !!looseWrap(state) ||
            (!workshop.couplings && state.inventory.items.some(i => i.kind === 'wrap' && i.rarity === 'Common')),
        },
      ]
    case 'questboard':
      return [
        {
          text:
            bag.essence < 3
              ? 'Bring 3 essence, then decode your first signal.'
              : 'Decode a signal. It adds a power card.',
          buttons: ['discover', 'tab-vault'],
          done: state.research.length > 0,
        },
        ...(coins >= VAULT_COST || pressed('vault-draw')
          ? [
              {
                text: 'Draw a card. It can turn up on every level-up.',
                buttons: ['vault-draw', 'tab-vault'],
                done: pressed('vault-draw'),
              },
            ]
          : []),
        {
          text: 'Open Power Mods to change how a power works.',
          buttons: ['tab-circuits'],
          done: pressed('tab-circuits'),
        },
      ]
    case 'shop':
      return [
        {
          text: 'Trade scrap for the material you lack.',
          buttons: ['trade-', 'buy-', 'tab-supply'],
          done: pressed('trade-') || pressed('buy-') || bag.scrap < 3,
        },
        { text: 'Open Gear to see today’s stock.', buttons: ['tab-supply'], done: pressed('tab-supply') },
      ]
    case 'hatchery':
      return (bag.essence && !state.pets.length && !Object.keys(state.guests).length) || pressed('egg-')
        ? [{ text: 'Choose your first egg. It grows between expeditions.', buttons: ['egg-'], done: pressed('egg-') }]
        : []
    case 'ripperdoc':
      return [
        {
          text: 'Tap a socket to read what its implant does.',
          buttons: ['socket-titan-frame', 'socket-'],
          done: pressed('socket-'),
        },
      ]
    case 'observatory':
      return [
        {
          text: 'Raise a card. It then starts every expedition stronger.',
          buttons: ['etch-'],
          done: pressed('etch-') || pressed('tab-spells') || coins < 16 || bag.essence < 2,
        },
      ]
  }
}

/** Old camps know their houses already; the guide is for a first visit, or one that was left halfway. */
export function needsGuide(state: ProgressionState, site: Building) {
  if (site === 'stash' && looseWrap(state)) return true
  if (state.memories.includes('guided-' + site)) return false
  return !state.workshop.visited.includes(site) || state.memories.includes('guide-' + site) || !lesson(state, site)
}
