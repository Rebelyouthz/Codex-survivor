import type { CardChoice, CombatSim } from './combat.ts'
import type { PathId } from './refinement.ts'

const visible = 4
type Preference = { first?: PathId; excluded: PathId[] }

// Paths such as p1 have a different meaning on each card. Keep these out of the
// profile, and let them expire with the run even when a new run reuses its seed.
const runs = new WeakMap<CombatSim, Map<string, Preference>>()

function pool(run: CombatSim, card: CardChoice, all = run.optionsFor(card, true)) {
  const preference = runs.get(run)?.get(card.id)
  if (!preference?.excluded.length) return all
  const allowed = all.filter((p) => !preference.excluded.includes(p.id))
  // A later rank may cap the last available path or remove a conditional
  // benefit. Allow one legal fallback without reviving any capped paths.
  return allowed.length ? allowed : all.slice(0, 1)
}

/** Recheck eligibility at commit, including health, charge, rank and exclusions. */
export function pathAllowed(run: CombatSim, card: CardChoice, id: PathId) {
  return pool(run, card).some((p) => p.id === id)
}

function orderedPaths(run: CombatSim, card: CardChoice) {
  const all = run.optionsFor(card, true)
  if (!all.length) return all
  const first = runs.get(run)?.get(card.id)?.first
  // Keep the seeded suggestions, including Lightning milestones. Rotate
  // the rest by rank before applying exclusions so a swap only removes one
  // item. No preview or reset consumes random numbers.
  const seeded = card.kind === 'manual' || card.kind === 'power' ? run.optionsFor(card).map((p) => p.id) : []
  const reserve = all.map((p) => p.id).filter((id) => !seeded.includes(id))
  const offset = Math.max(0, card.nextLevel - 2) % (reserve.length || 1)
  const order = [first, ...seeded, ...reserve.slice(offset), ...reserve.slice(0, offset)]
  return pool(run, card, all).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id))
}

/** Automatic chest upgrades keep the original tie-breaker, even when the hand
 * rotates its four recommendations. Never discard an invested fifth path. */
export function rewardPaths(run: CombatSim, card: CardChoice) {
  const preferred = runs.get(run)?.get(card.id)
  if (!preferred) return run.optionsFor(card)
  return orderedPaths(run, card)
}

/** Rebuild this snapshot after an edit. Only a live, visible offer is editable. */
export function pathMenu(run: CombatSim, card: CardChoice) {
  const paths = orderedPaths(run, card)
  const preference = runs.get(run)?.get(card.id)
  const canExclude = paths.length > visible
  const first = paths.find((p) => p.id === preference?.first)?.id

  function save(next?: Preference) {
    if (run.status !== 'cards' || !run.cardChoices.includes(card)) return false
    const cards = runs.get(run) ?? new Map<string, Preference>()
    if (cards.get(card.id) !== preference) return false
    if (next?.first || next?.excluded.length) {
      cards.set(card.id, next)
      runs.set(run, cards)
    } else cards.delete(card.id)
    return true
  }

  function shown(id: PathId) {
    return paths.slice(0, visible).some((p) => p.id === id)
  }

  return {
    options: paths.slice(0, visible),
    remaining: paths.slice(visible),
    first,
    canExclude,
    changed: !!preference,
    prioritize(id: PathId) {
      if (!shown(id)) return false
      return save({
        first: first === id ? undefined : id,
        excluded: preference?.excluded.filter((other) => other !== id) ?? [],
      })
    },
    exclude(id: PathId) {
      if (!canExclude || !shown(id)) return false
      return save({
        first: preference?.first === id ? undefined : preference?.first,
        excluded: [...(preference?.excluded ?? []), id],
      })
    },
    reset: () => save(),
  }
}
