import { nextProject, type Room } from './homestead.ts'
import { unspentTraining } from './discipline.ts'
import { canRaise, inUse } from './bench.ts'
import { comparisonTarget } from './gearComparison.ts'
import { surgery } from './clinic.ts'
import { looseWrap, purpose } from './coach.ts'
import { artifactGate, utcDay } from './coffer.ts'
import { buildAdvice, firstFitting, phaseCost } from './field.ts'
import { BUILDINGS, contracts, gearTrio, ITEMS, petTrio, VAULT_COST } from './progression.ts'
import type { Building, Contract, Implant, Progression, ProgressionState } from './progression.ts'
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

// A camp badge is a destination, never permission to buy, claim, fit or merge.
// Resolve it again on tap so a saved item or task can never go stale.
export type HouseTarget =
  | { tab: 'coffer'; first: 'daily' | 'wheel' | 'shelf' | 'machine' }
  | { tab: 'homestead'; room: Room }
  | { tab: 'mastery' | 'skills' }
  | { tab: 'improve' | 'arsenal' | 'pets'; item: string }
  | { tab: 'mods'; base: string; item: string }
  | { tab: 'character'; implant: Implant }
type Notice = { label: string; target?: HouseTarget }

const many = (count: number, one: string, more = one + 's') => count + ' ' + (count === 1 ? one : more)

/** A loose part, a free socket for it and the couplings to seat it. */
function fitting({ inventory, workshop }: ProgressionState): HouseTarget | undefined {
  const seated = new Set(inventory.items.flatMap((item) => Object.values(item.mods)))
  for (const id of [inventory.equipped.melee, inventory.equipped.ranged, ...Object.values(inventory.holsters ?? {})]) {
    const weapon = inventory.items.find((item) => item.id === id)
    if (!weapon) continue
    for (const slot of ITEMS[weapon.kind].mods ?? []) {
      if (weapon.mods[slot]) continue
      const part = inventory.items.find((item) =>
        ITEMS[item.kind].slot === slot && !seated.has(item.id) && COUPLING_COST[item.rarity] <= workshop.couplings)
      if (part) return { tab: 'mods', base: weapon.id, item: part.id }
    }
  }
}

