import { inspectStand, STANDS, type Building, type Progression } from './progression.ts'
import { affordable, PROVISION_IDS } from './provisions.ts'
import * as THREE from 'three'

export type CampSigns = Partial<Record<Building, number>>
export const parcel = { ordered: 1, ready: 2 }
// First bit of each three-bit row. Left to right matches the outfit tabs.
export const rack = { saved: 8, missing: 64, ready: 512 }
export const lens = { second: 1, third: 2, prime: 4, mend: 8 }

// Bits are local to a single house. There is deliberately no second source of
// saved progression. A new profile, refit or sale immediately changes the view.
export function campSigns(game: Progression): CampSigns {
  const state = game.state
  const { workshop, inventory, completedRuns, vault } = state
  let hearth = 0,
    questboard = 0,
    observatory = 0,
    locks = 0
  for (const id of affordable(workshop.packed, state.resources)) hearth |= 1 << PROVISION_IDS.indexOf(id)
  for (let i = 0; i < 4; i++) if (game.pathOpen(i + 1)) questboard |= 1 << i
  if (completedRuns.includes('giza-seal-2')) questboard |= 16
  for (const item of inventory.items) if (item.protected && ++locks === 3) break
  for (const card of vault) {
    if ((card.level ?? 1) >= 2) observatory |= lens.second
    if (card.level === 3) observatory |= lens.third
    if (card.mod) observatory |= lens[card.mod]
  }
  let stands = 0
  for (const n of STANDS) {
    const stand = inspectStand(inventory, n)
    if (!stand) continue
    stands |= rack.saved << (n - 1)
    if (stand.missing) stands |= (stand.missing === stand.replacements ? rack.ready : rack.missing) << (n - 1)
  }
  const shop =
    (workshop.partOrder ? parcel.ordered : 0) |
    (workshop.reservedPart && !workshop.sold.includes('gear') ? parcel.ready : 0)
  return { hearth, shop, questboard, stash: stands | ((1 << locks) - 1), observatory }
}

// Static house vertices first, then optional displays. Keep one draw per
// surface. Only the small tail of its triangle index changes on a refit.
export function bindSigns(geometry: THREE.BufferGeometry, parts: readonly THREE.Mesh[]) {
  const first = parts.findIndex((part) => part.userData.sign)
  if (first < 0) return
  const count = geometry.attributes.position.count
  const ranges: { bit: number; start: number; end: number }[] = []
  let offset = 0,
    mask = 0
  for (const part of parts) {
    const bit = part.userData.sign ?? 0
    const end = offset + part.geometry.attributes.position.count
    if (bit) {
      const last = ranges.at(-1)
      if (last && last.bit === bit) last.end = end
      else ranges.push({ bit, start: offset, end })
      mask |= bit
    }
    offset = end
  }
  const base = ranges[0].start
  const ids = count < 65536 ? new Uint16Array(count) : new Uint32Array(count)
  for (let i = 0; i < base; i++) ids[i] = i
  const index = new THREE.BufferAttribute(ids, 1).setUsage(THREE.DynamicDrawUsage)
  geometry.setIndex(index)
  let previous = -1
  return (value: number) => {
    const active = mask & value
    if (previous === active) return
    previous = active
    let at = base
    for (const { bit, start, end } of ranges)
      if (bit & active) {
        for (let j = start; j < end; j++) ids[at++] = j
      }
    geometry.setDrawRange(0, at)
    if (at > base) {
      index.clearUpdateRanges()
      index.addUpdateRange(base, at - base)
      index.needsUpdate = true
    }
  }
}
