import { cabinPattern, shingleDye, type CabinPattern } from './cabinPatterns.ts'

export const dye = (p: CabinPattern, i: number) => p.dye[i].toString(16).padStart(6, '0')

// Derive both surfaces from the actual staggered courses of the Cabin,
// four paths per fabric. On the loom each course becomes a strip of yarn.
export function weave(p: CabinPattern, rug = false) {
  const paths = ['', '', '', '']
  for (let j = 0; j < 8; j++) {
    const shift = (j % 2) / 2
    const columns = 13 + 2 * shift
    const x = (col: number, row: number) => {
      const t = Math.max(0, Math.min(1, (col - shift) / 13))
      return Math.round(rug ? 175 - 5 * row + t * (242 + 10 * row)
        : 171 - 3.875 * row + t * (307 + 9.5 * row))
    }
    const y = rug ? 311 + 8 * j : 65 + 10 * j
    for (let i = 0; i < columns; i++) {
      const hue = shingleDye(p, j, i, columns, 8)
      const l = x(i, j + 1), r = x(i + 1, j + 1)
      paths[hue] += `M${x(i,j)} ${y}H${x(i+1,j)}` + (rug
        ? `L${r} ${y+8}H${l}Z`
        : `L${r} ${y+8}l-2 2H${l+2}l-2-2Z`)
    }
  }
  const lines = paths.map((d,i)=>`<path fill="#${dye(p,i)}" d="${d}"/>`).join('')
  if (!rug) return `<g stroke="#2b1526" stroke-opacity=".46" stroke-width="1.6">${lines}</g>`
  return `<path fill="#361a20" d="M170 308H422L467 381H125Z"/>
    <path d="M136 381H456" stroke="#${dye(p,3)}" stroke-dasharray="2 6" stroke-width="7"/>
    <g stroke="#380f26" stroke-opacity=".32" stroke-width="1.4">${lines}</g>
    <path fill="none" stroke="#${dye(p,3)}" stroke-width="2.8" d="M177 313H415L452 373H140Z"/>
    <path stroke="#fff1c1" opacity=".21" stroke-dasharray="2 4" stroke-width="2" d="M156 355H440M145 367H448M171 324H419"/>`
}

// Little stitched devices, cut from the sender's four dyes. No sprite,
// texture request or shared DOM ids, even with two views on screen.
function thread(index?: number) {
  switch (index) {
    case 0: // Eilidh’s compass over a crossed sett
      return `<path fill="none" stroke-width="3" d="M-19-9H19M-19 9H19M-9-18V18M9-18V18"/>
        <circle r="14" fill="var(--a)" stroke="var(--d)"/>
        <path fill="var(--d)" d="M0-20 4-5 18 0 4 5 0 20-4 5-18 0-4-5Z"/>
        <path fill="var(--c)" d="M0-20V0L4-5ZM-4 5 0 20V0ZM4 5 18 0H0ZM-18 0H0L-4-5Z"/>`
    case 1: // Cem’s lamp moth
      return `<path d="M0-4Q-7-17-20-17Q-20-3-13 0Q-16 7-11 13L-2 7H2L11 13Q16 7 13 0Q20-3 20-17Q7-17 0-4Z" fill="var(--c)"/>
        <path d="M-1 0-15-12-10-3ZM1 0 15-12 10-3Z" fill="var(--d)"/>
        <path d="M-6-14 0-9 6-14M0-9V9" stroke="var(--d)" fill="none" stroke-width="3"/>
        <circle cx="-9" cy="5" r="3" fill="var(--b)"/><circle cx="9" cy="5" r="3" fill="var(--b)"/>`
    case 2: // Rúnar’s copper seam crossing a lava flow
      return `<path d="M-21 12-10-5H9L20 12Z" fill="var(--c)"/>
        <path d="M0-5-7 6H2L-2 15 11 2H4L8-5Z" fill="var(--d)"/>
        <path d="M-8-10Q-12-18 0-15T12-18" fill="none" stroke="var(--c)" stroke-width="4"/>`
    case 3: // Alva’s pressed rose
      return `<path fill="var(--b)" d="M0 10Q-17 20-18 8Q-12 3 0 10Q14 2 18 8Q19 19 0 10Z"/>
        <path fill="var(--c)" d="M0-14Q-9-22-11-9Q-25-3-11 3Q-9 14 0 9Q11 15 12 3Q23-5 11-9Q9-22 0-14Z"/>
        <path fill="none" stroke="var(--d)" stroke-width="3" d="M0 2Q-8-6 0-7T6 2Q2 8-7 4"/>`
    case 4: // Renzo’s carnival mask
      return `<path d="M-21-9Q-6-12 0-6Q8-13 21-9Q17 14 6 6L0 13-6 6Q-17 14-21-9Z" fill="var(--d)"/>
        <path d="M-16-5Q-14 4-4 1Q-9-5-16-5ZM16-5Q14 4 4 1Q9-5 16-5Z"/>
        <path d="M0-19 6-12 0-5-6-12Z" fill="var(--c)"/>`
    case 5: // Nura’s cistern below the Treasury
      return `<path fill="var(--c)" d="M-19-8 0-20 19-8ZM-13-5H-7V8H-13ZM7-5H13V8H7Z"/>
        <path fill="var(--d)" d="M0-6Q-10 5 0 7Q10 5 0-6Z"/>
        <path fill="none" stroke="var(--d)" stroke-width="4" d="M-16 12q4-3 8 0t8 0 8 0 8 0"/>`
    case 6: // Bo’s first pair of leaves under the northern lights
      return `<path fill="var(--c)" d="M0 5Q-18 7-19-9Q-4-11 0 5Q1-11 19-14Q20 4 0 5Z"/>
        <path d="M0 4V14M-9 14H9" stroke="var(--c)" stroke-width="4"/>
        <path fill="var(--d)" d="M-5-21-2-16 4-15-2-12-5-6-7-12-13-15-7-16Z"/>`
    case 7: // Tove’s life ring tied off with a short length of rescue line
      return `<circle r="14" fill="none" stroke="var(--d)" stroke-width="7"/>
        <circle r="14" fill="none" stroke="var(--c)" stroke-dasharray="11 11" stroke-dashoffset="5.5" stroke-width="7"/>
        <path d="M-19 2q6-5 12 0T5 2t14 0" fill="none" stroke="var(--b)" stroke-width="3"/>`
    default:
      return `<path fill="var(--c)" d="M-16 12V-3L0-16 16-3V12Z"/>
        <path fill="none" stroke="var(--d)" stroke-width="4" d="M-20 0 0-18 20 0"/>
        <path d="M-7 12V-3H7V12Z"/>`
  }
}

export function sample(index?: number) {
  const colors = cabinPattern(index)?.dye ?? [0x412328, 0x774131, 0xb96037, 0xffd790]
  const style = colors.map((color,i)=>`--${'abcd'[i]}:#${color.toString(16).padStart(6,'0')}`).join(';')
  return `<svg class="lh-cloth" style="${style}" viewBox="-28 -27 56 56" aria-hidden="true">
    <path fill="var(--b)" d="M-26-26H26V20L0 28-26 20Z"/>
    <path fill="var(--a)" d="M-22-22H22V16L0 23-22 16Z"/>
    <path fill="none" stroke="var(--d)" stroke-width="1.3" stroke-dasharray="2 3" d="M-24-24H24V18L0 25-24 18Z"/>
    <g stroke="var(--a)" stroke-width="1.2" stroke-linejoin="round" fill="var(--a)">${thread(index)}</g>
  </svg>`
}
