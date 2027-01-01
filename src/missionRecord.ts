import { flightLog } from './aerie.ts'
import { giftAt, stationStamp, type Station } from './farStations.ts'
import { chapterCount, chapterLimit, type Campaign } from './campaign.ts'
import type { ProgressionState, RecordMode } from './progression.ts'
import { formatTime } from './session.ts'
import { crewNames } from './crewLessons.ts'
import { pageRecord, voyageIndex, rescued, keepsakes } from './voyage.ts'

// Both selectors read the same earned die and record. The original four map
// times are shared, so they cannot prove another hero or a Hard clear.
export function missionRecord(state: ProgressionState, stage: number, station?: Station): { status: string; stamp?: number } {
  const c = state.campaign
  if (!Number.isInteger(stage) || stage < 1 || stage > chapterLimit(c)) return { status: 'LOCKED' }
  if (station !== undefined) {
    if (voyageIndex(c, stage, station) === undefined) return { status:'LOCKED' }
    const best = pageRecord(c, stage, station)?.time
    return best ? { status:'BEST ' + formatTime(best), stamp:stationStamp(station) } : { status:'OPTIONAL' }
  }
  const done = stage <= chapterCount(c)
  if (c.voyage) {
    const index = voyageIndex(c, stage)
    const best = pageRecord(c, stage)?.time
    if (c.voyage === 'aerie') return done && best ? { status: 'BEST ' + formatTime(best), stamp: 14 + stage }
      : { status: 'ACT II · NEXT' }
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
export function crossingReturn(previous: Campaign, current: Campaign, stage: number, station?: Station) {
  if (station !== undefined) {
    const time = pageRecord(current, stage, station)?.time
    if (!time) return
    const name = giftAt(station)
    return previous.log?.stations?.[station]?.time
      ? name + ' · Best crossing ' + formatTime(time) + '.'
      : name + ' · Cabin → Home → Go inside.'
  }
  const index = voyageIndex(current, stage)
  const best = pageRecord(current, stage)?.time
  if (current.voyage === 'aerie' && best) return flightLog(previous) < stage
    ? ['The egg is safe.', 'Kindle has hatched.', 'The sky is open.'][stage - 1] + ' Camp → Nest.'
    : 'Flight log · Best time ' + formatTime(best) + '.'
  if (index === undefined || index >= rescued(current) || !best) return
  const name = crewNames[index]
  return index < rescued(previous)
    ? name + ' is safe. Best crossing ' + formatTime(best) + '.'
    : name + ' is home. ' + keepsakes[index][0] + ' · Cabin → Home.'
}
