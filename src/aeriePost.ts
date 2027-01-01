import { eyries, isAerie, readyToFly, SKY_TICKS, SOCOTRA, type AerieIndex } from './aerie.ts'
import type { Campaign } from './campaign.ts'
import type { ShipsLog } from './voyage.ts'

export const letterSites = ['Socotra', 'Danakil', 'Tianmen'] as const
export const letterPrize = 2
export type Letters = Partial<Record<AerieIndex, 'packed' | 'sealed' | 'read'>>

export function hasPost(c: Campaign) {
  return c.log?.firewatch === 3 && readyToFly(c)
}
export function packedLetter(c: Campaign) {
  return eyries.find(i => c.log?.letters?.[i] === 'packed')
}
export function newLetter(c: Campaign) {
  return eyries.find(i => c.log?.letters?.[i] === 'sealed')
}

/** Old watch saves start with an empty ribbon. The first victory came
 * before the third watch, so a reply needs at least one return trip. */
export function restoreLetters(log: ShipsLog, raw: unknown) {
  if (log.firewatch !== 3 || !raw || typeof raw !== 'object' || Array.isArray(raw)) return
  const entries = raw as Letters
  let packed = false
  for (const i of eyries) {
    const state = entries[i]
    if (state === 'packed' && !packed) packed = true
    else if ((state !== 'sealed' && state !== 'read') || (log.aerie?.[i-SOCOTRA]?.trips ?? 0) < 2) continue
    ;(log.letters ??= {})[i] = state
  }
}

/** Switching ribbons is an explicit choice. An old button cannot untie a
 * later letter, change the saddle, or change which campaign is selected. */
export function tieLetter(c: Campaign, site: AerieIndex, expected?: AerieIndex) {
  const log = c.log
  if (!log || !hasPost(c) || !isAerie(site) || packedLetter(c) !== expected) return false
  const letters = log.letters ??= {}
  if (letters[site] && site !== expected) return false
  if (expected !== undefined) delete letters[expected]
  if (site !== expected) letters[site] = 'packed'
  return true
}

type Point = { x: number; y: number }
export const hoopRadius = 1.12
// Follow the site's reserved path from the first instrument to the first
// passage. The middle of each visible ring is within the 1.5 m clear strip.
const bends = [[0, .85, -.58], [-.85, 1.23, .44], [1.21, -1.24, 1.21]] as const

/** The stable object is also the survey pin's anchor. Tracking follows
 * Kindle only if the player pinned the letter on the map. */
export class WindLetter {
  readonly site: AerieIndex
  readonly hoops: readonly Point[]
  readonly heading: number
  #passed = 0
  #launch = -1
  #last = -1
  get passed() { return this.#passed }
  get complete() { return this.#passed === 3 }
  get last() { return this.#last }
  get x() { return this.hoops[Math.min(this.#passed,2)].x }
  get y() { return this.hoops[Math.min(this.#passed,2)].y }
  constructor(site: AerieIndex, route: readonly Point[]) {
    this.site = site
    const a = route[0], b = route[3]
    const distance = Math.hypot(b.x-a.x,b.y-a.y)
    const dx = (b.x-a.x)/distance, dy = (b.y-a.y)/distance
    this.heading = Math.atan2(dx,dy)
    this.hoops = bends[site-SOCOTRA].map((turn,i) => {
      const along = 7 + i * 6.35
      return { x:a.x + dx*along - dy*turn, y:a.y + dy*along + dx*turn }
    })
  }
  step(tick: number, age: number, player: Point) {
    if (this.complete || !Number.isInteger(tick) || !Number.isInteger(age)) return
    const launch = tick-age
    if (age < 0 || age >= SKY_TICKS || launch !== this.#launch) {
      this.#passed = 0
      this.#launch = launch
    }
    if (age < 0 || age >= SKY_TICKS || tick <= this.#last) return
    const dx = player.x-this.x, dy = player.y-this.y
    if (dx*dx + dy*dy <= hoopRadius*hoopRadius) {
      this.#last = tick
      this.#passed++
    }
  }

  /** Only a live, completed crossing can supply the optional proof.
   * No flight clock, transient gate or combat object enters the save. */
  static deliver(c: Campaign, site: number, proof?: WindLetter) {
    if (!proof || typeof proof !== 'object' || !(#passed in proof) || proof.#passed !== 3 ||
        !isAerie(site) || proof.site !== site || !hasPost(c) || !c.log?.mounted ||
        c.voyage !== 'aerie' || c.log.letters?.[site] !== 'packed') return
    c.log.letters[site] = 'sealed'
  }
}