export function campNotice(game: Progression, site: Building): Notice | undefined {
  const state = game.state
  if (state.buildings[site] !== BUILDINGS[site].phases.length) return
  if (site === game.nextDuty) return { label: 'First use' }
  const { hero, coffer, workshop, resources, clinic, coins } = state
  if (site === 'hearth') {
    const quests = (Object.keys(contracts) as Contract[]).filter(
      (id) => !state.claimed.includes(id) && game.questReady(id),
    ).length
    if (quests) return { label: many(quests, 'reward') + ' to claim' }
    const day = utcDay()
    const wheel = day > (coffer.wheel?.day ?? 0)
    if (day > coffer.day) return {
      label: 'Daily chest · Day ' + (1 + (coffer.visits % 7)) + (wheel ? ' + spin' : ''),
      target: { tab: 'coffer', first: 'daily' },
    }
    if (wheel) return { label: 'Lucky wheel · Free spin', target: { tab: 'coffer', first: 'wheel' } }
    const chests = Math.min(
      coffer.keys,
      Object.values(coffer.chests).reduce((sum, n) => sum + (n || 0), 0),
    )
    if (chests) return { label: many(chests, 'chest', 'chests') + ' to open', target: { tab: 'coffer', first: 'shelf' } }
    if (hero.level >= artifactGate && (coffer.spin || coffer.tokens))
      return { label: coffer.spin ? 'Choose your artifact' : many(coffer.tokens, 'artifact token'), target: { tab: 'coffer', first: 'machine' } }
  }
  if (site === 'home') {
    const points = hero.skillPoints + hero.attributePoints
    if (points) return {
      label: hero.attributePoints && hero.skillPoints
        ? hero.skillPoints + ' SP · ' + many(hero.attributePoints, 'attribute')
        : many(points, 'point') + ' to spend',
      target: hero.attributePoints ? undefined : { tab: 'skills' },
    }
    const room = nextProject(game)
    if (room) return { label: 'Home project ready', target: { tab: 'homestead', room } }
  }
  if (site === 'stash') {
    // The first fitting is the lesson that opens the next pair of buildings.
    if (looseWrap(state)) return { label: 'Fit Grip Wrap' }
    const compare = comparisonTarget(state)
    if (compare) return { label: 'Compare gear', target: { tab: 'arsenal', item: compare.id } }
    const target = game.buildInfo('forge').completed && fitting(state)
    if (target) return { label: 'A part to fit', target }
  }
  if (site === 'forge') {
    const fit = firstFitting(game)
    // Let the doorway lesson open Parts. A badge targeting another tab
    // would suppress that lesson even while a tracked house waits for it.
    if (fit?.step === 'repair') return { label: 'Fit Grip Wrap · Free repair' }
    if (fit?.step === 'craft') return { label: 'Craft Grip Wrap' }
    const marks = unspentTraining(state.disciplines)
    if (marks) return { label: many(marks, 'mastery point') + ' to spend', target: { tab: 'mastery' } }
    const trio = state.inventory.items.find(item => gearTrio(state, item.id))
    if (trio) return { label: 'Three alike to meld', target: { tab: 'improve', item: trio.id } }
    const used = inUse(state)
    const upgrade = state.inventory.items.find(item => used.has(item.id) && canRaise(state, item))
    if (upgrade) return { label: 'Upgrade ready', target: { tab: 'improve', item: upgrade.id } }
  }
  if (site === 'questboard' && coins >= VAULT_COST) return { label: 'Card draw ready' }
  if (site === 'hatchery') {
    const trio = state.pets.find(pet => petTrio(state.pets, pet.id))
    if (trio) return { label: 'Three alike to merge', target: { tab: 'pets', item: trio.id } }
    if (!resources.essence) return
    const egg = state.pets.find(pet => pet.stage === 'egg')
    if (egg) return { label: 'An egg to hatch', target: { tab: 'pets', item: egg.id } }
    const young = state.pets.find(pet => pet.assignment === 'home' && pet.stage === 'juvenile')
    if (young) return { label: 'A companion to raise', target: { tab: 'pets', item: young.id } }
  }
  if (site === 'ripperdoc') {
    const implant = hero.implants.find(id => {
      const rank = clinic.ranks[id]
      const cost = rank && surgery(rank)
      return cost && clinic.wire >= cost.wire && clinic.cores >= cost.cores
    })
    if (implant) return { label: 'Implant upgrade ready', target: { tab: 'character', implant } }
  }
}

export function directory(game: Progression): Entry[] {
  return itinerary.map((site) => {
    const { info, state, lock } = buildAdvice(game, site)
    const { label } = info
    if (state === 'open') return { site, label, state, line: purpose[site], waiting: campNotice(game, site)?.label }
    if (state === 'locked') return { site, label, state, line: lock }
    const action = state === 'next' ? 'Build now' : 'Find materials'
    const line = [action, info.next, phaseCost(game, info.cost)].filter(Boolean).join(' · ')
    return { site, label, state, line }
  })
}

// Keep the full build order available. Older saves can have an operational
// house after an earlier gap, so never slice the list by workshop chapter.
export function campSections(game: Progression, tracked?: Building) {
  const houses = directory(game)
  if (game.state.workshop.homecoming) return { now: houses.filter(h => h.state !== 'locked'), future: [] }
  const now: Entry[] = [], future: Entry[] = []
  for (const house of houses) {
    if (house.state === 'locked' && house.site !== tracked) future.push(house)
    else now.push(house)
  }
  return future.length > 1 ? { now, future } : { now: houses, future: [] }
}

/** How many houses have something waiting, for the badge on the camp button. */
export const errands = (game: Progression) => directory(game).filter((entry) => entry.waiting).length
