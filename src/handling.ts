/** Response fractions are applied once per fixed tick, never once per render. */
export type Handling = { acceleration: number; braking: number; steering: number; strafe: number; retreat: number }
export const handlingCaps: Handling = { acceleration: 10, braking: 10, steering: 10, strafe: 10, retreat: 10 }
function rank(v = 0) {
  return Number.isFinite(v) ? Math.max(0, Math.min(10, v)) : 0
}
export function handling(values: Partial<Handling> = {}) {
  return {
    acceleration: 0.155 + 0.026 * rank(values.acceleration),
    braking: 0.32 + 0.029 * rank(values.braking),
    steering: 0.19 + 0.027 * rank(values.steering),
    strafe: 0.74 + 0.026 * rank(values.strafe),
    retreat: 0.61 + 0.039 * rank(values.retreat),
  }
}
// Above the knee each further upgrade still contributes, without multiplying
// a late-game blade by five fully upgraded sockets a second time.
export function temper(value: number, knee: number, slope: number) {
  return value <= knee ? value : knee + Math.log1p((value - knee) * slope) / slope
}

// Keep early Agility ranks linear. The remaining 1.8 m/s is shared by
// equipment, implants and temporary boosts, so none can bypass the curve.
export function runSpeed(raw: number) {
  const extra = raw - 5.8
  if (extra <= 0) return Math.max(0, raw)
  return 5.8 + extra / (1 + extra / 1.8)
}
