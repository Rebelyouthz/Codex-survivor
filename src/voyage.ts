import { canAnswer, crewLessons, readCrew, taught, type CrewBook } from './crewLessons.ts'
import { THREAT_MAX } from './threat.ts'
import type { Campaign } from './campaign.ts'
import type { RunRecord, RunResult } from './progression.ts'

// A voyage has four chapter slots of its own. Never use these local stage
// numbers for the original mission records, achievement flags or unlocks.
export const books = ['soundings', 'eclipse'] as const
export type Book = typeof books[number]
export const isBook = (key: unknown): key is Book => key === 'soundings' || key === 'eclipse'
export const bookTitle = { soundings: 'The Lost Hours', eclipse: 'Nine Lives' }
export const bookDifficulty = { soundings: 'Hard', eclipse: 'Eclipse' }
export const offsetFor = (book: Book) => book === 'soundings' ? 0 : 4
export const voyagePrefix = (index: number) => books[Math.floor(index / 4)] + '-a' + (index % 4 + 1) + '-'
export const isVoyage = (id: unknown): id is number =>
  typeof id === 'number' && Number.isInteger(id) && id >= 0 && id < 8

type RecordPage = RunRecord & {
  signals: number
  threat: number
  trips: number
}
export type ShipsLog = {
  pages: RecordPage[]
  carrying?: number
  lessons?: CrewBook
  watch?: number
  reply?: number
}
export type PassageReceipt = {
  index: number
  signals: number
  /** Set after a successful finisher, including a final check-in on Nine. */
  rescued: boolean
}

export const keepsakes = [
  ['Brass compass', 'Charge voyage and campaign objectives 20% faster.'],
  ['Miner’s lamp', 'Recover 8 extra HP at each sector crossing.'],
  ['Condenser coil', 'Start the expedition with one extra reroll.'],
  ['Fresnel lens', 'Manual head hits gain 10% damage.'],
  ['Silver mask', 'Dash recharges 10% faster.'],
  ['Painted flask', 'Perfect reloads heal 3 HP, once every 8 s.'],
  ['Seed canister', 'Reach XP runes from 0.65 m further away.'],
  ['Nine’s lifebuoy', 'Once per expedition, survive a fatal hit with 12 HP and 2 s of shelter.'],
] as const

export const page = (): RecordPage => ({
  time: 0, score: 0, kills: 0, level: 0, depth: 0, signals: 0, threat: 0, trips: 0,
})
function read(n: unknown, limit = 999999999) {
  return typeof n === 'number' && Number.isSafeInteger(n) && n > 0 && n <= limit ? n : 0
}

/** A saved pointer, score, elapsed time or stack of souvenirs is insufficient
 * on its own. Only consecutive pages with the three signals and a victory
 * time open the next crossing. A failed expedition can still leave a page. */
export function restoreLog(raw: unknown): ShipsLog | undefined {
  if (!raw || typeof raw !== 'object') return
  const { pages, carrying } = raw as Partial<ShipsLog>
  if (!Array.isArray(pages)) return
  const log: ShipsLog = { pages: [] }
  let cleared = 0
  for (const saved of pages.slice(0, 8)) {
    if (!saved || typeof saved !== 'object' || !read(saved.trips)) break
    const row = page()
    for (const key of ['trips','score','kills','level','depth'] as const) row[key] = read(saved[key])
    row.signals = read(saved.signals, 3)
    if (row.signals === 3 && row.kills && row.level) row.time = read(saved.time)
    log.pages.push(row)
    if (!row.time) break
    row.threat = Math.max(1, read(saved.threat, THREAT_MAX))
    cleared++
  }
  if (isVoyage(carrying) && carrying < cleared) log.carrying = carrying
  const watch = (raw as ShipsLog).watch
  if (isVoyage(watch) && watch < cleared) log.watch = watch
  const lessons = readCrew((raw as ShipsLog).lessons, cleared)
  if (lessons) log.lessons = lessons
  const reply = (raw as ShipsLog).reply
  if (canAnswer(lessons, reply)) log.reply = reply
  return log.pages.length ? log : undefined
}

export function rescued(c: Campaign) {
  const pages = c.log?.pages
  let cleared = 0
  while (pages?.[cleared]?.time && cleared < 8) cleared++
  return cleared
}
export function onWatch(c?: Campaign) {
  if (!c?.log || c.cleared.liv !== 4) return
  const n = rescued(c)
  if (n) return isVoyage(c.log.watch) && c.log.watch < n ? c.log.watch : n - 1
}
export function nextWatch(c: Campaign) {
  const who = onWatch(c)
  if (who !== undefined && c.log) c.log.watch = (who + 1) % rescued(c)
}

export function bookOpen(c: Campaign, book: Book) {
  return isBook(book) && c.cleared.liv === 4 && rescued(c) >= offsetFor(book)
}
export function voyageIndex(c: Campaign, stage: number) {
  if (!c.voyage || !bookOpen(c, c.voyage) || !Number.isInteger(stage) || stage < 1 || stage > 4) return
  return offsetFor(c.voyage) + stage - 1
}
export function pageRecord(c: Campaign, stage: number) {
  const index = voyageIndex(c, stage)
  return index === undefined ? undefined : c.log?.pages[index]
}
export function carried(c: Campaign) {
  const item = c.log?.carrying
  return isVoyage(item) && item < rescued(c) && c.cleared.liv === 4 ? item : undefined
}
export function souvenirName(c: Campaign, index: number) {
  return taught(c, index) ? crewLessons[index][0] : keepsakes[index][0]
}
export function souvenirEffect(c: Campaign, index: number) {
  return taught(c, index) ? crewLessons[index][1] : keepsakes[index][1]
}
export function crossingThreat(c: Campaign, stage: number, original: number) {
  return c.voyage ? pageRecord(c, stage)?.threat ?? 0 : original
}

export function voyageReceipt(c: Campaign, stage: number, r: RunResult) {
  const { run, passage } = r
  if (!passage) return !c.voyage || (!r.activity && r.outcome !== 'victory' && !run?.mode.startsWith('map'))
  if (!c.voyage || !isVoyage(passage.index) || passage.index !== voyageIndex(c, stage) || passage.index > rescued(c) ||
      !r.id || !r.activity || !run || run.mode !== 'map' + stage || !Number.isInteger(passage.signals) ||
      passage.signals < 0 || passage.signals > 3 || passage.rescued !== (r.outcome === 'victory')) return false
  if (r.threat !== undefined && (!Number.isInteger(r.threat) || r.threat < 0 ||
      r.threat > (c.log?.pages[passage.index]?.threat ?? 0))) return false
  return !passage.rescued || (passage.signals === 3 && !!r.vein && !!r.relay && !!r.fieldGoal &&
    read(run.time) > 0 && read(run.level) > 0 && read(run.kills) > 0)
}
export function notePassage(c: Campaign, data: PassageReceipt) {
  const log = c.log ??= { pages: [] }
  const row = log.pages[data.index] ??= page()
  row.signals = Math.max(row.signals, data.signals)
  row.trips = Math.min(row.trips + 1, 999999999)
  return row
}
