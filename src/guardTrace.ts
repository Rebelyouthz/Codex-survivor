export const GUARD_TIME = 0.115
export const MIRROR_GUARD_TIME = 0.18
export const guardDamageScale = 0.22

// Incoming velocity points away from the source. World Y increases down the screen.
export function attackSide(dx: number, dy: number, aimX: number, aimY: number) {
  const forward = -dx * aimX - dy * aimY
  const right = dx * aimY - dy * aimX
  if (forward === 0 && right === 0) return 'Impact'
  if (Math.abs(forward) >= Math.abs(right)) return forward > 0 ? 'Front' : 'Behind'
  return right > 0 ? 'Right flank' : 'Left flank'
}

export interface GuardTrace {
  side: ReturnType<typeof attackSide>
  damage: number
  health: number
  state: 'locked' | 'down' | 'outside' | 'blocked'
  heldTicks?: number
  spent: boolean
  window: number
}

export function guardSummary(hit: GuardTrace) {
  const state =
    hit.state === 'locked'
      ? 'Learn Raise Guard in Defence'
      : hit.state === 'down'
        ? 'Guard down'
        : hit.state === 'outside'
          ? 'Outside your guard'
          : 'Blocked ' + Math.round((1 - guardDamageScale) * 100) + '%'
  const held = hit.heldTicks === undefined ? '' : ' · Held ' + Math.round((hit.heldTicks * 1000) / 60) + '\u00a0ms'
  const timing =
    hit.state === 'locked'
      ? ''
      : hit.spent
        ? ' · Parry used'
        : ' · Parry window ' + Math.round(hit.window * 1000) + '\u00a0ms'
  const amount = (n: number) => (n < 0.1 ? '<0.1' : String(Math.round(n * 10) / 10))
  return {
    contact: hit.side + ' · ' + amount(hit.damage) + ' damage vs ' + amount(hit.health) + '\u00a0HP',
    guard: state + held + timing,
  }
}
