import { chapterCount, chapterLimit, type Campaign } from './campaign.ts'
import type { ProgressionState, RecordMode } from './progression.ts'
import { formatTime } from './session.ts'
import { crewNames } from './crewLessons.ts'
import { pageRecord, voyageIndex, rescued, keepsakes } from './voyage.ts'

// Both selectors read the same earned die and record. The original four map
// times are shared, so they cannot prove another hero or a Hard clear.
export function missionRecord(state: ProgressionState, stage: number): { status: string; stamp?: number } {
  const c = state.campaign
  if (!Number.isInteger(stage) || stage < 1 || stage > chapterLimit(c)) return { status: 'LOCKED' }
  const done = stage <= chapterCount(c)
  if (c.voyage) {
    const index = voyageIndex(c, stage)
    const best = pageRecord(c, stage)?.time
    return done && index !== undefined && best
      ? { status: 'BEST ' + formatTime(best), stamp: 4 + index }
      : { status: 'NEXT CROSSING' }
  }
  const alternate = c.hard || c.hero !== 'liv'
  if (!done) return { status: alternate ? 'NEXT CHAPTER' : '8 MIN' }
  const best = state.records[('map' + stage) as RecordMode].time
  return { status: !alternate && best ? 'BEST ' + formatTime(best) : 'COMPLETE', stamp: stage - 1 }
}

/** Only the first successful crossing brings a passenger and keepsake home. */
export function crossingReturn(previous: Campaign, current: Campaign, stage: number) {
  const index = voyageIndex(current, stage)
  const best = pageRecord(current, stage)?.time
  if (index === undefined || index >= rescued(current) || !best) return
  const name = crewNames[index]
  return index < rescued(previous)
    ? name + ' is safe. Best crossing ' + formatTime(best) + '.'
    : name + ' is home. ' + keepsakes[index][0] + ' · Cabin → Home.'
}
