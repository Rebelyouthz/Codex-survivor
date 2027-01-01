import { induction } from './homecoming.ts'
import { itinerary, lessons, lesson, phases } from './workshop.ts'
import { looseWrap, purpose } from './coach.ts'
import { LANDING, type TimberImpact } from './timber.ts'
import { ITEMS, BUILDINGS, contracts, type Progression, type Resource, type Building } from './progression.ts'
import { doorstep } from './campLayout.ts'
import { eliasScene } from './campPeople.ts'
import { CAMP_GROUND, groundKey, millSite, type MillChoice } from './campFinds.ts'
import { REGROW, TOUGH } from './goods.ts'

export const deposits = {
  goldOre: { label: 'Gold Vein', name: 'gold ore', amount: 1, hits: 5, color: 0xffcc36 },
  wood: { label: 'Pine', name: 'wood', amount: 6, hits: 4, color: 0xb1e897 },
  stone: { label: 'Limestone', name: 'stone', amount: 5, hits: 3, color: 0xe9e3ce },
  ore: { label: 'Iron ore', name: 'ore', amount: 4, hits: 4, color: 0xffae5f },
  scrap: { label: 'Capsule Wreck', name: 'scrap', amount: 3, hits: 3, color: 0x96d9ff },
  essence: { label: 'Echo Shard', name: 'essence', amount: 2, hits: 4, color: 0xd19aff },
}
// Work and entry points sit on each doorstep, facing the fire at the centre of the camp.
export const sites: Record<Building, [number, number]> = {
  hearth: doorstep('hearth'),
  home: doorstep('home'),
  forge: doorstep('forge'),
  shop: doorstep('shop'),
  questboard: doorstep('questboard'),
  stash: doorstep('stash'),
  observatory: doorstep('observatory'),
  hatchery: doorstep('hatchery'),
  ripperdoc: doorstep('ripperdoc'),
}
type Point = { x: number; y: number }
export type FieldNode = Point & {
  kind: Resource | Building
  progress: number
  hits: number
  cooldown: number
  yaw: number
  pulse: number
  integrity?: number
  fallAge?: number
}
const depositKey = (n: FieldNode) => groundKey(n.kind, n.x, n.y)
export function isResource(n: FieldNode): n is FieldNode & { kind: Resource } {
  return Object.hasOwn(deposits, n.kind)
}
/** The line in a finished house's circle: today's errand when it is here, otherwise what the house is for. */
export function houseLine(goal: Goal, n: FieldNode) {
  return goal.node === n ? goal.title : purpose[n.kind as Building]
}
type Cost = Partial<Record<Resource, number>>
function shortfalls(stock: Progression, cost: Cost) {
  return (Object.keys(cost) as Resource[]).filter((k) => stock.state.resources[k] < cost[k]!)
}

/** A level-two weapon opens the relay, but only a real fitting opens the
 * next pair of buildings. Teach the route which earns both milestones. */
export function firstFitting(game: Progression) {
  const state = game.state
  if (state.workshop.calibrated || state.buildings.forge !== BUILDINGS.forge.phases.length) return
  if (game.gripRepair) return { step: 'repair', line: 'Forge · Fit Grip Wrap · Free repair' } as const
  if (looseWrap(state)) return { step: 'fit', line: 'Gear → Mods · Fit Grip Wrap on Katana' } as const
  if (!state.workshop.parts) {
    if (!state.claimed.includes('forge'))
      return { step: 'claim', line: 'Hearth · Claim “' + contracts.forge.title + '” for a Grip Wrap part' } as const
    return { step: 'trip', line: 'Next expedition · Bring back 1 precision part for a Grip Wrap' } as const
  }
  const cost = ITEMS.wrap.cost
  if (shortfalls(game, cost).length)
    return { step: 'gather', line: 'Gather for Grip Wrap · ' + phaseCost(game, cost) } as const
  return state.workshop.couplings
    ? { step: 'craft', line: 'Forge → Parts · Craft Grip Wrap, then fit in Gear → Mods' } as const
    : { step: 'craft', line: 'Forge → Parts · Craft Grip Wrap, then use Free repair' } as const
}

