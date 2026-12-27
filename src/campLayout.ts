import type { Building } from './progression.ts'
import { BRIDGES, MILL, keepOnBank } from './campBrook.ts'
export { BRIDGES, MILL } from './campBrook.ts'

/** Village coordinates, with independently turned doors. Keep plot IDs stable in saves. */
export type Plot = { x: number; z: number; width: number; depth: number; angle: number }
function plot(x: number, z: number, degrees: number, width: number, depth: number): Plot {
  return { x, z, width, depth, angle: (degrees * Math.PI) / 180 }
}
export const PLOTS: Record<Exclude<Building, 'hearth'>, Plot> = {
  // The camera looks north. Keep the smithy and mill open to the clearing
  // and the low cabin in the foreground, clear of the capsule.
  observatory: plot(8.05, 5.86, 115, 3.8, 3.8),
  hatchery: plot(-7.82, 4.9, -99, 3.7, 3.3),
  shop: plot(-7.96, -0.25, -68, 4, 3.2),
  home: plot(-3.92, 8.48, -150, 3.9, 3.3),
  questboard: plot(-6.88, -7.2, -18, 3.4, 3),
  ripperdoc: plot(8.65, 0.18, 61, 4, 3),
  forge: plot(-1.26, -8.67, -3, 4.6, 3.8),
  stash: plot(5.44, -7.8, 0, 3.3, 3.5),
}

/** Local +z runs out through the front wall, local +x to the right when facing the facade. */
export function plotPoint(p: Plot, x: number, z: number): [number, number] {
  const c = Math.cos(p.angle), s = Math.sin(p.angle)
  return [p.x + c * x - s * z, p.z + s * x + c * z]
}

/** Keep work sites in the open, 95 cm in front of each facade. */
export function doorstep(name: Building): [number, number] {
  if (name === 'hearth') return [0, 1.6]
  const p = PLOTS[name]
  return plotPoint(p, 0, p.depth / 2 + 0.95)
}

export const RELIQUARY = { x: 3.03, z: 8.36, angle: (160 * Math.PI) / 180 }
export const RELIQUARY_SPOT = { x: 2.62, y: 7.23 }
export const SKILL_TREE = { x: BRIDGES[0], z: -7.12 }
export const SKILL_SPOT = { x: SKILL_TREE.x, y: -5.85, reach: 1.1 }
export const TRADE_POST = { x: -16, y: -6 } as const
export const WEST_GATE = { x: -10.4, y: -3.9 }
export const CAPSULE = { x: -0.15, z: 7.3 }
export const SPAWN = { x: 0.2, y: 3.4 }

// The Stigar survey, with shared junctions and exact work sites instead of rounded endpoints.
type Stop = readonly [number, number]
const start: Stop = [SPAWN.x, SPAWN.y], fire = doorstep('hearth')
const tree: Stop = [SKILL_SPOT.x, SKILL_SPOT.y]
const east: Stop = [1.96, 0.21], west: Stop = [-1.84, 0.3]
const falls: Stop = [-1.54, -1.62], fork: Stop = [-5.48, -3.22]
const nests: Stop = [-1.55, 3.87], store: Stop = [2.1, 3.19]
export const CAMP_PATHS: readonly (readonly Stop[])[] = [
  [fire, [1.35, 1.21], east, [tree[0], -1.8], [tree[0], -4.89], tree],
  [fire, [-1.4, 1.15], west, falls],
  [west, [-3, 0.04], doorstep('shop')],
  [falls, [-3.72, -1.93], [-4.74, -2.68], fork, doorstep('questboard')],
  [fork, [-7.55, -3.53], [WEST_GATE.x, WEST_GATE.y], [TRADE_POST.x, TRADE_POST.y]],
  [east, [4.32, 0.53], doorstep('ripperdoc')],
  [tree, [3.65, -5.3], doorstep('stash')],
  [start, nests, doorstep('home')],
  [nests, [-3.4, 3.6], doorstep('hatchery')],
  [start, store, [3.62, 3.49], doorstep('observatory')],
  [store, [2.6, 5.25], [RELIQUARY_SPOT.x, RELIQUARY_SPOT.y]],
  [start, fire],
  [tree, doorstep('forge'), [-3.44, -6.03], [-4.83, -5.54], doorstep('questboard')],
]

