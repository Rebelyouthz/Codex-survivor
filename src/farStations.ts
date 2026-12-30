import type { Campaign } from './campaign.ts'

// Stations use the combat scale of sector route 4. They are never indexes
// into the crew roster, watch, count of rescues or keepsake cabinet.
export const PHAROS = 16, ARECIBO = 17
export const stations = [PHAROS, ARECIBO] as const
export type Station = typeof stations[number]
export const isStation = (id: unknown): id is Station => id === PHAROS || id === ARECIBO
export const stationFor = (book: Campaign['voyage']) =>
  book === 'soundings' ? PHAROS : book === 'eclipse' ? ARECIBO : undefined
export const doorsAt = (id: Station) => id === PHAROS ? 4 : 8
export const stationPrefix = (id: Station) => id === PHAROS ? 'soundings-a5-' : 'eclipse-a5-'
export const giftAt = (id: Station) => id === PHAROS ? 'Sea glass lantern' : 'Arecibo star chart'
export const tokenPrize = (id: number) => id < 4 || id === PHAROS ? 1 : 2

// Existing serials are permanent. 12 belongs to Giza, 13 and 14 to the
// optional stations. The art lookup is explicitly separate from the stamp.
export const stationStamp = (id: Station) => id === PHAROS ? 13 : 14
export const stampedStation = (stamp: number) => stamp === 13 ? PHAROS : stamp === 14 ? ARECIBO : undefined


// The same nine lamps outline the rescue ship on Liv's paper chart and in
// the brass inlay over the oven. Coordinates refer to the chart in the loft.
export const shipLamps = [[170,26],[185,44],[242,44],[264,26],[239,31],[233,19],[214,14],[214,31],[193,31]] as const
export const earnedStationGift = (time = 0) => Number.isSafeInteger(time) && time > 0
