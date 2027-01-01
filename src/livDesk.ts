import { linked, links, maxRank, sealFor, sealPowered, surgery } from './clinic.ts'
import { IMPLANTS, ITEMS, isComplete, type Implant, type ProgressionState, type Resource } from './progression.ts'

export type LivRoute = {
  id: 'attributes' | 'skills' | 'equipment' | 'implants'
  title: string
  icon: string
  summary: string
  hint: string
  ready?: boolean
  implant?: Implant
}

const circuits = Object.keys(IMPLANTS) as Implant[]

/** Lead to an affordable operation, favouring the first available socket
 * and chips that will reach an unlock. Never recommend a capped part. */
function doctor(state: ProgressionState): LivRoute {
  const { clinic, resources, hero } = state
  const rank = (id: Implant) => clinic.ranks[id] ?? 0
  const ready = circuits.filter(id => {
    const n = rank(id)
    if (!n) {
      const cost = IMPLANTS[id].cost
      return clinic.wire >= 3 && (Object.keys(cost) as Resource[]).every(k => resources[k] >= cost[k]!)
    }
    const price = surgery(n)
    return n < maxRank && clinic.wire >= price.wire && clinic.cores >= price.cores
  })
  const priority = (id: Implant) => !rank(id) ? 0 : [4, 8].includes(rank(id)) ? 1 : 2
  const next = ready.sort((a, b) => priority(a) - priority(b))[0]
  const stone = sealFor(clinic.ranks, clinic.seal)
  const socket = !stone && sealPowered(clinic.ranks)
  const chains = links.filter(pair => linked(clinic.ranks, pair)).length
  const focus = next ?? hero.implants.find(id => rank(id) < maxRank) ?? hero.implants[0]
  return {
    id: 'implants', title: 'Ripperdoc', icon: focus ?? 'neural-link',
    summary: hero.implants.length + '/4 installed · ' + (stone?.name ?? chains + '/2 links'),
    hint: next ? (rank(next) ? 'Upgrade ' : 'Install ') + IMPLANTS[next].label
      : socket ? 'Choose an ancient seal'
      : hero.implants.length === 4 && hero.implants.every(id => rank(id) === maxRank)
        ? 'Tune firmware and seals' : 'Find wire and cores in chests',
    ready: !!next || socket, implant: focus,
  }
}

/** Only show destinations whose doors are open. Inventory, chip choices
 * and available points all come from the same immutable save snapshot. */
export function livRoutes(state: ProgressionState): LivRoute[] {
  const { hero, inventory } = state
  const routes: LivRoute[] = []
  if (isComplete(state, 'home')) {
    const points = (count: number) => count + (count === 1 ? ' point' : ' points')
    routes.push({
      id: 'attributes', title: 'Attributes', icon: 'attribute',
      summary: points(hero.attributePoints) + ' · Luck ' + hero.attributes.luck,
      hint: hero.attributePoints ? 'Choose a stat to raise' : 'Preview your next point',
      ready: hero.attributePoints > 0,
    }, {
      id: 'skills', title: 'Skill Tree', icon: 'skill',
      summary: points(hero.skillPoints) + ' · ' + hero.skills.length + ' learned',
      hint: hero.skillPoints ? 'Choose a new skill' : 'Review your paths',
      ready: hero.skillPoints > 0,
    })
  }
  if (isComplete(state, 'stash')) {
    const equipped = [inventory.equipped.melee, inventory.equipped.ranged]
      .map(id => inventory.items.find(item => item.id === id))
      .flatMap(item => item ? [ITEMS[item.kind].label] : [])
    routes.push({
      id: 'equipment', title: 'Equipment', icon: 'armor',
      summary: equipped.join(' · ') || 'No weapons equipped',
      hint: 'Compare gear and outfits',
    })
  }
  if (isComplete(state, 'ripperdoc')) routes.push(doctor(state))
  return routes
}
