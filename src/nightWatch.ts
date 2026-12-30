import { PET_SPECIES, type PetSpecies } from './pets.ts'
import type { Homestead, Room } from './homestead.ts'
import type { ProgressionState } from './progression.ts'

// Four notes per species. The order lives in the save format, independent
// of the order in which the four rooms are presented to the player.
const shelves: Record<Room, number> = { oven:0, garden:1, loft:2, beacon:3 }
const shelf = (room: Room) => shelves[room]
export const pawPrint = (species: PetSpecies, room: Room) =>
  1 << (PET_SPECIES.indexOf(species) * 4 + shelf(room))
export const fullWatch = (1 << (4 * PET_SPECIES.length)) - 1
export function smallCount(notes = 0) {
  let total = 0
  while (notes) {
    total++
    notes &= notes - 1
  }
  return total
}
export function speciesNights(home: Homestead, species: PetSpecies) {
  return smallCount(((home.watch ?? 0) >> (PET_SPECIES.indexOf(species) * 4)) & 15)
}

/** A save can only remember beds that exist. One species can visit several
 * rooms at once, but only one animal can sleep in a given bed each night. */
export function restoreWatch(home: Homestead, value: unknown, trips: number) {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0 || value > fullWatch) return
  let valid = 0
  for (const id of Object.keys(shelves) as Room[]) {
    if (!home.ranks[id]) continue
    const entries = value & (0x11111 << shelf(id))
    if (smallCount(entries) < trips) valid |= entries
  }
  if (valid) home.watch = valid
}

export function lightsOut(state: ProgressionState) {
  let earned = 0
  for (const id of Object.keys(shelves) as Room[]) {
    const visitor = state.guests[id]
    if (visitor && visitor.assignment === 'home' && visitor.stage !== 'egg' && state.homestead.ranks[id])
      earned |= pawPrint(visitor.species, id)
  }
  if (earned) state.homestead.watch = (state.homestead.watch ?? 0) | earned
}
