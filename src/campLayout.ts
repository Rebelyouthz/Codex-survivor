import type { Building } from './progression.ts'

/** Village coordinates, with independently turned doors. Keep plot IDs stable in saves. */
export type Plot = { x: number; z: number; width: number; depth: number; angle: number }
function plot(x: number, z: number, degrees: number, width: number, depth: number): Plot {
  return { x, z, width, depth, angle: (degrees * Math.PI) / 180 }
}
export const PLOTS: Record<Exclude<Building, 'hearth'>, Plot> = {
  observatory: plot(-4.6, 8.15, -165, 3.8, 3.8),
  hatchery: plot(-8.1, 3.45, -121, 3.7, 3.3),
  shop: plot(-6.25, -0.75, -82, 4, 3.2),
  home: plot(-6.45, -6.3, -51, 3.9, 3.3),
  questboard: plot(0.42, -8.97, 7, 3.4, 3),
  ripperdoc: plot(5.5, -6.94, 43, 4, 3),
  forge: plot(8.86, -0.68, 87, 4.6, 3.8),
  stash: plot(4.6, 4.37, 139, 3.3, 3.5),
}
export const MILL = { x: 6.54, z: -3.38 }
export const BRIDGES = [-2.84, 0.26, 3.52] as const

/** Where Liv stands to build or enter: in front of the door, on the side facing the fire. */
export function doorstep(name: Building): [number, number] {
  if (name === 'hearth') return [0, 1.6]
  const p = PLOTS[name]
  const reach = p.depth / 2 + 0.95
  return [p.x - Math.sin(p.angle) * reach, p.z + Math.cos(p.angle) * reach]
}

/** The Reliquary stands between Liv's cabin and the mission house, its wheels turned to the fire. */
const machine = (-22.5 * Math.PI) / 180
export const RELIQUARY = { x: Math.sin(machine) * 6.7, z: -Math.cos(machine) * 6.7, angle: machine }
/** Where Liv stands to turn it. */
export const RELIQUARY_SPOT = { x: Math.sin(machine) * 5.5, y: -Math.cos(machine) * 5.5 }

/** The landing capsule rests on the open south side; Liv wakes between it and the fire. */
export const CAPSULE = { x: -0.15, z: 7.3 }
export const SPAWN = { x: 0.2, y: 3.4 }

/**
 * Keep Liv out of the houses and the fire. Each house is a box turned to face
 * the fire; the push goes out along the shallowest side, in the house's own frame.
 */
export function keepOut(p: { x: number; y: number }, stage: (name: Building) => number) {
  for (const name of Object.keys(PLOTS) as (keyof typeof PLOTS)[]) {
    if (!stage(name)) continue
    const plot = PLOTS[name]
    const c = Math.cos(plot.angle),
      s = Math.sin(plot.angle)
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
  const mx = p.x - RELIQUARY.x,
    mz = p.y - RELIQUARY.z,
    away = Math.hypot(mx, mz)
  if (away < 0.95 && away > 1e-6) {
    p.x = RELIQUARY.x + (mx / away) * 0.95
    p.y = RELIQUARY.z + (mz / away) * 0.95
  }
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
const foundations = Object.values(PLOTS).map((plot, i) => ({
  ...plot,
  c: Math.cos(plot.angle),
  s: Math.sin(plot.angle),
  bit: 1 << i,
}))
const sites = Object.keys(PLOTS)
export function campFootprint(x: number, z: number) {
  if (Math.abs(x) > 13 || Math.abs(z) > 13) return 0
  let mask = x * x + z * z <= 1.6 * 1.6 ? 1 << sites.length : 0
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
