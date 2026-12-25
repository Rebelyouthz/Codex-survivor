import type { Good } from './goods.ts'

/** Where things can lie in the woods round the camp. Only a few of the places hold anything at a time. */
export const CAMP_GROUND: readonly (readonly [Good, number, number])[] = [
  ['stone', -4, -13.8],
  ['wood', -12.8, 2],
  ['wood', -15, 6],
  ['ore', -19, -2],
  ['scrap', -17, -11],
  ['wood', -12, -15],
  ['essence', -21, 4],
  ['stone', -4, 17],
  ['scrap', 4, 15],
  ['wood', 10, 13],
  ['ore', 15, 8],
  ['stone', 13, 3],
  ['scrap', 18, -3],
  ['wood', 14, -8],
  ['stone', 13, -16],
  ['ore', 8, -14],
  ['essence', 3, -17],
  ['essence', 9, 21],
  ['essence', 22, 4],
  ['scrap', -8, -21],
  ['wood', -4, 22],
  ['goldOre', 17.5, -17],
]
export const groundKey = (kind: string, x: number, y: number) => kind + ':' + x + ':' + y

/**
 * What has turned up round the camp since the last expedition: enough for two houses after the
 * very first one, and then a handful, never in the same places twice in a row. The rest she
 * brings home herself.
 */
export function campFinds(sorties: number): string[] {
  const of = (kind: Good) => CAMP_GROUND.filter(([k]) => k === kind).map((place) => groundKey(...place))
  if (sorties <= 1) return [...of('wood').slice(0, 4), ...of('stone').slice(0, 2), of('scrap')[0]!]
  const pick = (kind: Good) => {
    const places = of(kind)
    return places[sorties % places.length]!
  }
  const finds = [pick('wood'), pick('stone'), pick((['scrap', 'ore', 'essence'] as const)[sorties % 3]!)]
  if (sorties % 3 === 0) finds.push(pick('goldOre'))
  return finds
}
export const MILL_CHOICES = ['wood', 'stone', 'ore', 'scrap'] as const
export type MillChoice = (typeof MILL_CHOICES)[number]
export const millChoice = (value: unknown) => MILL_CHOICES.find((kind) => kind === value)
export const millReplaces = (choice: MillChoice) => (choice === 'wood' ? 'stone' : 'wood')

// Keep the rotating third site, gold veins and the first night's building supplies intact.
export function millSite(sorties: number, choice?: MillChoice) {
  if (!choice || sorties < 2) return
  const regular = campFinds(sorties)
  const free = CAMP_GROUND.filter(([kind]) => kind === choice)
    .map((place) => groundKey(...place))
    .filter((key) => !regular.includes(key))
  return free[sorties % free.length]
}

/** The empty places, as the save keeps them. */
export function campSpent(sorties: number, choice?: MillChoice): string[] {
  const finds = campFinds(sorties)
  const site = millSite(sorties, choice)
  if (site && choice) finds[finds.findIndex((key) => key.startsWith(millReplaces(choice) + ':'))] = site
  return CAMP_GROUND.map((place) => groundKey(...place)).filter((key) => !finds.includes(key))
}
