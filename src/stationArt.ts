import type { Building } from './progression.ts'

/**
 * Each house has its own seal on the menu header: a notched ring in the
 * house's colour around a bold emblem of what is done inside.
 */
type Seal = { kicker: string; color: string; glow: string; emblem: string }

const SEALS: Record<Building, Seal> = {
  hearth: {
    kicker: 'HEART OF THE CAMP',
    color: '#ff9a4a',
    glow: '#ffd28a',
    emblem:
      '<path d="M32 9c6 10 14 14 12 27-1 10-7 16-12 16s-11-6-12-15c-1-7 4-11 7-17 1 8 4 10 6 9 1-5-2-12-1-20z"/>' +
      '<path fill="#fff3c8" d="M32 30c3 5 6 7 5 12-1 4-3 6-5 6s-5-2-5-6c0-4 3-5 4-9 1 2 1 3 1-3z"/>' +
      '<path d="M16 50h32l-3 4H19z" opacity=".75"/>',
  },
  home: {
    kicker: "LIV'S CABIN",
    color: '#d9a066',
    glow: '#ffe0b0',
    emblem:
      '<path d="M10 32 32 13l22 19h-5L32 18 15 32z"/><path d="M40 16h5v11l-5-4z"/>' +
      '<path d="M17 32h30v20H17z" opacity=".85"/><path fill="#22180f" d="M28 39h8v13h-8z"/>' +
      '<path fill="#ffe6a8" d="M39 37h5v5h-5z"/><path fill="#22180f" d="M17 38h11v1.6H17zM17 44h11v1.6H17zM36 47h11v1.6H36z" opacity=".5"/>',
  },
  forge: {
    kicker: 'SMITHY · CRAFT AND REFINE',
    color: '#ff7a3a',
    glow: '#ffc27a',
    emblem:
      '<path d="M12 31h30c3 0 9 0 12-4v7c-4 3-9 3-13 3l-2 5h5v6H20v-6h6l-2-5c-7 0-12-2-12-6z"/>' +
      '<path d="M27 6l9-4 5 7-9 5z"/><path d="M33 11l3-2 13 22-3 2z" opacity=".85"/>' +
      '<path fill="#fff0c0" d="M18 25l2-4 2 4-2 1zM46 20l1-3 2 3-1 1z"/>',
  },
  shop: {
    kicker: 'TRADING POST',
    color: '#e8c35a',
    glow: '#fff0b0',
    emblem:
      '<path d="M31 10h2v38h-2z"/><path d="M13 17h38v3H13z"/><circle cx="32" cy="9" r="3"/>' +
      '<path d="M18 20l-7 13h2l5-10 5 10h2zM46 20l-7 13h2l5-10 5 10h2z" opacity=".8"/>' +
      '<path d="M9 33q9 9 18 0zM37 33q9 9 18 0z"/><path d="M22 48h20l2 5H20z"/>',
  },
  questboard: {
    kicker: 'MISSIONS AND SIGNALS',
    color: '#7fe3ff',
    glow: '#d0f8ff',
    emblem:
      '<path d="M32 6l4 22 22 4-22 4-4 22-4-22-22-4 22-4z"/>' +
      '<path fill="#0b2a33" d="M32 20l2 10 10 2-10 2-2 10-2-10-10-2 10-2z"/>' +
      '<circle cx="32" cy="32" r="2.6" fill="#ffffff"/>',
  },
  stash: {
    kicker: 'LOADOUT · FITTING ROOM',
    color: '#c97a5a',
    glow: '#ffd0b0',
    emblem:
      '<path d="M12 22 32 12l20 10v22L32 54 12 44z"/><path fill="#2a1a12" d="M32 32v22l-1 0V32zM12 22l20 10 20-10-1-.5L32 31 13 21.5z" opacity=".7"/>' +
      '<path fill="#2a1a12" d="M15 27l14 7v2l-14-7zM15 36l14 7v2l-14-7zM49 27l-14 7v2l14-7zM49 36l-14 7v2l14-7z" opacity=".45"/>',
  },
  observatory: {
    kicker: 'STAR LENS · CARD ETCHING',
    color: '#87cbff',
    glow: '#fce7ac',
    emblem:
      '<path d="M32 6l5 21 21 5-21 5-5 21-5-21-21-5 21-5z"/><ellipse cx="32" cy="32" rx="26" ry="12" transform="rotate(-38 32 32)" fill="none" stroke="#ffe0a2" stroke-width="3"/><circle cx="32" cy="32" r="4" fill="white"/>',
  },
  hatchery: {
    kicker: 'HATCHERY · COMPANIONS',
    color: '#a8e07a',
    glow: '#e8ffc8',
    emblem:
      '<path d="M32 9c10 0 14 15 14 22 0 10-6 15-14 15s-14-5-14-15c0-7 4-22 14-22z"/>' +
      '<path fill="#1e3014" d="M26 22l3 2-2 2zM37 28l3 1-2 3zM30 34l2 2-3 1z" opacity=".6"/>' +
      '<path d="M8 40q24 18 48 0l-4 8q-20 14-40 0z" opacity=".8"/>',
  },
  ripperdoc: {
    kicker: 'IMPLANT CLINIC',
    color: '#7ff3e4',
    glow: '#d8fff8',
    emblem:
      '<path d="M25 9h14v16h16v14H39v16H25V39H9V25h16z"/>' +
      '<path fill="#082a26" d="M29 18h6v8h8v6h-8v12h-6V32h-8v-6h8z" opacity=".55"/>' +
      '<circle cx="48" cy="12" r="3"/><circle cx="16" cy="52" r="3"/><path d="M44 12h-6v2h6zM20 52h6v-2h-6z"/>',
  },
}

export function stationKicker(station: Building) {
  return SEALS[station].kicker
}

/** The house seal as inline SVG. */
export function stationLogo(station: Building) {
  const { color, glow, emblem } = SEALS[station]
  const notches = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2
    const x = 40 + Math.cos(a) * 36.5,
      y = 40 + Math.sin(a) * 36.5
    return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="1.7"/>`
  }).join('')
  return (
    `<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">` +
    `<circle cx="40" cy="40" r="38" fill="#0a1416" stroke="${color}" stroke-width="2.4"/>` +
    `<g fill="${color}" opacity=".9">${notches}</g>` +
    `<circle cx="40" cy="40" r="30" fill="#101e21" stroke="${color}" stroke-opacity=".45" stroke-width="1.2"/>` +
    `<g transform="translate(14.4 14.4) scale(.8)" fill="${glow}">${emblem}</g>` +
    `</svg>`
  )
}
