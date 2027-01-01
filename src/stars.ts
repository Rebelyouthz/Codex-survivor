import type { ProgressionState } from './progression.ts'
import type { Hunt } from './huntLedger.ts'

// This is also the row order of the field artist's sheet. The last cell is the Ringbreaker.
export const folios = [
  ['skeletons', 'Bone guard'], ['wolves', 'Werewolves'], ['spiders', 'Weavers'], ['mantids', 'Mantids'], ['kings', 'Kings'],
  ['goats', 'Goatfolk'], ['witches', 'Witches'], ['hounds', 'Hounds'], ['giants', 'Giants'], ['vampires', 'Vampires'],
  ['cult', 'The cult'], ['frost', 'Frostborn'], ['scales', 'Scale guard'], ['drakes', 'Draconians'], ['demons', 'Demons'],
  ['grave', 'Grave host'], ['visitors', 'Visitors'], ['bats', 'Night bats'], ['worms', 'Burrowers'],
] as const satisfies readonly (readonly [keyof Hunt,string])[]

export const medalPairs = [
  ['Legacy of the Edge', 'red-saw', 'red-wheel'],
  ['Eye for Detail', 'eye', 'green-glass'],
  ['Skybound', 'canopy', 'red-flight'],
  ['Under One Moon', 'bone-road', 'ossuary'],
  ['Black Mass', 'choir', 'dirge'],
  ['The Price of Blood', 'dawn', 'blood-price'],
  ['Line of Steel', 'cuts', 'coil'],
  ['Heart of the Web', 'silk', 'spool'],
] as const

// The first clear of each of the four original maps is attested by its Threat unlock.
// Codex and medal awards belong to immutable milestones. Reading a page, reloading,
// changing campaign or spending a socket stone never changes their value.
export function stars(s: ProgressionState) {
  const codex = folios.reduce((sum,[key]) => sum + Number(s.ledger.hunt[key] > 0), 0)
  const medals = s.ledger.claimed
  const badges = medalPairs.reduce((sum,[,l,r]) => sum + Number(medals.includes(l) && medals.includes(r)),0)
  const chapters = s.threat.filter(n => n > 0).length
  const hunts = chapters * 18 + s.constellation.encores * 3
  const earned = codex + medals.length + badges * 3 + hunts
  return { codex, badges, chapters, hunts, earned, balance: Math.max(0,earned - s.constellation.spent) }
}

export function starReceipt(before: ProgressionState, after: ProgressionState) {
  const a = stars(before), b = stars(after)
  if (b.earned <= a.earned) return
  const newPages = folios.filter(([key]) => !before.ledger.hunt[key] && after.ledger.hunt[key])
  const pages = newPages.slice(0,2).map(([,name]) => name).join(', ')
  const detail = [
    newPages.length ? 'Codex · ' + pages + (newPages.length > 2 ? ' +' + (newPages.length-2) : '') : '',
    b.hunts > a.hunts ? (b.chapters > a.chapters ? 'First clear +18' : 'Boss +3') : '',
    b.balance + ' saved',
  ].filter(Boolean).join(' · ')
  return { key:'star-gem', label:'Star Gems', amount:b.earned - a.earned, rarity:'Legendary', detail }
}

export const starStock = [
  { id: 'arcfork', kind: 'arm', cost: 60 },
  { id: 'sunjaw', kind: 'arm', cost: 60 },
  { id: 'thornjack', kind: 'arm', cost: 60 },
  { id: 'cold-front', kind: 'card', cost: 56 },
  { id: 'pyre', kind: 'card', cost: 56 },
  { id: 'frenzy', kind: 'card', cost: 56 },
  { id: 'night-bands', kind: 'gear', cost: 58 },
  { id: 'night-drop', kind: 'gear', cost: 58 },
  { id: 'night-shards', kind: 'gear', cost: 58 },
] as const
export type StarOffer = (typeof starStock)[number]
export function readOrders(value: unknown): string[] {
  return Array.isArray(value) ? starStock.filter(o => value.includes(o.id)).map(o => o.id) : []
}

/** Enhancing applies to a particular copy, even if its owner also has a forged spare. */
export function starStep(rarity: string) {
  return rarity === 'Legendary' ? { cost: 18, grade: 'Relic' as const }
       : rarity === 'Relic' ? { cost: 26, grade: 'Mythical' as const } : undefined
}

export function soldStar(s: ProgressionState, offer: StarOffer) {
  return s.constellation.orders.includes(offer.id) || (offer.kind === 'card' &&
    s.vault.some(card => card.id === offer.id && card.rarity === 'Mythical' && (card.level ?? 1) >= 2))
}