/** An earlier reward or a different unfinished house doesn't block an otherwise legal phase. */
export function buildAdvice(stock: Progression, site: Building) {
  const info = stock.buildInfo(site)
  const next = info.lock === lessons.forge && firstFitting(stock)
  const lock = next ? next.line :
    info.lock || (info.blockedBy.length ? 'Requires ' + info.blockedBy.map((k) => BUILDINGS[k].label).join(' + ') : '')
  const missing = shortfalls(stock, info.cost)
  const state = info.completed ? 'open' : lock ? 'locked' : missing.length ? 'gather' : 'next'
  return { info, lock, missing, state } as const
}

export function phaseCost(stock: Progression, cost: Cost) {
  return (Object.keys(cost) as Resource[])
    .map((k) => stock.state.resources[k] + '/' + cost[k] + ' ' + deposits[k].name)
    .join(' · ')
}
export function costText(n: FieldNode, stock: Progression) {
  if (isResource(n)) return ''
  const { lock, info } = buildAdvice(stock, n.kind as Building)
  return lock || phaseCost(stock, info.cost)
}
export class FieldWork {
  readonly nodes: FieldNode[] = []
  readonly camp: boolean
  private plots?: FieldNode[]
  // The scene, both maps, the proximity prompt and the use button all read
  // this list. Preserve node identity across roster changes (held work,
  // harvested trees and pinned deposits must not be reset).
  revealPlots(game: Progression) {
    if (!this.camp) return false
    this.plots ??= this.nodes.filter(n => !isResource(n))
    const due = game.nextDuty
    const visible = this.plots.filter(n => {
      const site = n.kind as Building
      return game.buildInfo(site).completed || site === due
    })
    const start = this.nodes.findIndex(n => !isResource(n))
    const offset = start < 0 ? this.nodes.length : start
    if (offset + visible.length === this.nodes.length && visible.every((n, i) => this.nodes[offset + i] === n)) return false
    this.nodes.splice(offset, this.nodes.length - offset, ...visible)
    return true
  }
  private harvest?: { sortie: number; kind: MillChoice; node?: FieldNode }
  millDelivery({ sorties, millReady }: Progression['state']['workshop']) {
    if (!this.camp || !millReady) return
    if (this.harvest?.sortie !== sorties || this.harvest.kind !== millReady) {
      const key = millSite(sorties, millReady)
      this.harvest = {
        sortie: sorties,
        kind: millReady,
        node: this.nodes.find((n) => n.kind === millReady && depositKey(n) === key),
      }
    }
    const node = this.harvest.node
    return node && !node.cooldown && isResource(node) ? node : undefined
  }

  /** Out on a map, whatever breaks throws its worth on the ground for Liv to pick up. */
  spill?: (kind: Resource, amount: number, x: number, y: number, dx: number, dy: number) => void
  constructor(camp: boolean, phase = 0, depleted: readonly string[] = []) {
    this.camp = camp
    const add = (kind: FieldNode['kind'], x: number, y: number) => {
      this.nodes.push({
        kind,
        x,
        y,
        hits: Object.hasOwn(deposits, kind) ? deposits[kind as Resource].hits : 3,
        progress: 0,
        cooldown: 0,
        yaw: 0,
        pulse: 0,
      })
    }
    const layout: readonly (readonly [Resource, number, number])[] = camp
      ? CAMP_GROUND
      : [
          ['wood', -3.9, 1.9],
          ['stone', 3.3, -2.3],
          ['ore', -1, -5.1],
          ['scrap', 3.1, 4.1],
          ['essence', -9, 3.6],
          ['wood', 11, 0],
          ['stone', -11, -9],
          ['ore', -11, 6],
          ['scrap', -3, -13],
          ['essence', 11, -8],
          ['wood', -14, 4],
          ['wood', -15, 7],
          ['wood', 14, -11],
          ['wood', -9, 14],
          ['stone', 7, 13],
          ['ore', -1, 12],
          ['essence', -18, -4],
          ['scrap', 19, 6],
          ['wood', 16, 15],
          ['ore', -16, -16],
          ['scrap', -4, 20],
          ['wood', 4, -19],
          ['stone', -22, 5],
          ['wood', 20, -3],
          ['ore', 0, -23],
        ]
    if (!camp && phase) {
      // A few clusters along the three routes, with open space for dodging.
      const paths: [Resource, number, number][][] = [
        [
          ['wood', -6, -1],
          ['stone', -9, -6],
          ['ore', -10, -13],
          ['scrap', -3, -17],
          ['essence', 11, -20],
          ['wood', 16, -9],
          ['wood', -18, 8],
          ['scrap', 25, 8],
          ['stone', 6, 18],
          ['ore', -27, -9],
          ['wood', -22, -18],
          ['essence', 26, -18],
          ['wood', 13, 27],
        ],
        [
          ['wood', 20, -17],
          ['ore', 23, -8],
          ['stone', 19, 3],
          ['scrap', 17, 12],
          ['essence', 6, 17],
          ['wood', -11, 19],
          ['stone', -23, 13],
          ['ore', -19, -12],
          ['wood', 6, -8],
          ['wood', -28, 8],
          ['ore', 29, 15],
          ['scrap', -6, 29],
        ],
        [
          ['stone', -14, 13],
          ['wood', -9, 6],
          ['scrap', -8, -4],
          ['ore', -14, -15],
          ['essence', -4, -23],
          ['wood', 14, -17],
          ['ore', 16, 8],
          ['stone', 24, 16],
          ['scrap', 7, 22],
          ['wood', -26, -11],
          ['wood', 30, -3],
          ['essence', 13, 30],
        ],
      ]
      for (const row of paths[phase - 1]) add(...row)
    } else for (const entry of layout) add(...entry)
    if (camp)
      for (const n of this.nodes) {
        if (!depleted.includes(depositKey(n))) continue
        n.cooldown = Infinity
        n.progress = n.hits
        if (n.kind === 'wood') n.fallAge = 4
      }
    if (camp) for (const key of Object.keys(sites) as Building[]) add(key, ...sites[key])
  }

