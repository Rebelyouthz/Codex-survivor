import type { Breed } from './bestiary.ts'
import type { Enemy } from './combat.ts'

export const CUT_REST = .78

// Timing is in seconds on Liv's clock. Load only redistributes the imported
// wind-up; the warning, damage tick, reach and cooldown stay in CombatSim.
type Guard = {
  halfAngle: number
  lead: number
  load: number
  recovery: number
}
export const guards: Partial<Record<Breed, Guard>> = {
  hollow:  { halfAngle: 1.52, lead: .32, load: .34, recovery: .45 },
  acolyte: { halfAngle: 1.33, lead: .29, load: .19, recovery: .42 },
  goblin:  { halfAngle: 1.22, lead: .24, load: .08, recovery: .36 },
  visitor: { halfAngle: 1.10, lead: .26, load: .31, recovery: .39 },
  reptile: { halfAngle: 1.69, lead: .31, load: .23, recovery: .46 },
  draugr:  { halfAngle: 1.83, lead: .27, load: .40, recovery: .50 },
}

// Never retarget a blade after Liv steps behind the attacker. Keep the
// direction through the first few frames of the follow-through as well.
export function beginCut(e: Enemy, dx: number, dy: number, distance: number) {
  const grip = e.guise && guards[e.guise]
  if (!grip) return
  e.cutAngle = grip.halfAngle
  e.strikeX = distance > .001 ? dx / distance : 1
  e.strikeY = distance > .001 ? dy / distance : 0
}

export function holdsCut(e: Enemy) {
  return !!e.cutAngle && (e.telegraph > 0 || e.attackTimer > CUT_REST - .13)
}

export function insideCut(e: Enemy, dx: number, dy: number, distance: number) {
  return !e.cutAngle || dx * e.strikeX! + dy * e.strikeY! >= distance * Math.cos(e.cutAngle)
}

// Two wings fold inward before striking distance. Use the existing pool
// slot to split the group; no neighbour scan, extra objects or RNG draws.
export function packTurn(e: Enemy, distance: number) {
  if (distance <= 2 || distance >= 7) return 0
  const side = e.id % 3 - 1
  if (!side) return 0
  const x = (distance - 2) * .2
  const ease = 4 * x * (1 - x)
  return side * ease * ease * (e.guise === 'visitor' ? .38 : .27)
}
