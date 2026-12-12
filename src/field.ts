import { BUILDINGS, type Progression, type Resource, type Building } from './progression.ts'

export const deposits = {
  wood: { label: 'Tall', name: 'trä', amount: 6, hits: 4, color: 0xb1e897 },
  stone: { label: 'Kalksten', name: 'sten', amount: 5, hits: 3, color: 0xe9e3ce },
  ore: { label: 'Järnmalm', name: 'malm', amount: 4, hits: 4, color: 0xffae5f },
  scrap: { label: 'Kapselvrak', name: 'skrot', amount: 3, hits: 3, color: 0x96d9ff },
  essence: { label: 'Ekoskärva', name: 'essens', amount: 2, hits: 4, color: 0xd19aff },
}
export const sites: Record<Building, [number, number]> = {
  hearth: [-3.1, 3.3],
  home: [2.4, 3.55],
  forge: [4.2, -3.6],
  shop: [9.5, 0.3],
  questboard: [-4.7, -4.5],
  stash: [5.9, 6.9],
  hatchery: [-8, 6.2],
  ripperdoc: [0.5, -9.3],
}
type Point = { x: number; y: number }
export type FieldNode = Point & {
  kind: Resource | Building
  progress: number
  hits: number
  cooldown: number
  yaw: number
  pulse: number
}
export function isResource(n: FieldNode): n is FieldNode & { kind: Resource } {
  return Object.hasOwn(deposits, n.kind)
}
export function costText(n: FieldNode, stock: Progression) {
  if (isResource(n)) return ''
  const info = stock.buildInfo(n.kind as Building)
  if (info.blockedBy.length) return 'Kräver ' + info.blockedBy.map((k) => BUILDINGS[k].label).join(' + ')
  return (Object.keys(info.cost) as Resource[])
    .map((k) => stock.state.resources[k] + '/' + info.cost[k] + ' ' + deposits[k].name)
    .join(' · ')
}
export class FieldWork {
  readonly nodes: FieldNode[] = []
  readonly camp: boolean
  constructor(camp: boolean) {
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
          ['wood', -6.7, 1.3],
          ['stone', -3.9, -0.6],
          ['ore', 1.2, -2.5],
          ['scrap', -0.8, 6.8],
          ['essence', -8.6, -3.4],
          ['wood', -10.5, 3],
          ['wood', 2, 9.3],
          ['wood', 9.8, 5.6],
          ['stone', -6.4, 8.5],
          ['ore', -10, 0],
          ['stone', -9.4, -7],
          ['scrap', 7.9, -8.3],
          ['essence', 7.1, 2.1],
          ['wood', -12, -4.6],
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
    for (const entry of layout) add(...entry)
    if (camp) for (const key of Object.keys(sites) as Building[]) add(key, ...sites[key])
  }

  update(dt: number) {
    for (const n of this.nodes) {
      n.pulse = Math.max(0, n.pulse - dt)
      if (n.cooldown > 0) {
        n.cooldown = Math.max(0, n.cooldown - dt)
        if (!n.cooldown) n.progress = 0
      }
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
      if (n.cooldown > 0 || !isResource(n)) continue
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
    if (n.cooldown > 0) return false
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
    n.yaw = Math.atan2(n.x - p.x, n.y - p.y)
    n.pulse = 0.26
    if (n.progress >= n.hits) {
      if (isResource(n)) {
        const d = deposits[n.kind]
        stock.gather(n.kind, d.amount)
        n.cooldown = this.camp ? 40 : 75
      } else {
        stock.build(n.kind as Building)
        n.cooldown = 0.72
      }
      n.progress = n.hits
    }
    return true
  }
}