  update(dt: number) {
    for (const n of this.nodes) {
      n.pulse = Math.max(0, n.pulse - dt)
      if (n.cooldown > 0 && Number.isFinite(n.cooldown)) {
        n.cooldown = Math.max(0, n.cooldown - dt)
        if (!n.cooldown) {
          n.progress = 0
          if (isResource(n)) n.hits = deposits[n.kind].hits
          n.fallAge = undefined
          n.integrity = undefined
        }
      }
    }
  }

  /** Break one real mineral seam. This uses the same depletion, drops and respawn as a weapon hit. */
  resonate(x: number, y: number, range: number) {
    if (this.camp || !this.spill) return
    let best: FieldNode | undefined,
      d2 = range * range
    for (const n of this.nodes) {
      if (n.cooldown || n.fallAge !== undefined || (n.kind !== 'stone' && n.kind !== 'ore')) continue
      const d = (x - n.x) ** 2 + (y - n.y) ** 2
      if (d < d2 || (!best && d === d2)) {
        best = n
        d2 = d
      }
    }
    if (best && this.strike(best, best.x - x, best.y - y, Math.max(TOUGH.stone, TOUGH.ore)) === 'broken') return best
  }
  /** A blow or a shot. It shakes the thing, and in the field a few of them break it. */
  strike(n: FieldNode, dx: number, dy: number, power: number): 'shaken' | 'broken' | undefined {
    if (n.cooldown || n.fallAge !== undefined || !isResource(n)) return
    const shake = n.pulse <= 0.1
    if (shake) {
      n.pulse = 0.23
      n.yaw = Math.atan2(dx, dy)
    }
    if (n.kind === 'wood' || this.spill) {
      n.integrity = (n.integrity ?? TOUGH[n.kind]) - power
      if (n.integrity <= 0) {
        this.fell(n, dx, dy)
        return 'broken'
      }
    }
    return shake ? 'shaken' : undefined
  }
  /** Every thing within a cut or a blast takes the blow. `struck` hears of each one that felt it. */
  sweep(
    x: number,
    y: number,
    reach: number,
    aimX: number,
    aimY: number,
    minDot: number,
    power: number,
    struck: (n: FieldNode, how: 'shaken' | 'broken') => void,
  ) {
    for (const n of this.nodes) {
      if (n.cooldown > 0 || !isResource(n)) continue
      const dx = n.x - x,
        dy = n.y - y,
        d = Math.hypot(dx, dy)
      if (d > reach + 0.5 || (minDot > -1 && dx * aimX + dy * aimY < d * minDot)) continue
      const how = this.strike(n, d > 0.01 ? dx / d : aimX, d > 0.01 ? dy / d : aimY, power)
      if (how) struck(n, how)
    }
  }
  /** It gives way. A pine takes its time to come down, everything else flies apart at once. */
  private fell(n: FieldNode & { kind: Resource }, dx: number, dy: number) {
    n.integrity = 0
    if (n.kind === 'wood') {
      n.yaw = Math.atan2(dx, dy)
      n.fallAge = 0
      n.progress = 0
      n.hits = 2
      return
    }
    n.progress = n.hits
    n.cooldown = REGROW
    this.spill?.(n.kind, deposits[n.kind].amount, n.x, n.y, dx, dy)
  }

