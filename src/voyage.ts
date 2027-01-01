import { restoreWater, type WaterLog } from './nestFlood.ts'
import { restoreLetters, type Letters } from './aeriePost.ts'
import { SOCOTRA, eyries, flightLog, isAerie, watchLimit } from './aerie.ts'
import { doorsAt, isStation, stationFor, stationPrefix, stations, type Station } from './farStations.ts'
import { canAnswer, crewLessons, readCrew, taught, type CrewBook } from './crewLessons.ts'
import { isCourse, readCourses, type Course } from './voyageChoice.ts'
import { THREAT_MAX } from './threat.ts'
import type { Campaign } from './campaign.ts'
import type { RunRecord, RunResult } from './progression.ts'

// A voyage has four chapter slots of its own. Never use these local stage
// numbers for the original mission records, achievement flags or unlocks.
export const books = ['soundings', 'eclipse'] as const
// The crew's books index berths 0–7. The dragon has a separate three-page log.
export const stories = ['aerie', ...books] as const
export type Book = typeof stories[number]
export const isBook = (key: unknown): key is Book => key === 'aerie' || key === 'soundings' || key === 'eclipse'
export const bookTitle = { aerie: 'A Borrowed Sky', soundings: 'The Lost Hours', eclipse: 'Nine Lives' }
export const bookDifficulty = { aerie: 'Act II', soundings: 'Hard', eclipse: 'Eclipse' }
export const offsetFor = (book: Book) => book === 'aerie' ? SOCOTRA : book === 'soundings' ? 0 : 4
export const voyagePrefix = (index: number) => isAerie(index) ? 'aerie-a' + (index - SOCOTRA + 1) + '-'
  : isStation(index) ? stationPrefix(index) : books[Math.floor(index / 4)] + '-a' + (index % 4 + 1) + '-'
export const isVoyage = (id: unknown): id is number =>
  typeof id === 'number' && Number.isInteger(id) && id >= 0 && id < 8

type RecordPage = RunRecord & {
  courses?: Course[]
  signals: number
  threat: number
  trips: number
}
export type ShipsLog = {
  pages: RecordPage[]
  aerie?: RecordPage[]
  care?: number
  mounted?: boolean
  firewatch?: number
  letters?: Letters
  water?: WaterLog
  stations?: Partial<Record<Station, RecordPage>>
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
  course?: Course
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

function readPage(saved: Partial<RecordPage> | undefined) {
  if (!saved || typeof saved !== 'object' || !read(saved.trips)) return
  const row = page()
  for (const key of ['trips','score','kills','level','depth'] as const) row[key] = read(saved[key])
  row.signals = read(saved.signals, 3)
  if (row.signals === 3 && row.kills && row.level) row.time = read(saved.time)
  if (row.time) row.threat = Math.max(1, read(saved.threat, THREAT_MAX))
  return row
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
    const row = readPage(saved)
    if (!row) break
    if (row.time) {
      const courses = readCourses(cleared, saved.courses)
      if (courses) row.courses = courses
    }
    log.pages.push(row)
    if (!row.time) break
    cleared++
  }
  const extras = (raw as ShipsLog).stations
  if (extras && typeof extras === 'object' && !Array.isArray(extras)) {
    for (const id of stations) {
      if (cleared < doorsAt(id)) continue
      const row = readPage(extras[id])
      if (row) (log.stations ??= {})[id] = row
    }
  }
  if (isVoyage(carrying) && carrying < cleared) log.carrying = carrying
  const watch = (raw as ShipsLog).watch
  if (isVoyage(watch) && watch < cleared) log.watch = watch
  const lessons = readCrew((raw as ShipsLog).lessons, cleared)
  if (lessons) log.lessons = lessons
  const reply = (raw as ShipsLog).reply
  if (canAnswer(lessons, reply)) log.reply = reply
  const dragon = (raw as ShipsLog).aerie
  if (Array.isArray(dragon)) {
    let milestones = 0
    for (const saved of dragon.slice(0, eyries.length)) {
      const row = readPage(saved)
      if (!row) break
      ;(log.aerie ??= []).push(row)
      if (!row.time) break
      milestones++
    }
    const care = read((raw as ShipsLog).care, milestones)
    if (care) log.care = care
    const nights = read((raw as ShipsLog).firewatch, watchLimit(care))
    if (nights) log.firewatch = nights
    restoreLetters(log, (raw as ShipsLog).letters)
    restoreWater(log, (raw as ShipsLog).water)
    if (care === eyries.length && (raw as ShipsLog).mounted === true) log.mounted = true
  }
  return log.pages.length || log.aerie?.length ? log : undefined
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
  return isBook(book) && c.cleared.liv === 4 && (book === 'aerie' || rescued(c) >= offsetFor(book))
}
export function stationAccess(c: Campaign, id: unknown): id is Station {
  return isStation(id) && stationFor(c.voyage) === id && c.cleared.liv === 4 && rescued(c) >= doorsAt(id)
}

export function voyageIndex(c: Campaign, stage: number, station?: Station) {
  if (station !== undefined) return stage === 4 && stationAccess(c, station) ? station : undefined
  if (!c.voyage || !bookOpen(c, c.voyage) || !Number.isInteger(stage) || stage < 1 || stage > 4) return
  if (c.voyage === 'aerie') return stage <= flightLog(c) + 1 ? eyries[stage - 1] : undefined
  return offsetFor(c.voyage) + stage - 1
}
export function pageRecord(c: Campaign, stage: number, station?: Station) {
  const index = voyageIndex(c, stage, station)
  if (isStation(index)) return c.log?.stations?.[index]
  if (isAerie(index)) return c.log?.aerie?.[index - SOCOTRA]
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
export function crossingThreat(c: Campaign, stage: number, original: number, station?: Station) {
  return c.voyage ? pageRecord(c, stage, station)?.threat ?? 0 : original
}

export function voyageReceipt(c: Campaign, stage: number, r: RunResult) {
  const { run, passage } = r
  if (!passage) return !c.voyage || (!r.activity && r.outcome !== 'victory' && !run?.mode.startsWith('map'))
  const station = isStation(passage.index) ? passage.index : undefined
  if (station === undefined && !isAerie(passage.index) && (!isVoyage(passage.index) || passage.index > rescued(c))) return false
  if (!c.voyage || passage.index !== voyageIndex(c, stage, station) ||
      !r.id || !r.activity || !run || run.mode !== 'map' + stage || !Number.isInteger(passage.signals) ||
      passage.signals < 0 || passage.signals > 3 || passage.rescued !== (r.outcome === 'victory')) return false
  if (r.threat !== undefined && (!Number.isInteger(r.threat) || r.threat < 0 ||
      r.threat > (pageRecord(c, stage, station)?.threat ?? 0))) return false
  return !passage.rescued || (passage.signals === 3 && !!r.vein && !!r.relay && !!r.fieldGoal &&
    read(run.time) > 0 && read(run.level) > 0 && read(run.kills) > 0)
}
export function notePassage(c: Campaign, data: PassageReceipt) {
  const log = c.log ??= { pages: [] }
  const row = isStation(data.index) ? ((log.stations ??= {})[data.index] ??= page())
    : isAerie(data.index) ? ((log.aerie ??= [])[data.index - SOCOTRA] ??= page())
    : (log.pages[data.index] ??= page())
  if (data.rescued && data.signals === 3 && isCourse(data.index, data.course)) {
    const courses = row.courses ??= []
    if (!courses.includes(data.course)) courses.push(data.course)
  }
  row.signals = Math.max(row.signals, data.signals)
  row.trips = Math.min(row.trips + 1, 999999999)
  return row
}
