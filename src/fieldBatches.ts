import { isResource, type FieldNode } from './field.ts'
import type { Building } from './progression.ts'

export const TREES = 1,
  ROCKS = 2,
  SITES = 4
type Bounds = { left: number; right: number; near: number; far: number }

/** A field has fixed nodes until the next bind. Each group packs its own visible
 * geometry from slot zero. Rebuild that entire group if a slot could have moved.
 * Marker positions, camera cutaways, wind and emissions still run every frame. */
export class FieldBatches {
  private fresh = true
  private living = false
  private leaves: readonly number[] | undefined
  private readonly snapshots: (FieldNode & { group: number; visible: boolean; started: boolean })[]
  constructor(nodes: readonly FieldNode[]) {
    this.snapshots = nodes.map((n) => ({
      ...n,
      group: n.kind === 'wood' ? TREES : isResource(n) ? ROCKS : SITES,
      visible: false,
      started: false,
    }))
  }
  visible(index: number) {
    return this.snapshots[index]!.visible
  }
  changes(
    nodes: readonly FieldNode[],
    buildings: Record<Building, number>,
    living: boolean,
    leaves: readonly number[] | undefined,
    playerX: number,
    bounds?: Bounds,
  ) {
    let changed = this.fresh ? TREES | ROCKS | SITES : 0
    this.fresh = false
    if (this.living !== living || this.leaves !== leaves) {
      changed |= TREES
      this.living = living
      this.leaves = leaves
    }
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i]!,
        s = this.snapshots[i]!
      const visible = bounds
        ? n.x >= bounds.left && n.x <= bounds.right && n.y >= bounds.near && n.y <= bounds.far
        : Math.abs(n.x - playerX) <= 25
      if (visible !== s.visible) {
        s.visible = visible
        changed |= s.group
      }
      if (!visible) continue
      if (s.group === SITES) {
        const started = !!buildings[n.kind as Building]
        if (started !== s.started) {
          changed |= SITES
          s.started = started
        }
      }
      if (
        s.x !== n.x ||
        s.y !== n.y ||
        s.progress !== n.progress ||
        s.hits !== n.hits ||
        s.pulse !== n.pulse ||
        s.yaw !== n.yaw ||
        s.fallAge !== n.fallAge ||
        s.cooldown > 0 !== n.cooldown > 0
      ) {
        changed |= s.group
        s.x = n.x
        s.y = n.y
        s.progress = n.progress
        s.hits = n.hits
        s.pulse = n.pulse
        s.yaw = n.yaw
        s.fallAge = n.fallAge
        s.cooldown = n.cooldown
      }
    }
    return changed
  }
}
