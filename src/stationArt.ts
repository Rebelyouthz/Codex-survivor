import type { Building } from './progression.ts'
import { campEmblems } from './campEmblems.ts'

const SEALS = {
  hearth: { kicker: 'HEART OF THE CAMP', color: '#ff9a4a' },
  home: { kicker: "LIV'S CABIN", color: '#d9a066' },
  forge: { kicker: 'SMITHY · CRAFT AND REFINE', color: '#ff7a3a' },
  shop: { kicker: 'TRADING POST', color: '#e8c35a' },
  questboard: { kicker: 'MISSIONS AND SIGNALS', color: '#7fe3ff' },
  stash: { kicker: 'LOADOUT · FITTING ROOM', color: '#c97a5a' },
  observatory: { kicker: 'STAR LENS · CARD ETCHING', color: '#87cbff' },
  hatchery: { kicker: 'HATCHERY · COMPANIONS', color: '#a8e07a' },
  ripperdoc: { kicker: 'IMPLANT CLINIC', color: '#7ff3e4' },
} satisfies Record<Building, { kicker: string; color: string }>

export function stationKicker(station: Building) {
  return SEALS[station].kicker
}

// A single, faceted brass setting for the camp directory and room headers.
// Stamp it on first use; while walking between houses there is no SVG layout
// math or texture work to repeat in the render loop.
const stamps: Partial<Record<Building, string>> = {}

export function stationLogo(station: Building) {
  const { color } = SEALS[station]
  return stamps[station] ??= (
    `<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">` +
    `<circle cx="40" cy="40" r="37" fill="#10232a" stroke="#996339" stroke-width="4"/>` +
    `<path fill="#f3c477" d="M1 40A39 39 0 0 1 77 28L72 25A35 35 0 0 0 5 40ZM79 39A39 39 0 0 1 40 79L48 75A36 36 0 0 0 79 39Z"/>` +
    `<path fill="#ffefb8" d="M5 24Q14 5 35 2L22 7 11 18ZM3 40 5 36 6 40 5 44ZM73 40 75 36 77 40 75 44Z"/>` +
    `<circle cx="40" cy="40" r="32.5" fill="#0c161e" stroke="${color}" stroke-width="1.5"/>` +
    `<path fill="${color}" d="M40 1 44 5 40 10 36 5ZM40 70 44 75 40 79 36 75ZM12 15 15 12 19 19ZM61 19 65 12 68 15ZM12 65 19 61 15 68ZM61 61 68 65 65 68Z"/>` +
    `<g transform="translate(11.2 11.2) scale(.9)">${campEmblems[station]}</g></svg>`
  )
}
