import type { Building } from './progression.ts'

/**
 * The camp is laid out around the fire: the hearth sits at the centre and the
 * houses stand in a horseshoe around it, each with its door turned to the
 * flames. The south side stays open towards the landing capsule.
 */
export type Plot = { x: number; z: number; width: number; depth: number; angle: number }

const RING = 8.6
function plot(degrees: number, width: number, depth: number, radius = RING): Plot {
  const angle = (degrees * Math.PI) / 180
  return { x: Math.sin(angle) * radius, z: -Math.cos(angle) * radius, width, depth, angle }
}

/** Footprints, clockwise from the south-west; the angle is measured from north. */
export const PLOTS: Record<Exclude<Building, 'hearth'>, Plot> = {
  observatory: plot(-158, 3.8, 3.8),
  hatchery: plot(-122, 3.7, 3.3),
  shop: plot(-86, 4.0, 3.2),
  home: plot(-45, 3.9, 3.3),
  questboard: plot(0, 3.4, 3.0),
  ripperdoc: plot(45, 4.0, 3.0),
  forge: plot(88, 4.6, 3.8),
  stash: plot(129, 3.3, 3.5),
}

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
