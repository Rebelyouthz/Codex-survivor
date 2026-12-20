import { LANDING, PINE_STRENGTH, type TimberImpact } from './timber.ts'
import { ITEMS, BUILDINGS, type Progression, type Resource, type Building } from './progression.ts'
import { doorstep } from './campLayout.ts'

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
function depositKey(n: FieldNode) {
  return n.kind + ':' + n.x + ':' + n.y
}
export function isResource(n: FieldNode): n is FieldNode & { kind: Resource } {
  return Object.hasOwn(deposits, n.kind)
}
export function costText(n: FieldNode, stock: Progression) {
  if (isResource(n)) return ''
  const info = stock.buildInfo(n.kind as Building)
  if (info.blockedBy.length) return 'Requires ' + info.blockedBy.map((k) => BUILDINGS[k].label).join(' + ')
  return (Object.keys(info.cost) as Resource[])
    .map((k) => stock.state.resources[k] + '/' + info.cost[k] + ' ' + deposits[k].name)
    .join(' · ')
}
export class FieldWork {
  readonly nodes: FieldNode[] = []
  readonly camp: boolean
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
    const layout: [Resource, number, number][] = camp
      ? [
          ['stone', -4, -13.8],
          ['wood', -12.8, 2],
          ['wood', -15, 6],
          ['wood', -19, 9],
          ['ore', -19, -2],
          ['scrap', -17, -11],
          ['wood', -12, -15],
          ['stone', -11, -9],
          ['essence', -21, 4],
          ['ore', -9, 15],
          ['stone', -4, 17],
          ['wood', -14, 17],
          ['scrap', 4, 15],
          ['wood', 10, 13],
          ['ore', 15, 8],
          ['stone', 13, 3],
          ['wood', 19, 6],
          ['scrap', 18, -3],
          ['wood', 14, -8],
          ['stone', 13, -16],
          ['ore', 8, -14],
          ['essence', 3, -17],
          ['wood', -1, -21],
          ['scrap', -8, -21],
          ['stone', 22, 4],
          ['ore', 9, 21],
          ['wood', -4, 22],
          ['goldOre', 17.5, -17],
        ]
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

  strike(n: FieldNode, dx: number, dy: number, power: number) {
    if (n.cooldown || n.fallAge !== undefined || !isResource(n)) return false
    const shake = n.pulse <= 0.1
    if (shake) {
      n.pulse = 0.23
      n.yaw = Math.atan2(dx, dy)
    }
    if (n.kind === 'wood') {
      n.integrity = (n.integrity ?? PINE_STRENGTH) - power
      if (n.integrity <= 0) {
        n.yaw = Math.atan2(dx, dy)
        n.fallAge = 0
        n.progress = 0
        n.hits = 2
        return true
      }
    }
    return shake
  }

  advanceTimber(dt: number, land: TimberImpact) {
    for (const n of this.nodes) {
      if (n.fallAge === undefined || n.fallAge > 3.1) continue
      const previous = n.fallAge
      n.fallAge += dt
      if (previous < LANDING && n.fallAge >= LANDING) land(n.x, n.y, Math.sin(n.yaw), Math.cos(n.yaw), 3.45)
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
    const info = stock.buildInfo(n.kind as Building)
    return (
      !info.completed &&
      !info.blockedBy.length &&
      (Object.keys(info.cost) as Resource[]).every((k) => stock.state.resources[k] >= (info.cost[k] ?? 0))
    )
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
        stock.build(n.kind as Building)
        n.cooldown = 0.72
      }
      n.progress = n.hits
    }
    return true
  }
}

export const projects: Building[] = [
  'hearth',
  'forge',
  'questboard',
  'home',
  'stash',
  'shop',
  'hatchery',
  'ripperdoc',
  'observatory',
]
export type Goal = { chapter: string; title: string; node?: FieldNode; trader?: boolean; claim?: boolean }
export function campGoal(stock: Progression, field: FieldWork, p: Point): Goal {
  const hearth = field.nodes.find((n) => n.kind === 'hearth')
  function supplies(cost: Partial<Record<Resource, number>>, chapter: string): Goal | undefined {
    const missing = (Object.keys(cost) as Resource[]).find((k) => stock.state.resources[k] < (cost[k] ?? 0))
    if (!missing) return
    const dist = (n: FieldNode) => Math.hypot(n.x - p.x, n.y - p.y)
    const node = field.nodes
      .filter((n) => n.kind === missing && Number.isFinite(n.cooldown))
      .sort((a, b) => a.cooldown - b.cooldown || dist(a) - dist(b))[0]
    if (!node) return { chapter, title: 'No ' + deposits[missing].name + ' left · Deploy to replenish' }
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
  for (const [index, site] of projects.entries()) {
    const info = stock.buildInfo(site)
    const chapter = 'BUILD QUEST 0' + (index + 1) + ' · ' + info.label.toUpperCase()
    if (info.completed) {
      if (
        (site === 'hearth' || site === 'forge' || site === 'questboard' || site === 'home') &&
        !stock.state.claimed.includes(site)
      )
        return { chapter, title: 'Claim your reward at the hearth', node: hearth, claim: true }
      if (site === 'hearth' && !stock.state.memories.includes('trader'))
        return { chapter: 'SIDE QUEST · WEST', title: 'Find Inez the wanderer', trader: true }
      const state = stock.state
      if (state.stats.deaths >= 1 && state.stats.deaths <= 5) {
        const claim = (chapter: string) => ({
          chapter,
          title: 'Claim your reward at the hearth',
          node: hearth,
          claim: true,
        })
        const forge = field.nodes.find((n) => n.kind === 'forge')
        if (site === 'forge') {
          if (!state.claimed.includes('apprentice')) {
            const chapter = 'FORGE · NEW WEAPON'
            if (stock.questReady('apprentice')) return claim(chapter)
            return supplies(ITEMS.smg.cost, chapter) ?? { chapter, title: 'Forge the submachine gun', node: forge }
          }
          if (!state.claimed.includes('tuning')) {
            const chapter = 'FORGE · MODS'
            if (stock.questReady('tuning')) return claim(chapter)
            if (!state.inventory.items.some((i) => i.kind === 'wrap')) {
              return supplies(ITEMS.wrap.cost, chapter) ?? { chapter, title: 'Craft a grip wrap', node: forge }
            }
            return { chapter, title: 'Fit the grip wrap to the katana', node: forge }
          }
        }
        if (site === 'questboard' && !state.claimed.includes('archive')) {
          const chapter = 'MISSION HOUSE · ARCHIVE'
          if (stock.questReady('archive')) return claim(chapter)
          return (
            supplies({ essence: 3 }, chapter) ?? {
              chapter,
              title: 'Decode a power card',
              node: field.nodes.find((n) => n.kind === 'questboard'),
            }
          )
        }
      }
      continue
    }
    const gather = supplies(info.cost, chapter)
    if (gather) return gather
    return { chapter, title: info.next!, node: field.nodes.find((n) => n.kind === site) }
  }
  if (!stock.state.memories.includes('mined-gold'))
    return {
      chapter: 'SIDE QUEST · GOLD',
      title: 'Search the northeastern quarry',
      node: field.nodes.find((n) => n.kind === 'goldOre'),
    }
  return {
    chapter: 'THE HIDEOUT',
    title: 'Choose an expedition or search for more loot',
    node: field.nodes.find((n) => n.kind === 'questboard'),
  }
}