  advanceTimber(dt: number, land: TimberImpact) {
    for (const n of this.nodes) {
      if (n.fallAge === undefined || n.fallAge > 3.1) continue
      const previous = n.fallAge
      n.fallAge += dt
      if (previous >= LANDING || n.fallAge < LANDING) continue
      const dx = Math.sin(n.yaw),
        dy = Math.cos(n.yaw)
      land(n.x, n.y, dx, dy, 3.45)
      if (!this.spill || n.cooldown) continue
      // The trunk splits where it lands: a log at the foot, one in the middle, one by the crown.
      n.progress = n.hits
      n.cooldown = REGROW
      for (const along of [0.7, 1.7, 2.7])
        this.spill('wood', deposits.wood.amount / 3, n.x + dx * along, n.y + dy * along, dx, dy)
    }
  }

  /** Earliest point on the moving segment. No damage or loot is awarded by a trace. */
  contact(x: number, y: number, x1: number, y1: number) {
    const dx = x1 - x,
      dy = y1 - y,
      lengthSq = dx * dx + dy * dy
    if (!lengthSq) return
    let node: FieldNode | undefined
    let fraction = Infinity
    for (const n of this.nodes) {
      if (n.cooldown > 0 || n.fallAge !== undefined || !isResource(n)) continue
      const rx = x - n.x,
        ry = y - n.y,
        r = n.kind === 'wood' ? 0.26 : n.kind === 'scrap' ? 0.48 : 0.73
      const c = rx * rx + ry * ry - r * r,
        b = rx * dx + ry * dy
      if (b >= 0 || c <= 0) continue
      const h = b * b - lengthSq * c
      if (h < 0) continue
      const t = (-b - Math.sqrt(h)) / lengthSq
      if (t >= 0 && t <= 1 && t < fraction) {
        node = n
        fraction = t
      }
    }
    if (node) return { node, fraction }
  }

  nearest(p: Point, range = 2.05) {
    let found: FieldNode | undefined
    for (const n of this.nodes) {
      if (n.cooldown > 0) continue
      const d = Math.hypot(n.x - p.x, n.y - p.y)
      if (d < range) {
        range = d
        found = n
      }
    }
    return found
  }

  canWork(n: FieldNode, stock: Progression) {
    if (n.cooldown > 0 || (n.fallAge !== undefined && n.fallAge < LANDING)) return false
    if (isResource(n)) return true
    if (!this.camp) return false
    return buildAdvice(stock, n.kind as Building).state === 'next'
  }

  work(n: FieldNode, p: Point, dt: number, stock: Progression) {
    if (!this.nodes.includes(n) || !this.canWork(n, stock) || Math.hypot(n.x - p.x, n.y - p.y) > 2.05 || !(dt > 0))
      return false
    const before = Math.floor(n.progress)
    n.progress += Math.min(dt, 0.09) / 0.42
    if (Math.floor(n.progress) === before) return true
    if (n.fallAge === undefined) n.yaw = Math.atan2(n.x - p.x, n.y - p.y)
    n.pulse = 0.26
    if (n.progress >= n.hits) {
      if (isResource(n)) {
        if (this.spill) {
          this.fell(n, n.x - p.x, n.y - p.y)
          return true
        }
        const d = deposits[n.kind]
        // Leave the final stroke retryable if the storage write throws.
        n.progress = n.hits - 1
        if (!stock.gather(n.kind, d.amount, this.camp ? depositKey(n) : undefined)) {
          n.cooldown = Infinity
          return false
        }
        if (n.kind === 'wood') n.fallAge = n.fallAge === undefined ? 0 : 2.45
        n.cooldown = this.camp ? Infinity : 75
      } else {
        // The doorstep stays in nearest() through every course. Keep the
        // fractional part of the last stroke to avoid a hitch in Liv's swing.
        // Leave the final strike unpaid and retryable on any rejected save.
        const site = n.kind as Building
        const carry = n.progress - n.hits
        n.progress = n.hits - 1
        if (!stock.build(site)) return false
        n.progress = stock.state.buildings[site] === BUILDINGS[site].phases.length ? 0 : carry
        return true
      }
      n.progress = n.hits
    }
    return true
  }
}

