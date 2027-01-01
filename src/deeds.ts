import { isAction } from './fieldActions.ts'
import { isFieldTerrain } from './fieldArms.ts'
import { isTrialTerrain } from './trialArms.ts'
import { isTerrainPower } from './terrainPowers.ts'
import { DEEDS, type Deed } from './arsenal.ts'
import { deckCard } from './combat.ts'
import type { ProgressionState } from './progression.ts'
import { lootIcon } from './rewards.ts'
import { sealedMark } from './honours.ts'

const FAMILY = { manual: 'Manual', power: 'Automatic', stat: 'Passive', weapon: 'Passive' } as const
export const family = (id: string) => isAction(id) ? 'Active' : isFieldTerrain(id) || isTerrainPower(id) || isTrialTerrain(id) ? 'Environment' : FAMILY[deckCard(id)!.kind as keyof typeof FAMILY] ?? 'Passive'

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
  art.innerHTML = won ? lootIcon(deed.card) : sealedMark(deed.count)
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
