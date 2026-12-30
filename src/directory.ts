import { canFurnish } from './homestead.ts'
import { unspentTraining } from './discipline.ts'
import { canRaise, inUse } from './bench.ts'
import { comparisonTarget } from './gearComparison.ts'
import { surgery } from './clinic.ts'
import { purpose } from './coach.ts'
import { artifactGate, utcDay } from './coffer.ts'
import { buildAdvice, phaseCost } from './field.ts'
import { contracts, gearTrio, ITEMS, petTrio, VAULT_COST } from './progression.ts'
import type { Building, Contract, Progression, ProgressionState } from './progression.ts'
import { COUPLING_COST } from './spoils.ts'
import { itinerary } from './workshop.ts'

/**
 * The camp on one page: every house in the order it is built, what it is for and what
 * waits there right now. Reading it never changes the save.
 */
export type Entry = {
  site: Building
  label: string
  /** A ready plot and a shortage are both trackable. Only a prerequisite disables the row. */
  state: ReturnType<typeof buildAdvice>['state']
  line: string
  /** What Liv can do there this moment, in a few words. */
  waiting?: string
}

const many = (count: number, one: string, more = one + 's') => count + ' ' + (count === 1 ? one : more)

/** A loose part, a free socket for it and the couplings to seat it. */
function fits({ inventory, workshop }: ProgressionState) {
  const seated = new Set(inventory.items.flatMap((item) => Object.values(item.mods)))
  return [inventory.equipped.melee, inventory.equipped.ranged, ...Object.values(inventory.holsters ?? {})].some((id) => {
    const weapon = inventory.items.find((item) => item.id === id)
    return (ITEMS[weapon?.kind ?? 'wrap'].mods ?? []).some(
      (slot) =>
        !weapon!.mods[slot] &&
        inventory.items.some(
          (part) =>
            ITEMS[part.kind].slot === slot && !seated.has(part.id) && COUPLING_COST[part.rarity] <= workshop.couplings,
        ),
    )
  })
}

function waiting(game: Progression, site: Building): string | undefined {
  const state = game.state
  const { hero, coffer, workshop, resources, clinic, coins } = state
  if (site === 'hearth') {
    const quests = (Object.keys(contracts) as Contract[]).filter(
      (id) => !state.claimed.includes(id) && game.questReady(id),
    ).length
    if (quests) return many(quests, 'reward') + ' to claim'
    const day = utcDay()
    const wheel = day > (coffer.wheel?.day ?? 0)
    if (day > coffer.day) return 'Daily chest · Day ' + (1 + (coffer.visits % 7)) + (wheel ? ' + spin' : '')
    if (wheel) return 'Lucky wheel · Free spin'
    const chests = Math.min(
      coffer.keys,
      Object.values(coffer.chests).reduce((sum, n) => sum + (n || 0), 0),
    )
    if (chests) return many(chests, 'chest') + ' to open'
    return coffer.tokens && hero.level >= artifactGate ? many(coffer.tokens, 'artifact token') : undefined
  }
  if (site === 'home') {
    const points = hero.skillPoints + hero.attributePoints
    return points ? many(points, 'point') + ' to spend' : canFurnish(game) ? 'Home project ready' : undefined
  }
  if (site === 'stash') {
    if (comparisonTarget(state)) return 'Compare gear'
    return game.buildInfo('forge').completed && fits(state) ? 'A part to fit' : undefined
  }
  if (site === 'forge') {
    const marks = unspentTraining(state.disciplines)
    if (marks) return many(marks, 'mastery point') + ' to spend'
    if (state.inventory.items.some((item) => gearTrio(state, item.id))) return 'Three alike to meld'
    const used = inUse(state)
    return state.inventory.items.some((item) => used.has(item.id) && canRaise(state, item))
      ? 'Upgrade ready'
      : undefined
  }
  if (site === 'questboard') return coins >= VAULT_COST ? 'Card draw ready' : undefined
  if (site === 'hatchery') {
    if (state.pets.some((pet) => petTrio(state.pets, pet.id))) return 'Three alike to merge'
    if (!resources.essence) return undefined
    if (state.pets.some((pet) => pet.stage === 'egg')) return 'An egg to hatch'
    return state.pets.some((pet) => pet.assignment === 'home' && pet.stage === 'juvenile')
      ? 'A companion to raise'
      : undefined
  }
  if (site === 'ripperdoc')
    return hero.implants.some((id) => {
      const rank = clinic.ranks[id]
      const cost = rank && surgery(rank)
      return cost && clinic.wire >= cost.wire && clinic.cores >= cost.cores
    })
      ? 'Implant upgrade ready'
      : undefined
  return undefined
}

export function directory(game: Progression): Entry[] {
  return itinerary.map((site) => {
    const { info, state, lock } = buildAdvice(game, site)
    const { label } = info
    if (state === 'open') return { site, label, state, line: purpose[site], waiting: waiting(game, site) }
    if (state === 'locked') return { site, label, state, line: lock }
    const action = state === 'next' ? 'Build now' : 'Find materials'
    const line = [action, info.next, phaseCost(game, info.cost)].filter(Boolean).join(' · ')
    return { site, label, state, line }
  })
}

/** How many houses have something waiting, for the badge on the camp button. */
export const errands = (game: Progression) => directory(game).filter((entry) => entry.waiting).length