export const projects: Building[] = itinerary
export type Goal = { project?: Building; chapter: string; title: string; node?: FieldNode; trader?: boolean; claim?: boolean; elias?: boolean }
export function campGoal(stock: Progression, field: FieldWork, p: Point, tracked?: Building, pin?: FieldNode): Goal {
  const hearth = field.nodes.find((n) => n.kind === 'hearth')
  function supplies(cost: Cost, chapter: string, needed = shortfalls(stock, cost)): Goal | undefined {
    if (!needed.length) return
    // Keep the phase's material order, but use another missing material before sending Liv away.
    const distance = (n: FieldNode) => (n.x - p.x) ** 2 + (n.y - p.y) ** 2
    let node: (FieldNode & { kind: Resource }) | undefined
    for (const n of field.nodes) {
      if (!Number.isFinite(n.cooldown) || !isResource(n) || !needed.includes(n.kind)) continue
      if (node) {
        const order = n.cooldown - node.cooldown || needed.indexOf(n.kind) - needed.indexOf(node.kind)
        // Walking across a bisector must not change the pin. A tapped-out
        // deposit, satisfied cost or higher priority material still supersedes it.
        if (order > 0 || (!order && (node === pin || (n !== pin && distance(n) >= distance(node))))) continue
      }
      node = n
    }
    const missing = node?.kind ?? needed[0]
    if (!node)
      return {
        chapter: 'NEXT EXPEDITION',
        title:
          'Deploy · bring home ' +
          ((cost[missing] ?? 0) - stock.state.resources[missing]) +
          ' more ' +
          deposits[missing].name,
      }
    const action =
      missing === 'wood'
        ? node.fallAge === undefined
          ? 'Fell a pine'
          : 'Split the logs'
        : missing === 'scrap'
          ? 'Salvage scrap'
          : 'Mine ' + deposits[missing].name
    return { chapter, title: action + ' · ' + stock.state.resources[missing] + '/' + cost[missing], node }
  }
  function buildGoal(site: Building, advice: ReturnType<typeof buildAdvice>, chapter: string): Goal {
    const { info, lock, missing } = advice
    if (lock) return { chapter: lock.startsWith('Deploy') ? 'NEXT EXPEDITION' : chapter, title: lock }
    const goal = supplies(info.cost, chapter, missing) ?? {
      chapter,
      title: info.next!,
      node: field.nodes.find((n) => n.kind === site),
    }
    return goal.node ? { ...goal, project: site } : goal
  }
  const state = stock.state
  const pair = phases[state.workshop.chapter]
  const due = stock.nextDuty
  if (due) {
    const advice = buildAdvice(stock, due)
    const label = BUILDINGS[due].label
    if (!advice.info.completed) return buildGoal(due, advice, 'BUILD · ' + label.toUpperCase())
    if (due === 'home' || due === 'hearth') return completedGoal(due, label, true)!
    return {
      chapter: 'FIRST USE · ' + label.toUpperCase(), title: label + ' · ' + induction[due][1],
      node: field.nodes.find(n => n.kind === due),
    }
  }
  // An early return can precede the very first building contract. In
  // that case the filtered camp has no hearth and no marker to follow.
  if (field.camp && !hearth && !state.workshop.homecoming)
    return { chapter: 'NEXT EXPEDITION', title: 'Choose your expedition' }
  if (state.workshop.homecoming && !tracked) {
    const scene = eliasScene(state.memories)
    if (scene) return { chapter: 'A SECOND HEARTBEAT',
      title: scene === 'elias-home' ? 'Meet Elias by the fire' : 'Elias · Reinforce your suit', elias: true }
    return { chapter: 'NEXT EXPEDITION', title: 'Ready · Choose your expedition' }
  }
  // Keep the requested house pinned. The project on the HUD must instead
  // price the phase Liv can actually work on, e.g. Hearth before Cabin.
  if (tracked) {
    let site = tracked
    const chapter = 'TRACKED · ' + BUILDINGS[tracked].label.toUpperCase()
    // Bound the walk even on legacy saves with inconsistent chapter locks.
    for (let hop = 0; hop < projects.length; hop++) {
      const advice = buildAdvice(stock, site)
      if (advice.info.completed) break
      if (!advice.lock) return buildGoal(site, advice, chapter)
      // Workshop gates ask for construction, then first visits, then a
      // sortie. A started building can still have a direct prerequisite.
      const prerequisite = advice.info.lock
        ? pair?.find(id => state.buildings[id] < BUILDINGS[id].phases.length)
        : advice.info.blockedBy[0]
      if (prerequisite) {
        site = prerequisite
        continue
      }
      const visit = pair?.find(id => !lesson(state, id))
      return (visit && completedGoal(visit, chapter, true)) ?? buildGoal(site, advice, chapter)
    }
  }
  const scene = eliasScene(state.memories)
  if (scene) return {
    chapter: 'A SECOND HEARTBEAT',
    title: scene === 'elias-home' ? 'Meet Elias by the fire' : 'Elias · Reinforce your suit',
    elias: true,
  }
  for (const [index, site] of projects.entries()) {
    const advice = buildAdvice(stock, site)
    const { info } = advice
    const chapter = 'BUILD QUEST 0' + (index + 1) + ' · ' + info.label.toUpperCase()
    if (!info.completed) {
      // Older camps can have a later phase in progress while an earlier project is gated.
      if (advice.lock) {
        for (let i = index + 1; i < projects.length; i++) {
          const other = buildAdvice(stock, projects[i])
          if (!other.info.completed && !other.lock)
            return buildGoal(projects[i], other, 'BUILD QUEST 0' + (i + 1) + ' · ' + other.info.label.toUpperCase())
        }
      }
      return buildGoal(site, advice, chapter)
    }
    const next = completedGoal(site, chapter)
    if (next) return next
  }
  function completedGoal(site: Building, chapter: string, required = false): Goal | undefined {
    // The Hearth contract unlocks the first chapter. Other claims can wait
    // during a tracked build unless the Forge contract supplies the part.
    if (
      (site === 'hearth' || site === 'home' || site === 'forge' || site === 'questboard') &&
      !state.claimed.includes(site) &&
      (!required || site === 'hearth' ||
        (site === 'forge' && !state.workshop.parts && !stock.gripRepair && !looseWrap(state)))
    ) {
      const title = required ? 'Hearth · Claim “' + contracts[site].title + '”' : 'Claim your reward at the hearth'
      return { chapter, title, node: hearth, claim: true }
    }
    if (pair?.includes(site) && !lesson(state, site)) {
      if (site === 'forge') {
        if (stock.gripRepair)
          return {
            chapter: 'FIRST FIT · FORGE',
            title: 'Fit your Grip Wrap for free',
            node: field.nodes.find((n) => n.kind === 'forge'),
          }
        if (looseWrap(state)) {
          return {
            chapter: 'FIRST FIT · GEAR & INVENTORY',
            title: 'Mods · Katana → Wrap → Fit',
            node: field.nodes.find((n) => n.kind === 'stash'),
          }
        }
        if (!state.workshop.parts) return { chapter: 'NEXT EXPEDITION', title: 'Return from an expedition for parts' }
        const missing = supplies(ITEMS.wrap.cost, chapter)
        if (missing) return missing
      }
      if (site === 'questboard' && !state.research.length) {
        const missing = supplies({ essence: 3 }, chapter)
        if (missing) return missing
      }
      let title = lessons[site]
      if (site === 'home') {
        const { attributePoints, skillPoints } = state.hero
        if (!attributePoints) title = skillPoints ? 'Cabin · Learn a skill' : 'Cabin · Review your stats'
        else if (!skillPoints) title = 'Cabin · Spend an attribute point'
      }
      return {
        chapter: 'FIRST VISIT · ' + BUILDINGS[site].label.toUpperCase(),
        title,
        node: field.nodes.find((n) => n.kind === site),
      }
    }
  }
  if (!state.memories.includes('trader'))
    return { chapter: 'SIDE QUEST · WEST', title: 'Find Inez the wanderer', trader: true }
  if (!state.memories.includes('mined-gold')) {
    const vein = field.nodes.find(n => n.kind === 'goldOre' && !n.cooldown)
    if (vein) return { chapter: 'SIDE QUEST · GOLD', title: 'Search the northeastern quarry', node: vein }
  }
  // The Mission House decodes cards. The bronze dial actually starts a trip.
  return { chapter: 'NEXT EXPEDITION', title: 'Choose an expedition' }
}
