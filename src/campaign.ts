import { flightLog } from './aerie.ts'
import { bookDifficulty, bookOpen, bookTitle, isBook, offsetFor, rescued, restoreLog, type Book, type ShipsLog } from './voyage.ts'
// The camp, loadout and loot are shared. Each route keeps its own last
// consecutive victory, so visiting a cleared map never skips a chapter.
export const HEROES = ['liv', 'sera', 'inez'] as const
export type CampaignHero = (typeof HEROES)[number]
type Progress = Record<CampaignHero, number>
export type Campaign = { hero: CampaignHero; hard: boolean; cleared: Progress; hardCleared: Progress; voyage?: Book; log?: ShipsLog }
export const heroNames = { liv: 'Liv', sera: 'Sera', inez: 'Inez' } as const
export const storyNames = { liv: 'The Red Thread', sera: 'The Empty Chair', inez: 'The Last Receipt' } as const

export function isHero(id: unknown): id is CampaignHero {
  return id === 'liv' || id === 'sera' || id === 'inez'
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}
}

function cleared(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 4 ? value : 0
}

/** The unlock comes from the original profile's actual victory evidence,
 * never from a saved selector, an unlocked fourth map or a chapter counter. */
export function campaignFrom(raw: unknown, liv: number): Campaign {
  const saved = liv === 4 ? record(raw) : {}
  const normal = record(saved.cleared)
  const hard = record(saved.hardCleared)
  const hardCleared = { liv: cleared(hard.liv), sera: cleared(hard.sera), inez: cleared(hard.inez) }
  const campaign: Campaign = {
    hero: isHero(saved.hero) ? saved.hero : 'liv',
    hard: saved.hard === true,
    cleared: {
      liv,
      sera: Math.max(cleared(normal.sera), hardCleared.sera),
      inez: Math.max(cleared(normal.inez), hardCleared.inez),
    },
    hardCleared,
  }
  const log = restoreLog(saved.log)
  if (log) campaign.log = log
  if (isBook(saved.voyage) && bookOpen(campaign, saved.voyage)) {
    campaign.hard = true
    campaign.voyage = saved.voyage
  }
  return campaign
}

export function chapterCount(c: Campaign, hero?: CampaignHero, hard = c.hard) {
  if (!hero && c.voyage === 'aerie') return flightLog(c)
  if (!hero && c.voyage) return Math.max(0, Math.min(4, rescued(c) - offsetFor(c.voyage)))
  return (hard ? c.hardCleared : c.cleared)[hero ?? c.hero]
}

export function chapterLimit(c: Campaign) {
  return Math.min(c.voyage === 'aerie' ? 3 : 4, chapterCount(c) + 1)
}

export function winChapter(c: Campaign, stage: number) {
  if (c.voyage || stage !== chapterCount(c) + 1) return
  c.cleared[c.hero] = Math.max(c.cleared[c.hero], stage)
  if (c.hard) c.hardCleared[c.hero] = stage
}

export function campaignLabel(c: Campaign) {
  if (c.voyage) return bookTitle[c.voyage] + ' · ' + bookDifficulty[c.voyage]
  return heroNames[c.hero] + (c.hard ? ' · Hard' : ' · Story')
}

export function campaignScene(c: Campaign, key: string) {
  if (c.voyage) return c.voyage + '-' + key
  return c.hero === 'liv' ? key : c.hero + '-' + key
}

// A finished chapter improves the signature move on subsequent sorties,
// including Hard replays. No extra slots or permanent profile stat writes.
export const pulseDamage = (marks: number) => 20 + 4 * marks
export const chamberPercent = (marks: number) => 24 + 4 * marks
export const hardDamage = 1.2
export const hardPace = 1.1

export const eclipseDamage = 1.32
export const eclipsePace = 1.15