function pushFrom(p: { x: number; y: number }, center: { x: number; z: number }, radius: number) {
  const dx = p.x - center.x, dz = p.y - center.z
  const d = Math.hypot(dx, dz)
  if (d >= radius) return
  p.x = center.x + (d ? dx * radius / d : 0)
  p.y = center.z + (d ? dz * radius / d : radius)
}

/**
 * Push out along the shallowest side in each house’s own frame.
 */
export function keepOut(p: { x: number; y: number }, stage: (name: Building) => number) {
  for (const plot of foundations) {
    if (!stage(plot.name)) continue
    const { c, s } = plot
    const dx = p.x - plot.x,
      dz = p.y - plot.z
    let lx = dx * c + dz * s
    let lz = -dx * s + dz * c
    const hw = plot.width / 2 + 0.3,
      hd = plot.depth / 2 + 0.3
    if (Math.abs(lx) >= hw || Math.abs(lz) >= hd) continue
    if (hw - Math.abs(lx) < hd - Math.abs(lz)) lx = (lx < 0 ? -1 : 1) * hw
    else lz = (lz < 0 ? -1 : 1) * hd
    p.x = plot.x + lx * c - lz * s
    p.y = plot.z + lx * s + lz * c
  }
  pushFrom(p, RELIQUARY, 0.95)
  pushFrom(p, SKILL_TREE, 0.7)
  // The mill shaft joins the wall to the stream. Slide sideways so neither
  // bank nor wall can push Liv back inside the timber frame.
  if (p.y > PLOTS.stash.z + PLOTS.stash.depth / 2 && p.y < MILL.z &&
      Math.abs(p.x - MILL.x) < 0.72 && stage('stash')) {
    p.x = MILL.x + (p.x < MILL.x ? -0.72 : 0.72)
  }
  keepOnBank(p)
  // The stone ring around the fire.
  if (stage('hearth') >= 2) {
    const d = Math.hypot(p.x, p.y)
    if (d < 1.25) {
      const k = d > 1e-6 ? 1.25 / d : 0
      p.x = d > 1e-6 ? p.x * k : 0
      p.y = d > 1e-6 ? p.y * k : 1.25
    }
  }
}

/** Straw nests in the hatchery's yard, in front of the brass lamp: x and z from the middle of the plot. */
export const EGG_NESTS = [
  [1.42, 0.12],
  [1.34, 0.78],
  [0.86, 1.14],
] as const

/** Top of the leather rest on the left gatepost, in Hatchery coordinates. */
export const PERCH = { x: -1.2856, z: 1.379, top: 2.04 } as const

// Classify growth once, in each building's local axes. The small verge
// keeps wind-blown tufts from poking through a foundation or a low fence.
const sites = Object.keys(PLOTS) as (keyof typeof PLOTS)[]
const foundations = sites.map((name, i) => ({
  ...PLOTS[name],
  name,
  c: Math.cos(PLOTS[name].angle),
  s: Math.sin(PLOTS[name].angle),
  bit: 1 << i,
}))
export function campFootprint(x: number, z: number) {
  if (Math.abs(x) > 13 || Math.abs(z) > 13) return 0
  let mask = x * x + z * z <= 1.6 * 1.6 ? 1 << sites.length : 0
  if (Math.abs(x - MILL.x) < 0.7 && z >= PLOTS.stash.z && z < MILL.z) mask |= 1 << sites.indexOf('stash')
  for (const p of foundations) {
    const dx = x - p.x, dz = z - p.z
    if (Math.abs(dx) > 4 || Math.abs(dz) > 4) continue
    if (Math.abs(dx * p.c + dz * p.s) < p.width / 2 + 0.26 &&
        Math.abs(-dx * p.s + dz * p.c) < p.depth / 2 + 0.26) mask |= p.bit
  }
  return mask
}

export function clearedPlots(buildings: Record<string, number>) {
  let mask = buildings.hearth >= 2 ? 1 << sites.length : 0
  for (let i = 0; i < sites.length; i++) if (buildings[sites[i]] >= 1) mask |= 1 << i
  return mask
}
