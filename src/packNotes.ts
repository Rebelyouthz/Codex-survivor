import { canServe, setTable, tableStamp } from './breakfast.ts'
import type { WeaponId } from './combat.ts'
import { lessonKnown, taught } from './crewLessons.ts'
import { isManual } from './discipline.ts'
import { isRoom, rooms, type Homestead, type Room } from './homestead.ts'
import { knowsManual, previewOpening } from './manualLoadout.ts'
import { isFusionId, type FusionId } from './mastery.ts'
import type { Building, ProgressionState } from './progression.ts'
import { carried, isVoyage, rescued } from './voyage.ts'

// A slip of paper by the door. Store selections, never their numeric effects,
// an item instance, paid provisions or progress towards a medal.
export type PackNote = {
  home: Room | number
  souvenir?: number
  lesson?: true
  opener?: WeaponId
  school?: WeaponId
  pair?: FusionId
}
export const pegs = [0, 1, 2] as const
export type Peg = typeof pegs[number]
export type Pegs = Partial<Record<Peg, PackNote>>
export type PackOrder = { peg: Peg; action: 'save' | 'use' | 'clear'; expected: string }
type Finished = (state: ProgressionState, id: Building) => boolean

export function pegCount(home: Homestead) {
  const count = rooms.reduce((n, r) => n + Number(home.ranks[r] > 0), 0)
  return count === 4 ? 3 : Math.min(count, 2)
}

export function currentPack(state: ProgressionState): PackNote | undefined {
  const { homestead: h, disciplines: book, campaign: c } = state
  if (!h.active) return
  const p: PackNote = { home: h.table?.choice ?? h.active }
  const i = carried(c)
  if (i !== undefined) {
    p.souvenir = i
    if (taught(c, i)) p.lesson = true
  }
  if (book.opener) p.opener = book.opener
  if (book.focus) p.school = book.focus
  else if (isFusionId(state.workshop.fusion)) p.pair = state.workshop.fusion
  return p
}

function checked(state: ProgressionState, input: unknown, complete: Finished): PackNote | undefined {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return
  const p = input as PackNote
  const home = state.homestead, c = state.campaign
  if (!(isRoom(p.home) ? home.ranks[p.home] : canServe(home, p.home))) return
  const valid: PackNote = { home: p.home }
  if (p.souvenir !== undefined) {
    if (!isVoyage(p.souvenir) || c.cleared.liv < 4 || p.souvenir >= rescued(c)) return
    valid.souvenir = p.souvenir
  }
  if (p.lesson !== undefined) {
    if (p.lesson !== true || p.souvenir === undefined || !lessonKnown(c, p.souvenir)) return
    valid.lesson = true
  }
  if (p.opener !== undefined) {
    if (!complete(state, 'forge') || !isManual(p.opener) || !knowsManual(state, p.opener)) return
    valid.opener = p.opener
  }
  if (p.school !== undefined) {
    if (p.pair !== undefined || !complete(state, 'forge') || !isManual(p.school) ||
        !state.disciplines.weapons[p.school]) return
    valid.school = p.school
  }
  if (p.pair !== undefined) {
    if (!complete(state, 'observatory') || !isFusionId(p.pair)) return
    valid.pair = p.pair
  }
  return valid
}

export function restorePegs(state: ProgressionState, raw: unknown, complete: Finished) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !complete(state, 'home')) return
  for (const peg of pegs) {
    if (peg >= pegCount(state.homestead)) break
    const saved = checked(state, (raw as Pegs)[peg], complete)
    if (saved) (state.homestead.pegs ??= {})[peg] = saved
  }
}

export function samePack(a: PackNote, b: PackNote) {
  return a.home === b.home && a.souvenir === b.souvenir && a.lesson === b.lesson &&
    a.opener === b.opener && a.school === b.school && a.pair === b.pair
}

export function packStamp(s: ProgressionState) {
  return JSON.stringify([currentPack(s), s.homestead.pegs, tableStamp(s.homestead)])
}

/** A respec does not erase the reminder. Relearn Synergy to use it.
 * Check weapon space against the proposed pin, not the current one. */
export function packLimit(s: ProgressionState, p: PackNote) {
  if (p.school && !s.disciplines.weapons[p.school]?.learned.includes('link')) return 'Learn Synergy again in the Forge.'
  if (p.school && !knowsManual(s, p.school))
    return p.school === 'katana' ? 'Learn Moon Edge to track this pair.' : 'Unlock the tracked weapon first.'
  if (p.opener) {
    const { reason, conflict } = previewOpening({ ...s, disciplines: { ...s.disciplines, focus: p.school } }, p.opener)
    if (reason) return reason
    if (conflict) return 'Free a slot for your tracked weapon in Gear.'
  }
  // A larger row can fit a later weapon. The sidearm alone depends on
  // which guns were packed at departure, even if it is only being tracked.
  if (p.school === 'pistol' || p.pair === 'pistol') return previewOpening(s, 'pistol').reason
  return ''
}

export function packByDoor(state: ProgressionState, order: PackOrder, complete: Finished) {
  const { homestead: h, disciplines: book, campaign: c } = state
  const current = currentPack(state)
  if (!current || !complete(state, 'home') || !order || !pegs.includes(order.peg) ||
      order.peg >= pegCount(h) || packStamp(state) !== order.expected) return false
  const { peg } = order
  const saved = h.pegs?.[peg]
  if (order.action === 'save') {
    if (!checked(state, current, complete) || packLimit(state, current) ||
        Object.values(h.pegs ?? {}).some(p => samePack(p, current))) return false
    const store = h.pegs ??= {}
    store[peg] = current
    return true
  }
  if (!saved) return false
  if (order.action === 'clear') {
    delete h.pegs![peg]
    if (!Object.keys(h.pegs!).length) delete h.pegs
    return true
  }
  if (order.action !== 'use' || samePack(current, saved) || !checked(state, saved, complete) ||
      packLimit(state, saved)) return false
  const choice = typeof saved.home === 'number' ? saved.home : undefined
  if (choice !== h.table?.choice && !setTable(h, { choice, expected: tableStamp(h) })) return false
  if (isRoom(saved.home)) h.active = saved.home
  if (c.log) {
    if (saved.souvenir === undefined) delete c.log.carrying
    else {
      c.log.carrying = saved.souvenir
      const record = c.log.lessons?.[saved.souvenir]
      if (record && saved.lesson) record.taught = true
      else if (record) delete record.taught
    }
  }
  if (saved.opener) book.opener = saved.opener
  else delete book.opener
  if (saved.school) book.focus = saved.school
  else delete book.focus
  if (saved.pair) state.workshop.fusion = saved.pair
  else delete state.workshop.fusion
  return true
}
