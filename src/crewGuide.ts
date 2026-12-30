import type { Campaign } from './campaign.ts'
import { captain, crewLessons, crewNames, lessonKnown } from './crewLessons.ts'
import { onWatch, rescued } from './voyage.ts'

// The visitor on the jetty changes after a return. A lesson never waits
// on that rotation. Every recovered portrait stays available in the Cabin.
export function jettyGuide(c: Campaign) {
  const who = onWatch(c)
  if (who === undefined || rescued(c) !== crewNames.length) return ''
  const here = crewNames[who] + ' is at the jetty. '
  const reply = c.log?.reply
  if (reply !== undefined) return here + 'Read ' + crewNames[reply] + '’s reply in the Keepsake case.'
  if (lessonKnown(c, captain)) return here + 'Answer the last signal in Cabin → Home → Keepsake case → Tove.'
  const wins = c.log?.lessons?.[captain]?.marks ?? 0
  return here + 'Carry Nine’s lifebuoy from the Keepsake case. Win campaign or voyage maps · ' +
    wins + '/' + crewLessons[captain][3] + '.'
}
