import type { Campaign } from './campaign.ts'
import type { RunResult } from './progression.ts'

// Index is always the place on Nine's passenger list. A lesson is a second
// *way* to carry the corresponding keepsake. It never grants a second slot.
export const crewNames = ['Eilidh', 'Cem', 'Rúnar', 'Alva', 'Renzo', 'Nura', 'Bo', 'Tove'] as const
export const crewLessons = [
  ['Fair tide', 'Fill your special meter when you cross into a new sector.', 'Complete field objectives', 4],
  ['Moth light', 'Each level up draws loose XP runes from within 7 m.', 'Gain levels in the field', 18],
  ['Spare turns', 'Start with two extra card banishes.', 'Earn manual weapon practice', 64],
  ['Thread the eye', 'Manual head hits slow ordinary enemies for 1.25 s.', 'Land head hits', 24],
  ['Second take', 'Perfect dodges reset your dash cooldown.', 'Time perfect dodges', 5],
  ['Steady hands', 'Perfect reloads boost direct manual hits by 12% for 4 s.', 'Time perfect reloads', 6],
  ['Spring thaw', 'Recover 3 HP each time you level up in the field.', 'Defeat enemies', 300],
  ['Go down swinging', 'Deal 8% more direct manual damage to bosses.', 'Win campaign or voyage maps', 2],
] as const

export type CrewTraining = { marks: number; taught?: true }
export type CrewBook = Partial<Record<number, CrewTraining>>

function valid(n: unknown) {
  return typeof n === 'number' && Number.isSafeInteger(n) && n > 0 ? n : 0
}

export function readCrew(raw: unknown, count: number): CrewBook | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return
  const book: CrewBook = {}
  let any = false
  for (let i = 0; i < Math.min(count, crewLessons.length); ++i) {
    const row = (raw as CrewBook)[i]
    if (!row || !valid(row.marks) || row.marks > crewLessons[i][3]) continue
    const saved: CrewTraining = { marks: row.marks }
    if (row.marks === crewLessons[i][3] && row.taught === true) saved.taught = true
    book[i] = saved
    any = true
  }
  return any ? book : undefined
}

export const captain = crewNames.length - 1
function learned(book: CrewBook | undefined, i: number) {
  return Number.isInteger(i) && i >= 0 && i < crewLessons.length && book?.[i]?.marks === crewLessons[i][3]
}
export function lessonKnown(c: Campaign, i: number) {
  return learned(c.log?.lessons, i)
}

// The captain closes the distress call. A learned lesson is permanent,
// even if its keepsake has since gone back on the shelf.
export function canAnswer(book: CrewBook | undefined, i: unknown): i is number {
  return typeof i === 'number' && learned(book, captain) && learned(book, i)
}
export function taught(c: Campaign, i: number) {
  return lessonKnown(c, i) && c.log?.lessons?.[i]?.taught === true
}

function earned(i: number, result: RunResult, practiceTime: number) {
  const run = result.run!
  switch (i) {
    case 0:
      if (!result.fieldGoal) return 0
      return result.passage ? Math.min(3, valid(result.passage.signals))
        : 1 + Number(!!result.vein) + Number(!!result.relay && !!result.vein)
    case 1: return Math.max(0, valid(run.level) - 1)
    case 2: return Math.min(1 + 2 * practiceTime,
      Object.values(result.practice ?? {}).reduce<number>((sum, value) => sum + valid(value), 0))
    case 3: return valid(result.hunt?.headHits)
    case 4: return valid(result.perfectDodges)
    case 5: return valid(result.perfectReloads)
    case 6: return valid(run.kills)
    case 7: return Number(result.outcome === 'victory' && !!result.relay && !!result.vein && !!result.fieldGoal)
    default: return 0
  }
}

// Called on the same transactional copy as the run receipt, *before* a rescue
// can unlock a new slot. Leave early or die and the work you did still counts.
export function studyWithCrew(c: Campaign, packed: number | undefined, result: RunResult, vaultTime?: number) {
  if (packed === undefined || result.souvenir !== packed || !c.log || !result.id || !result.run || !result.activity) return
  // Only Rúnar studies manual hits. The other seven lessons use the surface.
  const lessonTime = packed === 2 ? vaultTime : undefined
  if (!lessonTime && (!valid(result.run.time) || !(result.activity.contact || valid(result.run.kills)))) return
  const total = crewLessons[packed][3]
  const current = c.log.lessons?.[packed]?.marks ?? 0
  if (current >= total) return
  const gain = earned(packed, result, lessonTime ?? result.run.time)
  if (gain <= 0) return
  const book = c.log.lessons ??= {}
  book[packed] = { marks: Math.min(total, current + gain) }
}
