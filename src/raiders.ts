import { arrival, SPECIES, type Breed, type Species } from './bestiary.ts'
import type { EnemyKind } from './combat.ts'

/** These are ordinary wave slots wearing existing rigs, not new bestiary rolls.
 * Keep their attacks separate from the model's native strikes. */
export type Raider = 'fencer' | 'thornbinder'
export const RAIDERS: Record<Raider, Species & { body: Breed; size: number }> = {
  fencer: {
    ...SPECIES.bones, body: 'bones', size: 1, name: 'Gilt Fencer',
    hint: 'Step off the gold lane or parry the blade',
    tint: 0xffac49, lift: 1.28, walk: 'stalk', run: 'dash', move: 2.45, hunch: .04,
    strikes: [
      { clip: 'sword', shape: 'leap', range: 3.2, reach: 3.45, width: .37, windup: .94, recovery: .57, damage: 11, rest: 1.12 },
      { clip: 'chop', shape: 'arc', range: 1.18, reach: 1.53, width: .76, windup: .61, recovery: .42, damage: 8, rest: .93 },
    ],
  },
  thornbinder: {
    ...SPECIES.grey, body: 'grey', size: .8, name: 'Thornbinder', kind: 'shooter', grade: 1,
    hint: 'Leave the crossing point of the two venom darts',
    tint: 0x60ffab, lift: 1.21, walk: 'glide', move: 1.65, hunch: .08,
    strikes: [
      { clip: 'cast', shape: 'line', range: 7.3, reach: 8.75, width: .15, windup: 1.03, recovery: .62, damage: 8, rest: 2.1 },
    ],
  },
}

export const isRaider = (name?: string): name is Raider => name === 'fencer' || name === 'thornbinder'
export const fieldSpec = (body: Breed, role?: Raider): Species => role ? RAIDERS[role] : SPECIES[body]

export const RAIDER_FIRST = 102 * 60
export const RAIDER_GAP = 14 * 60

/** Hash only the current spawn. A slow asset load must not change subsequent wave rolls. */
export function raiderAt(kind: EnemyKind, tick: number, seed: number, stage: number): Raider | undefined {
  if (tick < RAIDER_FIRST) return
  const role = kind === 'grunt' ? 'fencer' : kind === 'shooter' ? 'thornbinder' : undefined
  if (!role || tick < arrival(RAIDERS[role].body, stage) * 60) return
  const h = Math.imul(tick ^ seed, 0x9e3779b1) >>> 0
  if (h < 0x100000000 / 7) return role
}

export const THORN_SPEED = 7.6
export const THORN_HEIGHT = 1.05
export type NeedleLane = { x: number; y: number; dx: number; dy: number }
type Point = { x: number; y: number }

/** Lock both the floating dart and its line on the first frame of the warning.
 * After crossing at the original aim point they continue on divergent paths. */
export function needleLanes(from: Point, target: Point): NeedleLane[] {
  const x = target.x - from.x, y = target.y - from.y
  const distance = Math.hypot(x, y)
  const ux = distance ? x / distance : 0, uy = distance ? y / distance : 1
  const lanes: NeedleLane[] = []
  for (let side = -1; side <= 1; side += 2) {
    const a = from.x + ux * .18 + uy * side * 1.08
    const b = from.y + uy * .18 - ux * side * 1.08
    const dx = target.x - a, dy = target.y - b, d = Math.hypot(dx, dy)
    lanes.push({ x: a, y: b, dx: dx / d, dy: dy / d })
  }
  return lanes
}
