import { isAction } from './fieldActions.ts'
import { deckCard, isField, petSlot } from './combat.ts'
import { family as kindOf, sealedShelf } from './deeds.ts'
import { RARITIES, VAULT_CARDS, VAULT_COST, type Progression } from './progression.ts'
import type { Price } from './purse.ts'

/** What the cards page needs from the desk it lies on. */
export type DeckDesk = {
  game: Progression
  openBoard?: (market: boolean, initialGoal?: string, afterBoard?: () => void) => void
  icon(key: string, style: string): HTMLElement
  action(key: string, label: string, run: () => unknown, disabled?: boolean, done?: string): HTMLButtonElement
  priced(button: HTMLButtonElement, price: Price): HTMLButtonElement
  picked: { card?: string; kind?: string }
  look(): void
}
/** Chance of each grade in a draw, in percent. */
const ODDS = [
  ['Common', 40],
  ['Uncommon', 28],
  ['Rare', 18],
  ['Epic', 9],
  ['Legendary', 4],
  ['Mythical', 1],
] as const
const family = (id: string) => (isAction(id) ? 'Active' : (petSlot(id) ?? (isField(id) ? 'Environment' : kindOf(id))))
const SIGNALS = ['rift', 'nova'] as const

function make<K extends keyof HTMLElementTagNameMap>(tag: K, style = '', text = '') {
  const node = document.createElement(tag)
  if (style) node.className = style
  if (text) node.textContent = text
  return node
}
/** What she has comes first, the finest at the front; what is missing stands behind it. */
export function deckOrder(vault: readonly { id: string; rarity: (typeof RARITIES)[number]; level?: number }[]) {
  const rank = (id: string) => {
    const won = vault.find((card) => card.id === id)
    return won ? 1 + RARITIES.indexOf(won.rarity) * 10 + (won.level ?? 1) : 0
  }
  return [...VAULT_CARDS].sort((a, b) => rank(b) - rank(a))
}
function heading(desk: DeckDesk, title: string, icon: string, held: string) {
  const head = make('header', 'case-head')
  head.append(desk.icon(icon, 'case-emblem'), make('h3', '', title))
  if (held) head.append(make('b', 'held', held))
  return head
}

function draw(desk: DeckDesk) {
  const view = make('section', 'case')
  const card = make('div', 'machine-card')
  const odds = make('div', 'odds')
  const bar = make('div', 'odds-bar')
  const key = make('ul')
  bar.setAttribute('aria-hidden', 'true')
  for (const [id, chance] of ODDS) {
    const share = make('i')
    const line = make('li', '', id)
    share.style.setProperty('--share', String(chance))
    share.dataset.rarity = line.dataset.rarity = id.toLowerCase()
    line.append(make('b', '', chance + '%'))
    bar.append(share)
    key.append(line)
  }
  odds.append(bar, key)
  const button = desk.priced(
    desk.action(
      'vault-draw',
      'Draw',
      () => desk.game.drawCard(Math.random(), Math.random()),
      desk.game.state.coins < VAULT_COST,
      'A card joined the expedition deck.',
    ),
    { coins: VAULT_COST },
  )
  card.append(desk.icon('cards', 'machine-picture'), odds, button)
  view.append(
    heading(desk, 'Draw a card', 'cards', ''),
    card,
    make('p', 'case-note', 'It can then turn up when you level up in a run. A second of the same is a grade finer.'),
  )
  return view
}

function signals(desk: DeckDesk) {
  const { research } = desk.game.state
  const view = make('section', 'case')
  view.append(heading(desk, 'Signal cards', 'fragments', research.length + ' / ' + SIGNALS.length))
  const pair = make('div', 'signal-pair')
  for (const id of SIGNALS) {
    const won = research.find((card) => card.id === id)
    if (!won) continue
    const spec = deckCard(id)
    const card = make('div', 'signal-card')
    card.dataset.rarity = won.rarity.toLowerCase()
    const words = make('div')
    words.append(
      make('strong', '', spec?.title ?? (id === 'rift' ? 'Gravity Well' : 'North Star')),
      make('small', '', won.rarity),
    )
    card.append(desk.icon(id, 'signal-icon'), words)
    pair.append(card)
  }
  if (research.length) view.append(pair)
  if (research.length < SIGNALS.length)
    view.append(
      desk.priced(
        desk.action(
          'discover',
          'Decode the next one',
          () => desk.game.research(Math.random()),
          desk.game.state.resources.essence < 3,
          'Power card added to the expedition deck.',
        ),
        { essence: 3 },
      ),
    )
  return view
}

function collection(desk: DeckDesk) {
  const { picked } = desk
  const { vault } = desk.game.state
  const won = (id: string) => vault.find((card) => card.id === id)
  const order = deckOrder(vault).filter(won)
  const view = make('section', 'case')
  if (!order.length) return
  view.append(heading(desk, 'Your deck', 'bag', order.length + ' / ' + VAULT_CARDS.length))

  const kinds = ['All', ...new Set(order.map((id) => family(id)))]
  const kind = picked.kind && kinds.includes(picked.kind) ? picked.kind : 'All'
  const filters = make('div', 'deck-categories')
  for (const name of kinds) {
    const tab = make('button', '', name === 'Automatic' ? 'Auto' : name)
    tab.type = 'button'
    tab.setAttribute('aria-pressed', String(name === kind))
    tab.onclick = () => {
      picked.kind = name
      picked.card = undefined
      desk.look()
    }
    filters.append(tab)
  }
  const seen = order.filter((id) => kind === 'All' || family(id) === kind)
  const shown = seen.find((id) => id === picked.card) ?? seen[0]!
  const entry = won(shown)!
  const spec = deckCard(shown)!
  const card = make('div', 'deck-card')
  card.dataset.rarity = entry.rarity.toLowerCase()
  const words = make('div')
  const title = make('strong', '', spec.title)
  title.append(make('small', '', entry.rarity + ' · level ' + (entry.level ?? 1)))
  words.append(title, make('p', '', spec.description), make('small', 'deck-kind', family(shown)))
  card.append(desk.icon(shown, 'deck-big'), words)

  const grid = make('div', 'deck-grid')
  for (const id of seen) {
    const have = won(id)!
    const tile = make('button', 'deck-tile')
    tile.type = 'button'
    tile.dataset.rarity = have.rarity.toLowerCase()
    tile.setAttribute('aria-pressed', String(id === shown))
    tile.onclick = () => {
      picked.card = id
      desk.look()
    }
    tile.append(desk.icon(id, 'deck-icon'), make('small', '', deckCard(id)!.title))
    grid.append(tile)
  }
  view.append(filters, card, grid)
  return view
}

/** Win a card, decode a card, look at the cards: in that order, with the picture always first. */
export function renderDeck(desk: DeckDesk) {
  const page = make('div', 'chest-page')
  const archive = make('button', 'open-card-archive')
  archive.type = 'button'
  archive.setAttribute('aria-haspopup', 'dialog')
  const label = make('span', '', 'Level-up cards')
  const hint = make('small', '', 'Browse cards, unlocks and upgrade paths')
  label.append(hint)
  archive.append(desk.icon('cards', 'case-emblem'), label, make('span', '', '›'))
  archive.onclick = async () => {
    try {
      const { openCardArchive } = await import('./cardArchive.ts')
      if (archive.isConnected) openCardArchive(desk.game, desk.openBoard)
    } catch {
      hint.textContent = 'Could not load cards. Tap to retry.'
    }
  }
  page.append(archive, draw(desk), signals(desk))
  const owned = collection(desk)
  if (owned) page.append(owned)
  page.append(sealedShelf(desk.game.state))
  return page
}
