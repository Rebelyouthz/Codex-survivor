import { isTerrainPower } from './terrainPowers.ts'
import { DEEDS, isSealed, type Deed } from './arsenal.ts'
import { deckCard } from './combat.ts'
import type { ProgressionState } from './progression.ts'
import { lootIcon } from './rewards.ts'

/**
 * The discovery shelf on screen: the banner that drops when a deed is done in the middle of a fight,
 * and the row of locks on the cards page that says what opens each one.
 */
const FAMILY = { manual: 'Manual', power: 'Automatic', stat: 'Passive', weapon: 'Passive' } as const
export const family = (id: string) => isTerrainPower(id) ? 'Environment' : FAMILY[deckCard(id)!.kind as keyof typeof FAMILY] ?? 'Passive'

const waiting: string[] = []
let plate: HTMLElement | undefined
let leaving = 0

function build() {
  const node = document.createElement('div')
  node.id = 'deed-banner'
  node.hidden = true
  node.setAttribute('role', 'status')
  node.innerHTML =
    '<i class="deed-light" aria-hidden="true"></i><i class="deed-art" aria-hidden="true"></i>' +
    '<span><small>Seal broken</small><b></b><em></em></span>'
  document.getElementById('hud')!.append(node)
  return node
}

function next() {
  const id = waiting.shift()
  if (!id || !plate) {
    if (plate) plate.hidden = true
    leaving = 0
    return
  }
  const card = deckCard(id)!
  plate.dataset.rarity = card.rarity.toLowerCase()
  plate.querySelector('.deed-art')!.innerHTML = lootIcon(id)
  plate.querySelector('b')!.textContent = card.title
  plate.querySelector('em')!.textContent = 'New ' + family(id).toLowerCase() + ' card · added to your draw pool'
  plate.hidden = false
  // Start the entrance over when two seals break after one another.
  plate.classList.remove('shown')
  void plate.offsetWidth
  plate.classList.add('shown')
  leaving = window.setTimeout(next, 4200)
}

/** A deed is done: show the card it opened. Several in a row wait for each other. */
export function deedBanner(id: string) {
  if (!isSealed(id)) return
  plate ??= build()
  waiting.push(id)
  if (!leaving) next()
}

export function clearDeeds() {
  waiting.length = 0
  window.clearTimeout(leaving)
  leaving = 0
  if (plate) plate.hidden = true
}

const number = new Intl.NumberFormat('en-US')
/** Closest unlocks first, then the cards already earned. */
export function shelfOrder(state: Pick<ProgressionState, 'vault' | 'deeds'>) {
  const part = (deed: Deed) => Math.min(1, state.deeds[deed.count] / deed.goal)
  const won = (deed: Deed) => state.vault.some((c) => c.id === deed.card)
  return DEEDS.map((deed) => ({ deed, won: won(deed), part: won(deed) ? 1 : part(deed) })).sort(
    (a, b) => Number(a.won) - Number(b.won) || b.part - a.part,
  )
}

export function sealedShelf(state: ProgressionState) {
  const root = document.createElement('section')
  root.className = 'sealed-shelf'
  const order = shelfOrder(state)
  const title = document.createElement('h3')
  title.className = 'deck-title'
  title.textContent = 'Cards won by deeds · ' + order.filter((o) => o.won).length + ' / ' + order.length
  const lead = document.createElement('p')
  lead.className = 'hideout-muted'
  lead.textContent = 'Complete a goal to add its card to level-ups in this run and future runs.'
  const row = document.createElement('ul')
  for (const { deed, won, part } of order) {
    const card = deckCard(deed.card)!
    const owned = state.vault.find((c) => c.id === deed.card)
    const item = document.createElement('li')
    item.dataset.rarity = (owned?.rarity ?? card.rarity).toLowerCase()
    item.className = won ? 'won' : 'shut'
    const art = document.createElement('i')
    art.className = 'seal-art'
    art.setAttribute('aria-hidden', 'true')
    art.innerHTML = lootIcon(deed.card)
    const text = document.createElement('div')
    const kind = document.createElement('small')
    kind.textContent = family(deed.card) + (won ? ' · Won' : '')
    const name = document.createElement('b')
    name.textContent = card.title
    const line = document.createElement('p')
    line.textContent = card.description
    text.append(kind, name, line)
    if (!won) {
      const have = Math.min(deed.goal, state.deeds[deed.count])
      const goal = document.createElement('div')
      goal.className = 'seal-goal'
      const what = document.createElement('span')
      what.textContent = deed.text
      const count = document.createElement('output')
      count.textContent = number.format(have) + ' / ' + number.format(deed.goal)
      const bar = document.createElement('i')
      bar.setAttribute('role', 'progressbar')
      bar.setAttribute('aria-label', deed.text)
      bar.setAttribute('aria-valuemax', String(deed.goal))
      bar.setAttribute('aria-valuenow', String(have))
      bar.style.setProperty('--part', String(part))
      goal.append(what, count, bar)
      text.append(goal)
    }
    item.append(art, text)
    row.append(item)
  }
  root.append(title, lead, row)
  return root
}
