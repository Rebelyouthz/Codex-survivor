import type { FeatId } from './feats.ts'

/**
 * The road Liv takes once a run, when she has grown enough to be asked. A calling changes how she
 * fights at once, brings a rite to let loose, and puts three cards of its own in the deck.
 */
export type CallingId = 'huntress' | 'herald' | 'reaver' | 'keeper' | 'winter' | 'ember' | 'singer'
export type CallingCard = 'gift' | 'rite' | 'oath'
export interface Calling {
  id: CallingId
  name: string
  /** Who she becomes, in a line. */
  line: string
  gift: string
  giftText: string
  rite: FeatId
  riteName: string
  riteText: string
  oath: string
  oathText: string
  tint: string
}

/** The level that asks. */
export const CALLING_LEVEL = 15
export const CALLINGS: readonly Calling[] = [
  {
    id: 'huntress',
    name: 'Moon Huntress',
    line: 'The night looses arrows for her.',
    gift: 'Ghost Arrows',
    giftText: 'Every sixth weapon hit looses three spirit arrows that find their own way.',
    rite: 'arrowfall',
    riteName: 'Arrowfall',
    riteText: 'For three seconds the sky empties its quiver over everything around you.',
    oath: 'Long Draw',
    oathText: 'Ranged weapons hit harder.',
    tint: '#a9d8ff',
  },
  {
    id: 'herald',
    name: 'Storm Herald',
    line: 'She points, and the sky answers.',
    gift: 'Answering Sky',
    giftText: 'Every tenth weapon hit calls a bolt on its target, and it jumps to two more.',
    rite: 'judgement',
    riteName: 'Judgement',
    riteText: 'Sixteen bolts strike the strongest foes in sight, one after the other.',
    oath: 'Charged Air',
    oathText: 'Attack faster.',
    tint: '#c3b2ff',
  },
  {
    id: 'reaver',
    name: 'Red Reaver',
    line: 'The closer to death, the harder she hits.',
    gift: 'Open Veins',
    giftText: 'The more life you miss, the more damage you deal, and weapon hits give a little of it back.',
    rite: 'bloodmoon',
    riteName: 'Blood Moon',
    riteText: 'For seven seconds you strike harder and faster, every kill heals, and nothing can kill you.',
    oath: 'Thick Blood',
    oathText: 'More maximum health.',
    tint: '#ff6a5e',
  },
  {
    id: 'keeper',
    name: 'Stone Keeper',
    line: 'The circle was old before the world had names.',
    gift: 'Standing Ward',
    giftText: 'A ward of stone takes a blow for you every nine seconds and bursts outward.',
    rite: 'standingstones',
    riteName: 'Standing Stones',
    riteText: 'Eight stones break out of the ground, hold the circle for five seconds, then fall outward.',
    oath: 'Old Granite',
    oathText: 'Take less damage.',
    tint: '#e0c795',
  },
  {
    id: 'winter',
    name: 'Winter’s Daughter',
    line: 'Where she walks, the ground remembers ice.',
    gift: 'Bitter Cold',
    giftText: 'Foes close to you freeze over and take more damage from everything.',
    rite: 'longnight',
    riteName: 'Long Night',
    riteText: 'Everything in sight freezes solid for three seconds. Then it shatters.',
    oath: 'Snow Blind',
    oathText: 'A better chance to dodge.',
    tint: '#9ff1ff',
  },
  {
    id: 'ember',
    name: 'Ember Witch',
    line: 'She carries the last fire, and it is hungry.',
    gift: 'Wildfire Heart',
    giftText: 'Every third foe you fell goes up in flames and takes its neighbours with it.',
    rite: 'fallingsky',
    riteName: 'Falling Sky',
    riteText: 'Fourteen burning stones come down where the crowd is thickest.',
    oath: 'Kindling',
    oathText: 'Fire, poison and bleeding bite deeper, and blasts reach farther.',
    tint: '#ffa04d',
  },
  {
    id: 'singer',
    name: 'Grave Singer',
    line: 'The dead do not rest. They listen.',
    gift: 'Restless Dead',
    giftText: 'Every fifth foe you fell leaves a wisp that hunts the living.',
    rite: 'choir',
    riteName: 'The Choir',
    riteText: 'Twenty-six wisps rise around you and go hunting.',
    oath: 'Borrowed Time',
    oathText: 'Automatic powers recover faster.',
    tint: '#8dffc0',
  },
]
export const callingOf = (id: string | undefined) => CALLINGS.find((calling) => calling.id === id)

/** The three cards a calling puts in the deck. */
export function callingCards(id: CallingId) {
  const calling = callingOf(id)!
  return [
    { id: id + '-gift', title: calling.gift, description: 'Strengthens the gift. ' + calling.giftText },
    { id: id + '-rite', title: calling.riteName, description: 'A stronger rite, and it returns sooner.' },
    { id: id + '-oath', title: calling.oath, description: calling.oathText },
  ].map((card) => ({ ...card, rarity: 'Rare' as const, kind: 'stat' as const }))
}
export const ALL_CALLING_CARDS = CALLINGS.flatMap((calling) => callingCards(calling.id))

/** What a rank's worth of each card gives. The numbers stand here once, for the fight and for the card. */
export const CALLING = {
  /** The gift grows by this share for every rank. */
  gift: 0.16,
  /** So does the blow of the rite, and it fills this much faster. */
  rite: 0.17,
  haste: 0.05,
  oath: { huntress: 0.07, herald: 0.05, reaver: 12, keeper: 0.04, winter: 0.025, ember: 0.08, singer: 0.035 },
} as const
export function callingMetric(id: string, strength: number) {
  const [name, part] = id.split('-') as [CallingId, CallingCard]
  const round = (n: number) => (Math.round(n * 10) / 10).toString()
  if (part === 'gift') return '+' + round(100 * CALLING.gift * strength) + '% gift'
  if (part === 'rite')
    return (
      '+' + round(100 * CALLING.rite * strength) + '% rite · +' + round(100 * CALLING.haste * strength) + '% charge'
    )
  const n = CALLING.oath[name] * strength
  return {
    huntress: '+' + round(100 * n) + '% ranged damage',
    herald: '+' + round(100 * n) + '% tempo',
    reaver: '+' + round(n) + ' max HP',
    keeper: '−' + round(100 * n) + '% damage taken',
    winter: '+' + round(100 * n) + '% chance to dodge',
    ember: '+' + round(100 * n) + '% damage over time · +' + round(50 * n) + '% area',
    singer: '−' + round(100 * n) + '% cooldown',
  }[name]
}
/** Three roads out of the seven, the same three for the same dive. */
export function offerCallings(random: () => number) {
  const left = CALLINGS.map((calling) => calling.id)
  return Array.from({ length: 3 }, () => left.splice(Math.floor(random() * left.length), 1)[0]!)
}
