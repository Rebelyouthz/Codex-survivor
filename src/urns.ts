// Fixed landmarks and a separate loot stream. No room reload or route through a
// sector can produce a second roll, and the next combat roll is untouched.
export const blessings = {
  wind: { tint: 0x69ffd5, icon: 'dash', title: 'Wind · +16% speed rating', seconds: 22 },
  ember: { tint: 0xff9a47, icon: 'keen', title: 'Ember · +20% attack damage', seconds: 20 },
  tempo: { tint: 0xbe9aff, icon: 'quick', title: 'Tempo · +15% attack rate', seconds: 18 },
  heart: { tint: 0xff6081, icon: 'heart', title: 'Bloodstone · restore 14 HP', seconds: 0 },
  spark: { tint: 0x7dbaff, icon: 'xp', title: 'Echo · +20% of a rank', seconds: 0 },
  crown: { tint: 0xffda61, icon: 'skill', title: 'Crown · gain a level', seconds: 0 },
} as const
export type Blessing = keyof typeof blessings
export const timed = ['wind', 'ember', 'tempo'] as const
export type Vessel = { x: number; y: number; phase: number; kind: Blessing; brokenAt: number; burstAt?: number }
/** The blessing is immediate. Its casing scatters over this much ground in fourteen ticks. */
export const SHATTER = { reach: 2.8, ticks: 14, damage: 58, share: 0.32 } as const
const sites = [
  [
    [-4, -3.6],
    [-10, -10.7],
    [1, -15],
    [14, -19],
  ],
  [
    [6, 3],
    [20, 10],
    [2, 14],
    [-16, 18],
  ],
  [
    [-3, -6],
    [-10, -20],
    [8, -13],
    [12, 7],
  ],
]
const arena = [
  [-4, -3],
  [6, 2],
  [-8, 4],
  [5, -9],
  [-14, -8],
  [13, 13],
]
export function vessels(seed: number, stage: number, route: boolean) {
  let roll = (seed ^ 0xad12e4b7) >>> 0
  const rand = (n: number) => {
    roll = (Math.imul(1664525, roll) + 1013904223) >>> 0
    return Math.floor((roll / 4294967296) * n)
  }
  const urns: Vessel[] = []
  const mirrorX = route && (stage === 2 || stage === 4) ? -1 : 1,
    mirrorY = route && stage >= 3 ? -1 : 1
  for (const [i, row] of (route ? sites : [arena]).entries()) {
    const bag: Blessing[] = ['wind', 'ember', 'tempo', 'spark', 'wind', 'ember']
    for (const [x, y] of row)
      urns.push({
        x: x * mirrorX,
        y: y * mirrorY,
        kind: bag.splice(rand(bag.length), 1)[0],
        phase: i + 1,
        brokenAt: -1,
      })
  }
  // At most one healing vessel. A crown, if present, replaces a later cache.
  const healing = rand(urns.length)
  urns[healing].kind = 'heart'
  if (rand(100) < 40) {
    const start = route ? 4 : 1
    const crown = start + rand(urns.length - start)
    urns[crown === healing ? start + ((crown - start + 1) % (urns.length - start)) : crown].kind = 'crown'
  }
  return urns
}
