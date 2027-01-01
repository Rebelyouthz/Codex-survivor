/** Contact to contact, on the 60 Hz simulation clock. The time column is
 * each cut's recovery in ticks at the starting tempo, before normalising
 * the complete phrase. The fourth cut needs to catch a normal launch. */
export const swordBeats = [
  { name: 'Forehand', short: 'OPEN',       weight: 1,    time: 51 },
  { name: 'Return', short: 'RETURN',         weight: .90,  time: 44 },
  { name: 'Rising cut', short: 'RISE',     weight: 1.36, time: 40 },
  { name: 'Second draw', short: 'CATCH',    weight: 1,    time: 65 },
  { name: 'Last word', short: 'THRUST',      weight: 1.80, time: 54 },
  { name: 'Low sweep', short: 'SWEEP',      weight: .90,  time: 41 },
  { name: 'Shoulder cleave', short: 'CLEAVE',weight: 1.52, time: 63 },
] as const

/** Signed sideways travel in the aim plane. Shared by push and spray. */
export function swordSide(step: number) {
  return step % 2 ? 1 : -1
}

/** Centred hits carry full power. The winding side is softer than the
 * follow-through, while thrusts lose power symmetrically off axis. */
export function swordTransfer(step: number, edge: number, facing: number, cut = '') {
  if (!step || cut === 'spin') return 1
  if (cut === 'stab') return 1 - .38 * (1 - facing)
  return 1 - Math.abs(edge) * (edge > 0 ? .22 : .10)
}

export function swordChainLength(skills: readonly string[]) {
  if (!skills.includes('fifth')) return skills.includes('fourth') ? 4 : 3
  if (!skills.includes('crosscut')) return 5
  return skills.includes('spin') ? 7 : 6
}

export const SWORD_GRACE = 19
export const SWORD_TICKS = 50
// 18 ticks per swing was the unmodified second-map cadence. A maxed
// character should never exceed 65% of that rate, even with temporary buffs.
export const MIN_SWORD_TICKS = Math.ceil(18 / .65)
export const SWORD_POWER = .75

/** Apply school and haste once, retaining a physical limit at the top. */
export function swordTicks(haste: number, school = 0) {
  const base = SWORD_TICKS * (1 - school)
  // Early lessons and fittings grant the advertised increase in full.
  // Match both value and slope where the recovery floor starts to matter.
  const knee = 1.2
  if (haste <= knee) return base / haste
  const atKnee = base / knee
  const spare = atKnee - MIN_SWORD_TICKS
  return MIN_SWORD_TICKS + spare / (1 + (haste / knee - 1) * atKnee / spare)
}

const averages = swordBeats.map((_, i) => swordBeats.slice(0, i+1).reduce((sum, beat) => sum + beat.time, 0) / (i+1))

/** One-based step. The last strike of the short chain settles back to
 * guard. Every chain takes length * meanTicks, including partial ticks. */
export function swordPeriod(step: number, length: number, meanTicks: number) {
  const shift = length === 3 ? (step === 3 ? 5 : swordBeats[step - 1].time - SWORD_TICKS)
    : swordBeats[step - 1].time - averages[length - 1]
  return meanTicks + shift * Math.min(1, (meanTicks - MIN_SWORD_TICKS) / (SWORD_TICKS - MIN_SWORD_TICKS))
}
