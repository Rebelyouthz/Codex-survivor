/** The live mix responds to pressure, without restarting a piece for every wave. */
export const mapThemes = ['thorn-engine', 'buried-sun', 'white-static', 'witch-hour'] as const
export function pressure(foes: number, shots: number, chain: number) {
  return Math.min(1, 0.14 + Math.min(0.61, foes / 63) + Math.min(0.28, shots / 55) + Math.min(0.25, chain / 52))
}
export function fittingClip(slot: string) {
  switch (slot) {
    case 'muzzle':
    case 'barrel':
      return 'thread-fit'
    case 'magazine':
      return 'seat-fit'
    case 'wrap':
    case 'sheath':
      return 'weave-fit'
    default:
      return 'lock-fit'
  }
}
