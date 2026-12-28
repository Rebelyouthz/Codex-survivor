import { isTrialTerrain } from './trialArms.ts'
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
export const family = (id: string) => isTerrainPower(id) || isTrialTerrain(id) ? 'Environment' : FAMILY[deckCard(id)!.kind as keyof typeof FAMILY] ?? 'Passive'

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
  const owned = new Set(state.vault.map((card) => card.id))
  return DEEDS.map((deed) => {
    const won = owned.has(deed.card)
    const part = won ? 1 : Math.min(1, state.deeds[deed.count] / deed.goal)
    return { deed, won, part }
  }).sort((a, b) => Number(a.won) - Number(b.won) || b.part - a.part)
}
type Entry = ReturnType<typeof shelfOrder>[number]

export function deedGroups(state: Pick<ProgressionState, 'vault' | 'deeds'>) {
  const all = shelfOrder(state)
  return {
    Closest: all.filter((item) => !item.won).slice(0, 3),
    All: all,
    Won: all.filter((item) => item.won),
  }
}

export function deedProgress(deed: Deed, count: number) {
  const format = (n: number) => deed.count === 'seconds'
    ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
    : number.format(n)
  const have = Math.min(deed.goal, Math.max(0, Math.floor(count)))
  const best = deed.count === 'chain' || deed.count === 'level'
  const value = format(have) + ' / ' + format(deed.goal)
  return { have, value: best ? 'Best ' + value : value }
}

function make<K extends keyof HTMLElementTagNameMap>(tag: K, style = '', text = '') {
  const node = document.createElement(tag)
  if (style) node.className = style
  if (text) node.textContent = text
  return node
}

function deedItem({ deed, won, part }: Entry, state: ProgressionState) {
  const card = won ? deckCard(deed.card) : undefined
  const rarity = state.vault.find((c) => c.id === deed.card)?.rarity ?? card?.rarity
  const item = make('li', won ? 'won' : 'shut')
  if (rarity) item.dataset.rarity = rarity.toLowerCase()
  const details = make('details')
  const summary = make('summary')
  const art = make('i', 'seal-art')
  art.setAttribute('aria-hidden', 'true')
  art.innerHTML = lootIcon(won ? deed.card : 'lock')
  const info = make('span', 'seal-info')
  info.append(make('small', '', card ? family(deed.card) + ' · ' + rarity : 'Unopened seal'),
    make('b', '', card?.title ?? 'Undiscovered'))
  const goal = make('span', 'seal-goal')
  goal.append(make('span', '', deed.text))
  if (won) {
    goal.append(make('strong', '', '✓ Won'))
  } else {
    const { have, value } = deedProgress(deed, state.deeds[deed.count])
    const bar = make('i')
    bar.setAttribute('role', 'progressbar')
    bar.setAttribute('aria-label', deed.text)
    bar.setAttribute('aria-valuemax', String(deed.goal))
    bar.setAttribute('aria-valuenow', String(have))
    bar.setAttribute('aria-valuetext', value)
    bar.style.setProperty('--part', String(part))
    goal.append(make('span', 'seal-count', value), bar)
    if (have === deed.goal) goal.append(make('span', 'seal-ready', 'Advance this goal in a run to claim the card.'))
  }
  summary.append(art, info, goal)
  details.append(summary, make('p', '', card?.description ?? 'Complete this goal to reveal the card and add it to future draws.'))
  details.ontoggle = () => {
    if (details.open && details.isConnected) details.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  item.append(details)
  return item
}

export function sealedShelf(state: ProgressionState) {
  const root = make('section', 'sealed-shelf')
  const groups = deedGroups(state)
  const title = make('h3', 'deck-title', 'Cards won by deeds')
  title.append(make('span', '', groups.Won.length + ' / ' + groups.All.length))
  const lead = make('p', 'hideout-muted', 'Goals unlock level-up cards for this run and future runs. Open a card to see its effect.')
  const filters = make('div', 'seal-filters')
  filters.setAttribute('role', 'group')
  filters.setAttribute('aria-label', 'Card unlocks')
  const row = make('ul')
  const items = new Map<Entry, HTMLLIElement>()
  const keys = Object.keys(groups) as (keyof typeof groups)[]
  function show(key: keyof typeof groups) {
    const selected = groups[key]
    keys.forEach((name, i) => filters.children[i].setAttribute('aria-pressed', String(name === key)))
    row.setAttribute('aria-label', key + ' cards · ' + selected.length)
    // Only build the three closest cards initially. Reuse opened details
    // and artwork on later filter changes without touching the other menus.
    row.replaceChildren(...selected.map((entry) => {
      if (!items.has(entry)) items.set(entry, deedItem(entry, state))
      return items.get(entry)!
    }))
  }
  for (const key of keys) {
    const button = make('button', '', key)
    button.type = 'button'
    button.append(make('span', '', String(groups[key].length)))
    button.disabled = !groups[key].length
    button.onclick = () => show(key)
    filters.append(button)
  }
  root.append(title, lead, filters, row)
  show(groups.Closest.length ? 'Closest' : 'Won')
  return root
}
