/** Root-space Red Knot cuts. The glove and the one existing slash strip use
 * the same travel, bias and plane. Positive incline finishes above the start. */
const forehand = { yaw: 1.38, incline: -.65, bias: 0, guard: .22, coil: 1.26, follow: 8.5 }
const cuts = [
  forehand,
  forehand,
  { yaw: 1.45, incline: -.10, bias: 0, guard: 0, coil: 1.32, follow: 7.8 },
  { yaw: 1.22, incline: 1, bias: 0, guard: -.26, coil: 1.11, follow: 8.8 },
  { yaw: .84, incline: -1.02, bias: .03, guard: .37, coil: .61, follow: 8.1 },
  { yaw: 0, incline: 0, bias: 0, guard: 0, coil: .11, follow: 8 },
  { yaw: 1.48, incline: .12, bias: -.30, guard: -.31, coil: 1.37, follow: 9.2 },
  { yaw: 1.14, incline: -1.1, bias: .08, guard: .50, coil: .92, follow: 9.6 },
]
export function swordPlane(step: number) {
  return cuts[step] ?? forehand
}

/** Contact is frame zero. Keep the loaded edge moving quickly through its
 * target even if recovery takes a full second. Size the transfer back into
 * guard to fit the gap between follow-through and the next acceleration. */
export function swordBeat(age: number, period: number, step: number) {
  if (age <= 0) return 0
  if (age >= period) return 1
  const stop = Math.min(swordPlane(step).follow, period * .37)
  if (age <= stop) return .37 * age / stop
  const start = period - Math.min(9, period * .29)
  if (age <= start) return .37 + .29 * (age - stop) / (start - stop)
  return .66 + .34 * (age - start) / (period - start)
}
