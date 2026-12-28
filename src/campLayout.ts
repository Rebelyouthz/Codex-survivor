import type { Building } from './progression.ts'
import { BRIDGES, MILL, BROOK, deckLength, keepOnBank } from './campBrook.ts'
import { CampRoutes } from './campRouting.ts'
export { BRIDGES, MILL } from './campBrook.ts'

/** Village coordinates, with independently turned doors. Keep plot IDs stable in saves. */
export type Plot = { x: number; z: number; width: number; depth: number; angle: number }
function plot(x: number, z: number, degrees: number, width: number, depth: number): Plot {
  return { x, z, width, depth, angle: (degrees * Math.PI) / 180 }
}
export const PLOTS: Record<Exclude<Building, 'hearth'>, Plot> = {
  // The upper lane follows the brook from the survey house to the mill.
  // Leave the smithy's open bays facing down the screen, between the falls
  // and the study. The side streets turn away from the hearth at either end.
  observatory: plot(6.26, 5.03, 103, 3.8, 3.8),
  hatchery: plot(-9.12, 5.57, -86, 3.7, 3.3),
  shop: plot(-8.14, -0.17, -55, 4, 3.2),
  home: plot(-4.83, 8.86, -122, 3.9, 3.3),
  questboard: plot(-8.54, -7.27, -27, 3.4, 3),
  ripperdoc: plot(9.43, -0.35, 54, 4, 3),
  forge: plot(-1.43, -9.49, -6, 4.6, 3.8),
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
const studyX = SKILL_TREE.x + 0.19, studyZ = SKILL_TREE.z - 0.42, studyHalf = 1.15
const smith = PLOTS.forge, smithC = Math.cos(smith.angle), smithS = Math.sin(smith.angle)
// Liv's clearance envelopes meet at the back and the left wall. Solve for
// their shared corners once to avoid nudging her back and forth every tick.
const westEnd = studyX - studyHalf, northEnd = studyZ - studyHalf
const smithFront = smith.z + (smith.depth / 2 + 0.3 + (westEnd - smith.x) * smithS) / smithC
const smithSide = smith.x + (smith.width / 2 + 0.3 - (northEnd - smith.z) * smithS) / smithC
export const TRADE_POST = { x: -16, y: -6 } as const
export const WEST_GATE = { x: -10.4, y: -3.9 }
export const CAPSULE = { x: -0.15, z: 7.3 }
export const SPAWN = { x: 0.2, y: 3.4 }

// The Stigar survey, with shared junctions and exact work sites instead of rounded endpoints.
type Stop = readonly [number, number]
const start: Stop = [SPAWN.x, SPAWN.y], fire = doorstep('hearth')
const tree: Stop = [SKILL_SPOT.x, SKILL_SPOT.y]
const east: Stop = [1.96, 0.21], west: Stop = [-1.84, 0.3]
const falls: Stop = [-1.54, -1.62], fork: Stop = [-6.91, -3.72]
const nests: Stop = [-1.28, 5.04], store: Stop = [2.1, 3.19]
// The final flagstones on a side street meet the steps squarely.
function approach(name: keyof typeof PLOTS, length: number): Stop {
  const p = PLOTS[name]
  return plotPoint(p, 0, p.depth / 2 + 0.95 + length)
}
export const CAMP_PATHS: readonly (readonly Stop[])[] = [
  [fire, [1.35, 1.21], east, [tree[0], -1.8], [tree[0], MILL.z], [tree[0], -4.89], tree],
  [fire, [-1.4, 1.15], west, falls],
  [west, [-3.15, 0.49], [-4.26, 1.26], approach('shop', 0.72), doorstep('shop')],
  [falls, [-3.68, -1.7], [-4.94, -2.63], [-5.62, -3.42], fork, doorstep('questboard')],
  [fork, [-8.16, -3.58], [WEST_GATE.x, WEST_GATE.y], [-13, -4.88], [TRADE_POST.x, TRADE_POST.y]],
  [east, [3.87, 0.24], [5.06, 1.16], approach('ripperdoc', 1.02), doorstep('ripperdoc')],
  [tree, [3.51, -5.36], [4.71, -5.14], doorstep('stash')],
  [start, [-1.11, 3.89], nests, approach('home', 0.81), doorstep('home')],
  [nests, [-3.87, 5.22], approach('hatchery', 1.04), doorstep('hatchery')],
  [start, [1.31, 3.06], store, approach('observatory', 0.66), doorstep('observatory')],
  [store, [2.26, 4.51], [2.14, 5.9], [RELIQUARY_SPOT.x, RELIQUARY_SPOT.y]],
  [start, fire],
  [tree, [0.57, -5.89], doorstep('forge'), [-2.47, -6.31], [-3.83, -5.91], [-5.2, -4.92], fork],
]

type Point = { x: number; y: number }
const hearthBit = 1 << Object.keys(PLOTS).length
const reliquaryBit = hearthBit << 1
const complete = (reliquaryBit << 1) - 1
let survey: CampRoutes | undefined
let surveyMask = -1

export function campRoutes(mask = complete) {
  if (survey && surveyMask === mask) return survey
  const active = foundations.filter(p => p.bit & mask)
  const stage = (b: Building) => b === 'hearth' ? (mask & hearthBit ? 2 : 0) : (mask >> sites.indexOf(b)) & 1
  const relic = !!(mask & reliquaryBit)
  const corners: Point[] = []
  const probe = { x: 0, y: 0 }
  function corner(x: number, y: number) {
    probe.x = x
    probe.y = y
    keepOut(probe, stage, relic)
    if (Math.abs(probe.x - x) + Math.abs(probe.y - y) < 1e-6) corners.push({ x, y })
  }
  for (const p of active)
    for (const x of [-1, 1]) for (const z of [-1, 1])
      corner(...plotPoint(p, x * (p.width / 2 + 0.62), z * (p.depth / 2 + 0.62)))
  function rim(x: number, y: number, radius: number) {
    for (let i = 0; i < 10; i++) {
      const t = Math.PI * i / 5
      corner(x + Math.cos(t) * radius, y + Math.sin(t) * radius)
    }
  }
  if (mask & hearthBit) rim(0, 0, 1.59)
  if (relic) rim(RELIQUARY.x, RELIQUARY.z, 1.29)
  if (stage('home')) {
    for (const dx of [-1.4, 1.4]) for (const dz of [-1.4, 1.4]) corner(studyX + dx, studyZ + dz)
  } else rim(SKILL_TREE.x, SKILL_TREE.z, 0.99)
  // Guaranteed clear landings on both sides of the rails, the falls and the mill.
  for (const path of CAMP_PATHS) for (const [x, y] of path)
    if (y <= -1.6 && y >= -6.4 && !corners.some(v => v.x === x && v.y === y)) corner(x, y)
  for (const side of [-1, 1]) {
    const z = MILL.z + side * (deckLength(BRIDGES[0]) / 2 + 0.37)
    for (const dx of [-0.48, 0, 0.48]) corner(BRIDGES[0] + dx, z)
    for (const x of [BROOK.west - 0.5, BROOK.east + 0.5, 0.23, 3.8, 5.32]) corner(x, z)
  }
  const mill = !!stage('stash'), study = !!stage('home')
  function clear(a: Point, b: Point) {
    const dx = b.x - a.x, dy = b.y - a.y
    const minX = Math.min(a.x, b.x), maxX = Math.max(a.x, b.x)
    const minY = Math.min(a.y, b.y), maxY = Math.max(a.y, b.y)
    // Separating axes of the segment and each occupied plot in its own frame.
    for (const p of active) {
      if (minX > p.x + 4 || maxX < p.x - 4 || minY > p.z + 4 || maxY < p.z - 4) continue
      const x = (a.x - p.x) * p.c + (a.y - p.z) * p.s
      const y = (a.y - p.z) * p.c - (a.x - p.x) * p.s
      if (crossesBox(x, y, dx * p.c + dy * p.s, dy * p.c - dx * p.s, p.width / 2 + 0.3, p.depth / 2 + 0.3))
        return false
    }
    const lengthSq = dx * dx + dy * dy
    if ((mask & hearthBit) && crossesDisc(a.x, a.y, dx, dy, lengthSq, 1.25)) return false
    if (relic && crossesDisc(a.x - RELIQUARY.x, a.y - RELIQUARY.z, dx, dy, lengthSq, 0.95)) return false
    if (study ? crossesBox(a.x - studyX, a.y - studyZ, dx, dy, studyHalf, studyHalf) :
      crossesDisc(a.x - SKILL_TREE.x, a.y - SKILL_TREE.z, dx, dy, lengthSq, 0.7)) return false
    if (mill) {
      const half = (MILL.z - PLOTS.stash.z - PLOTS.stash.depth / 2) / 2
      if (crossesBox(a.x - MILL.x, a.y - MILL.z + half, dx, dy, 0.72, half)) return false
    }
    if (minX > BROOK.east + 0.2 || maxX < BROOK.west - 0.2 ||
        minY > MILL.z + 1.5 || maxY < MILL.z - 2.5) return true
    // Reuse the curved water collision, including the bridge rail caps.
    const n = Math.ceil(Math.sqrt(lengthSq) / 0.1)
    for (let i = 1; i < n; i++) {
      const y = a.y + dy * i / n
      if (Math.abs(y - MILL.z) > 2.5) continue
      const x = a.x + dx * i / n
      probe.x = x
      probe.y = y
      keepOnBank(probe)
      if (Math.abs(probe.x - x) + Math.abs(probe.y - y) > 1e-6) return false
    }
    return true
  }
  surveyMask = mask
  return survey = new CampRoutes(corners, clear)
}

function crossesBox(x: number, y: number, dx: number, dy: number, w: number, h: number) {
  return Math.abs(x * 2 + dx) < w * 2 + Math.abs(dx) - 1e-7 &&
    Math.abs(y * 2 + dy) < h * 2 + Math.abs(dy) - 1e-7 &&
    Math.abs(x * dy - y * dx) < w * Math.abs(dy) + h * Math.abs(dx) - 1e-8
}
function crossesDisc(x: number, y: number, dx: number, dy: number, lengthSq: number, radius: number) {
  const t = Math.min(1, Math.max(0, -(x * dx + y * dy) / (lengthSq || 1)))
  return (x + dx * t) ** 2 + (y + dy * t) ** 2 < radius * radius - 1e-7
}
export function navigationMask(buildings: Record<string, number>, reliquary: boolean) {
  return clearedPlots(buildings) | (reliquary ? reliquaryBit : 0)
}
export function campApproach(from: Point, goal: Point) {
  return campRoutes().path(from, goal)[0]
}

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
export function keepOut(p: { x: number; y: number }, stage: (name: Building) => number, reliquary = true) {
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
  if (reliquary) pushFrom(p, RELIQUARY, 0.95)
  // The study occupies the existing bridge plot. Its open porch faces the
  // path. Match the four stone corners and leave the lane and steps free.
  const dx = p.x - studyX, dz = p.y - studyZ
  if (Math.abs(dx) < studyHalf && Math.abs(dz) < studyHalf) {
    if (!stage('home')) pushFrom(p, SKILL_TREE, 0.7)
    else {
      if (Math.abs(dx) > Math.abs(dz)) p.x = studyX + Math.sign(dx) * studyHalf
      else p.y = studyZ + (dz < 0 ? -studyHalf : studyHalf)
      if (p.x < smithSide && p.y < smithFront && stage('forge')) {
        const north = p.y - northEnd < smithFront - p.y
        p.x = north ? smithSide : westEnd
        p.y = north ? northEnd : smithFront
      }
    }
  }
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
  if (Math.abs(x - studyX) < 1.09 && Math.abs(z - studyZ) < 1.12)
    mask |= 1 << sites.indexOf('home')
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
