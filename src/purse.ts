import { lootIcon } from './rewards.ts'
import type { ProgressionState } from './progression.ts'

/**
 * One way to show what things cost and what lies in store. A price is a picture and a number inside the button
 * that takes it, red where there is too little; the row on top of a page shows only what that page can take.
 */
const NAMES = {
  coins: 'Coins',
  goldOre: 'Gold Ore',
  wood: 'Wood',
  stone: 'Stone',
  ore: 'Ore',
  scrap: 'Scrap',
  essence: 'Essence',
  parts: 'Parts',
  couplings: 'Fitting kits',
  weave: 'Silk',
  alloy: 'Alloy',
  wire: 'Wire',
  core: 'Cores',
}
export type Good = keyof typeof NAMES
export type Price = Partial<Record<Good, number>>
export const GOODS = Object.keys(NAMES) as Good[]

export function held(state: ProgressionState, id: Good) {
  if (id === 'coins') return state.coins
  if (id === 'wire') return state.clinic.wire
  if (id === 'core') return state.clinic.cores
  if (id === 'parts' || id === 'couplings' || id === 'weave' || id === 'alloy') return state.workshop[id]
  return state.resources[id]
}

const make = (tag: string, style: string, text = '') => {
  const node = document.createElement(tag)
  if (style) node.className = style
  if (text) node.textContent = text
  return node
}

/** The price, a picture and a number for each thing. Where there is too little it says how much there is. */
export function priceTag(state: ProgressionState, price: Price, gain = false) {
  const tag = make('span', 'price')
  const said: string[] = []
  for (const id of GOODS) {
    const need = price[id]
    if (!need) continue
    const have = held(state, id)
    const short = !gain && have < need
    const part = make('span', short ? 'short' : '')
    part.innerHTML = lootIcon(id)
    part.append(make('b', '', gain ? '+' + need : short ? have + '/' + need : String(need)))
    part.title = id === 'couplings' && need === 1 ? 'Fitting kit' : NAMES[id]
    part.setAttribute('aria-hidden', 'true')
    said.push(need + ' ' + part.title.toLowerCase() + (short ? ', you have ' + have : ''))
    tag.append(part)
  }
  tag.append(make('span', 'sr-only', said.join(', ')))
  return tag
}

/** What lies in store, only the things this page deals in. */
export function storeStrip(state: ProgressionState, goods: readonly Good[]) {
  const strip = make('ul', 'store-strip')
  strip.setAttribute('aria-label', 'In store')
  strip.style.setProperty('--goods', String(goods.length))
  for (const id of goods) {
    const cell = make('li', held(state, id) ? '' : 'none')
    cell.innerHTML = lootIcon(id)
    cell.append(make('span', '', NAMES[id]), make('b', '', String(held(state, id))))
    strip.append(cell)
  }
  return strip
}
