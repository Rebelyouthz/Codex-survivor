import { missionRecord } from './missionRecord.ts'
import type { ProgressionState, RecordMode } from './progression.ts'
import { missions } from './session.ts'
import { books, bookOpen, pageRecord } from './voyage.ts'
import { sites } from './voyageSites.ts'

// Liv keeps the little details that would never go in the official report.
const lines = [
  'Sera’s crooked little finger, pressed into the chalk. My hand still fits round hers.',
  'My watch has one second left. I tilt the glass and the aurora comes back.',
  'I poured two coffees at the empty station. I took my time walking back with them.',
  'Three knocks from Sera. Two from me. The little dent in our door is getting deeper.',
  'Eilidh let me hold the compass to my ear. Four notes, a breath, then four more.',
  'Cem made me swear to check the lamp for loose teeth. I check it every night.',
  'Rúnar tapped the dents in the copper pipe. My heart kept going when he stopped.',
  'Alva saved a button from the rose garden. This morning I found it on my coat.',
  'Renzo taught me to read my own lips. I was making a joke. We laughed the second time.',
  'Nura poured me the ninth cup. I remembered my manners this time.',
  'Bo let Inez finish the forecast. Nobody reached for the switch.',
  'Tove tied Nine to our bridge. I counted the chairs twice. We had enough.',
]

export const atlasSize = missions.length + sites.length

export type Postcard = {
  stamp: number
  place: string
  region: string
  latitude: string
  note: string
  fastest?: number
  most?: number
}

// The album belongs to the house, regardless of which hero or book is
// selected. Project each route without switching the player's campaign.
export function travelPages(state: ProgressionState): Postcard[] {
  const pages: Postcard[] = []
  if (!state.homestead.active || !state.campaign.cleared.liv) return pages
  for (const book of [undefined, ...books]) {
    if (book && !bookOpen(state.campaign, book)) continue
    const campaign = { ...state.campaign, hero: 'liv' as const, hard: !!book, voyage: book }
    const route = { ...state, campaign }
    for (let stage = 1; stage <= missions.length; stage++) {
      const { stamp } = missionRecord(route, stage)
      if (stamp === undefined) break
      const { location, coordinate } = book ? sites[stamp - missions.length] : missions[stamp]
      const [place, region] = location.split(' · ')
      const record = book ? pageRecord(campaign, stage) : state.records[('map' + stage) as RecordMode]
      // A time is a winning run. Kills are an independent high across all attempts.
      pages.push({
        stamp, place, region, latitude: coordinate, note: lines[stamp],
        fastest: record?.time || undefined,
        most: record?.kills || undefined,
      })
    }
  }
  return pages
}
