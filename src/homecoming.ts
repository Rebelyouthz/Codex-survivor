import type { Building, ProgressionState, RunResult } from './progression.ts'

/** Pledges are temporary obligations, never a way to set building levels.
 * The counter opens a plot. Only the real construction and lesson clear it. */
export type Homecoming = { through: number; trained: Building[] }
export const chapters: readonly (readonly Building[])[] = [
  ['hearth', 'home'], ['stash', 'forge'], ['questboard', 'shop'], ['hatchery', 'ripperdoc'], ['observatory'],
]
export const sites = chapters.flat()

const floors = [0, 4, 6, 8, 9] as const
const floorFor = (stage: number) => floors[Math.max(0, Math.min(4, stage))] ?? 0
type Finished = (state: ProgressionState, id: Building) => boolean
export const induction = {
  stash: ['Hone your starting katana to level two. It stays sharp across runs.', 'Hone blade'],
  forge: ['Fit a Grip Wrap to your katana. Your first fitting includes parts.', 'Fit wrap'],
  shop: ['Unpack the first shipment of smelting ore.', 'Get 3 ore'],
  questboard: ['Decode the first signal. Add its power to future draws.', 'Decode'],
  hatchery: ['Warm the nest to hatch one egg or tend an occupied pen.', 'Warm nest'],
  ripperdoc: ['Test the implant circuit and salvage three lengths of wire.', 'Test circuit'],
  observatory: ['Focus the lens. Collect two essence for your cards.', 'Focus lens'],
} satisfies Partial<Record<Building, [string, string]>>

export function trained(state: ProgressionState, site: Building) {
  switch (site) {
    case 'hearth': return state.claimed.includes('hearth')
    case 'home': return state.hero.skills.length > 0 || Object.values(state.hero.attributes).some(Boolean) ||
      (!state.hero.skillPoints && !state.hero.attributePoints && state.workshop.visited.includes('home'))
    case 'forge': return state.workshop.calibrated
    case 'questboard': return !!state.research.length
    default: return state.workshop.homecoming?.trained.includes(site) ?? false
  }
}

/** The next site is always recomputed. Never trust a cached HUD or a saved "ready" bit. */
export function dueSite(s: ProgressionState, finished: Finished) {
  const plan = s.workshop.homecoming
  if (!plan) return
  for (let i = 0; i < plan.through; i++) {
    const site = sites[i]!
    if (!finished(s, site) || !trained(s, site)) return site
  }
}

function started(s: ProgressionState) {
  let through = 0
  for (let i = 0; i < sites.length; i++) if (s.buildings[sites[i]!]) through = i + 1
  return through
}

export function resumePlan(s: ProgressionState, prior: Homecoming | undefined, finished: Finished) {
  // Honour grandfathered workrooms. Unfinished foundations must still be finished.
  const visited = prior?.trained ?? s.workshop.visited
  const through = Math.max(2, prior?.through ?? 0, started(s), floorFor(s.unlockedStage - 1),
    floorFor(s.campaign.cleared.liv))
  s.workshop.homecoming = {
    through: Math.min(sites.length, through),
    trained: sites.filter(site => visited.includes(site) && finished(s, site)),
  }
}

/** First homecoming teaches the fire and the cabin together. Subsequent
 * defeats open one plot. Early chapter wins catch up to the story in order.
 * No second plot for reloading, abandoning a run or revisiting the camp. */
export function planReturn(s: ProgressionState, result: RunResult, settled: boolean, finished: Finished) {
  const { activity, run, outcome, passage } = result
  if (!activity || !run || !result.id || passage || run.mode !== 'map' + (result.stage ?? 1)) return
  if (!settled && !(outcome === 'death' && (activity.contact || run.kills > 0) && activity.seconds >= 20)) return
  const previous = s.workshop.homecoming
  const next = previous && !dueSite(s, finished) ? previous.through + 1 : previous?.through ?? 2
  resumePlan(s, { through: Math.max(next, outcome === 'victory' ? floorFor(result.stage ?? 1) : 0),
    trained: previous?.trained ?? s.workshop.visited }, finished)
}

export function syncChapter(s: ProgressionState, finished: Finished) {
  if (!s.workshop.homecoming) return
  const open = chapters.findIndex(pair => pair.some(site => !finished(s, site) || !trained(s, site)))
  s.workshop.chapter = open < 0 ? chapters.length : open
}
