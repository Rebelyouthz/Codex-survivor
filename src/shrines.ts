import { gradeOdds, GRADES, rollGrade } from './deal.ts'

export const SHRINE_REACH = 1.65
export const SHRINE_TICKS = 84
type Point = { x: number; y: number }
export type Shrine = Point & {
  phase: number
  grade: number
  benefit: string
  percent: number
  worked: number
  lit?: number
}

/** One promise per sector. Roll before siting so sparse terrain, a return
 * from a vault and a second scenery pass cannot reroll the blessing. */
export function siteShrine(
  seed: number, stage: number, phase: number, radius: number,
  approach: Point, keep: readonly (Point & { clear: number })[],
  clear?: (x: number, y: number, radius: number) => boolean,
): Shrine | undefined {
  const mixed = Math.imul(seed ^ Math.imul(stage * 3 + phase, 0x85ebca6b), 0x9e3779b1) >>> 0
  const rarity = rollGrade(mixed / 2 ** 32, gradeOdds(stage * 3 + phase))
  const grade = GRADES.indexOf(rarity), percent = grade + 2
  const benefit = phase === 1 ? 'Attack speed +' + percent + '%' :
    phase === 2 ? 'Auto cooldown −' + percent + '%' : 'Skill cooldown −' + percent + '%'
  // Search outward from the approach, never use a blocked fallback. The ring
  // must be fully clear of terrain, the start, the seal, traps and other sites.
  const room = SHRINE_REACH + 0.25
  const start = (mixed & 255) * Math.PI / 128
  for (let i = 0; i < 300; i++) {
    const angle = start + i * 2.4, r = Math.sqrt(i + 9) * 1.35
    const x = approach.x + r * Math.cos(angle), y = approach.y + r * Math.sin(angle)
    if (Math.hypot(x, y) > radius - room ||
        keep.some(k => (x - k.x) ** 2 + (y - k.y) ** 2 < (room + k.clear) ** 2)) continue
    if (!clear || clear(x, y, room)) return { x, y, phase, grade, benefit, percent, worked: 0 }
  }
}

/** Hold for 1.4 s at 60 simulation ticks/s. No input required.
 * Decay twice as fast outside, so passing through cannot harvest a shrine. */
export function chargeShrine(shrine: Shrine, player: Point, tick: number) {
  if (shrine.lit !== undefined) return false
  const inside = (player.x - shrine.x) ** 2 + (player.y - shrine.y) ** 2 <= SHRINE_REACH ** 2
  shrine.worked = inside ? shrine.worked + 1 : Math.max(0, shrine.worked - 2)
  if (shrine.worked < SHRINE_TICKS) return false
  shrine.lit = tick
  return true
}
