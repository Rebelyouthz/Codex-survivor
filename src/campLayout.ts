import type { Building } from './progression.ts'

/**
 * The camp is laid out around the fire: the hearth sits at the centre and the
 * houses stand in a horseshoe around it, each with its door turned to the
 * flames. The south side stays open towards the landing capsule.
 */
export type Plot = { x: number; z: number; width: number; depth: number; angle: number }

const RING = 7.6
function plot(degrees: number, width: number, depth: number, radius = RING): Plot {
  const angle = (degrees * Math.PI) / 180
  return { x: Math.sin(angle) * radius, z: -Math.cos(angle) * radius, width, depth, angle }
}

/** Footprints, clockwise from the south-west; the angle is measured from north. */
export const PLOTS: Record<Exclude<Building, 'hearth'>, Plot> = {
  hatchery: plot(-126, 3.7, 3.3),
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

/** The landing capsule rests on the open south side; Liv wakes between it and the fire. */
export const CAPSULE = { x: 1.25, z: 7.05 }
export const SPAWN = { x: 0.2, y: 3.4 }
