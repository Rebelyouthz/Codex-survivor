import { quality, GEAR } from './equipment.ts'
import { isWear, SETS, statIcon, statName, STATS, written } from './sets.ts'
import { family, outfit, outfitStats, pieceStats } from './outfit.ts'
import {
  carried,
  EQUIPMENT_SLOTS,
  gearTrio,
  ITEMS,
  LEVELS_PER_TIER,
  melded,
  MOD_SLOTS,
  RARITIES,
  spares,
  upgradeCouplings,
  type Item,
  type Progression,
  type ProgressionState,
  type Resource,
} from './progression.ts'
import { upgradeCost } from './threat.ts'

/**
 * The workbench at the Forge. One piece lies on it: what it gives now, what it would give, and the
 * two ways to better it: raise its level, or beat three alike into one of a higher rarity.
 * Below it is everything else in the pack, with a green arrow on whatever can be bettered right now.
 */
export type BenchView = 'all' | 'ready' | 'worn' | 'weapons' | 'parts'
export type Made = { id: string; how: 'raised' | 'ascended' | 'melded'; from?: Item; count?: number }
export type Bench = {
  game: Progression
  selected: string
  view: BenchView
  page: number
  /** What was just done, shown once. */
  made?: Made
  look(id: string): void
  show(view: BenchView): void
  turn(page: number): void
  did(made: Made): void
  action(key: string, label: string, fn: () => unknown, disabled?: boolean, success?: string): HTMLButtonElement
  icon(key: string, style?: string): HTMLElement
  fit(item: Item): void
  stats(item: Item, before: Item): { label: string; from: string; to: string; change: number }[]
}
export type Gain = { icon: string; label: string; from: string; to: string; delta: string; change: number }

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, style = '', text = '') => {
  const node = document.createElement(tag)
  if (style) node.className = style
  if (text) node.textContent = text
  return node
}
const NUMERALS = ['I', 'II', 'III', 'IV', 'V']
const round = (n: number) => String(+n.toFixed(Math.abs(n) < 10 ? 2 : 1))
const isPart = (item: Item) => (MOD_SLOTS as readonly string[]).includes(ITEMS[item.kind].slot)
const isGear = (item: Item) => (EQUIPMENT_SLOTS as readonly string[]).includes(ITEMS[item.kind].slot)
/** What a weapon part or a rune adds to the weapon that carries it. */
const lent = (item: Item) => (quality(item) * GEAR.fitted + GEAR.piece) * 100

/** Every number the change touches, now and after. */
export function gains(bench: Pick<Bench, 'stats'>, item: Item, next: Item): Gain[] {
  if (isWear(item.kind)) {
    const now = pieceStats(item),
      then = pieceStats(next)
    return STATS.filter((key) => now[key] || then[key]).map((key) => {
      const gap = then[key] - now[key]
      return {
        icon: statIcon[key],
        label: statName[key],
        from: written(key, now[key]),
        to: written(key, then[key]),
        delta: (gap > 0 ? '+' : '') + written(key, gap),
        change: Math.abs(gap) < 0.005 ? 0 : gap,
      }
    })
  }
  if (isGear(item))
    return bench.stats(next, item).map((row) => ({
      icon: { Damage: 'edge', Capacity: 'magazine', Spread: 'optic', Armor: 'guard' }[row.label] ?? 'tempo',
      label: row.label,
      from: row.from,
      to: row.to,
      delta: '',
      change: row.change,
    }))
  const from = lent(item),
    to = lent(next)
  return [
    {
      icon: 'edge',
      label: 'weapon damage',
      from: '+' + round(from) + '%',
      to: '+' + round(to) + '%',
      delta: '+' + round(to - from) + '%',
      change: to - from,
    },
  ]
}

const capped = (item: Item) => item.level >= item.tier * LEVELS_PER_TIER
type Price = { icon: string; label: string; need: number; have: number }
/** What the next step costs. At the top of a tier the step is the tier itself. */
export function price(state: ProgressionState, item: Item): Price[] {
  const stock = (id: Resource, need: number): Price => ({
    icon: id,
    label: id,
    need,
    have: state.resources[id],
  })
  if (capped(item))
    return [
      stock('ore', item.tier * 3),
      stock('essence', item.tier * 2),
      { icon: 'parts', label: 'parts', need: item.tier, have: state.workshop.parts },
    ]
  const paid = isPart(item) ? 'couplings' : 'parts'
  const have = paid === 'couplings' ? upgradeCouplings(state.workshop) : state.workshop.parts
  return [
    stock('scrap', item.level + 1),
    { icon: paid, label: paid === 'couplings' ? 'fitting kits' : paid, need: upgradeCost(item.level), have },
  ]
}
const finished = (item: Item) => capped(item) && item.tier >= 5
export const canRaise = (state: ProgressionState, item: Item) =>
  !finished(item) && price(state, item).every((p) => p.have >= p.need)
/** Worth an arrow: it can be melded, or it is in use and can be raised. */
export function ready(state: ProgressionState, item: Item, used: ReadonlySet<string>) {
  if (gearTrio(state, item.id)) return 'meld'
  return used.has(item.id) && canRaise(state, item) ? 'raise' : ''
}
export function inUse(state: ProgressionState) {
  const used = carried(state.inventory)
  for (const item of state.inventory.items) {
    if (!used.has(item.id)) continue
    if (item.runeId) used.add(item.runeId)
    for (const part of Object.values(item.mods)) used.add(part)
  }
  return used
}

function face(bench: Bench, item: Item, style: string) {
  const box = make('span', style)
  box.dataset.rarity = item.rarity.toLowerCase()
  box.setAttribute('aria-hidden', 'true')
  box.append(bench.icon(item.kind, 'bench-icon'))
  return box
}

function stage(bench: Bench, item: Item, used: ReadonlySet<string>) {
  const { game } = bench
  const state = game.state
  const made = bench.made?.id === item.id ? bench.made : undefined
  const card = make('article', 'bench-stage')
  card.dataset.rarity = item.rarity.toLowerCase()
  card.dataset.work = isWear(item.kind) ? 'gear' : isPart(item) ? 'socket' : ITEMS[item.kind].slot === 'rune' ? 'rune' : 'weapon'
  if (made) card.dataset.made = made.how
  const head = make('header')
  const words = make('div', 'bench-words')
  const worn = carried(state.inventory).has(item.id)
  const lead = make(
    'small',
    '',
    item.rarity + (worn ? ' · Equipped' : used.has(item.id) ? ' · Fitted' : ' · In the pack'),
  )
  words.append(lead, make('h4', '', ITEMS[item.kind].label))
  if (isWear(item.kind)) {
    const set = SETS[family(item)]
    const count = outfitStats(outfit(state.inventory)).sets[set.id]
    const line = make('em', '', set.id + ' · ' + count + ' of 6 worn')
    line.style.color = set.tint
    words.append(line)
  }
  const level = make('div', 'bench-level')
  const pips = make('ol')
  pips.setAttribute('aria-hidden', 'true')
  for (let tier = 1; tier <= 5; tier++) {
    const group = make('li')
    if (tier > item.tier) group.className = 'shut'
    for (let i = 1; i <= LEVELS_PER_TIER; i++) {
      const pip = make('i'),
        at = (tier - 1) * LEVELS_PER_TIER + i
      if (at <= item.level) pip.className = at === item.level && made?.how === 'raised' ? 'on fresh' : 'on'
      group.append(pip)
    }
    pips.append(group)
  }
  level.append(make('span', '', 'Level ' + item.level + ' · Tier ' + NUMERALS[item.tier - 1]), pips)
  words.append(level)
  head.append(face(bench, item, 'bench-face'), words)
  card.append(head)

  const donors = gearTrio(state, item.id)
  const top = finished(item)
  const next: Item = capped(item) ? item : { ...item, level: item.level + 1 }
  // Right after a change the rows show what was just won; otherwise what the next step would bring.
  const before = made?.from
  const list = make('ul', 'bench-gains')
  for (const row of before ? gains(bench, before, item) : gains(bench, item, next)) {
    const line = make('li', row.change > 0 ? 'up' : '')
    const name = make('span', '', row.label)
    const value = make('b')
    value.append(make('span', '', row.from))
    if (row.change > 0) value.append(make('i', 'bench-arrow'), make('strong', '', row.to))
    line.append(bench.icon(row.icon, 'bench-gain-icon'), name, value)
    if (row.change > 0 && row.delta) line.append(make('em', '', row.delta))
    list.append(line)
  }
  card.append(list)

  const raise = make('div', 'bench-raise')
  if (top) raise.append(make('p', '', 'At its highest level. Meld three alike to better it still.'))
  else {
    const up = capped(item)
    const costs = price(state, item)
    const chips = make('span', 'bench-price')
    for (const p of costs) {
      const chip = make('span', p.have < p.need ? 'short' : '')
      chip.append(bench.icon(p.icon, 'bench-chip-icon'), make('b', '', p.have + ' / ' + p.need))
      chip.title = p.label
      chips.append(chip)
    }
    const from = structuredClone(item)
    const go = bench.action(
      (up ? 'ascend-' : 'upgrade-') + item.id,
      up ? 'Ascend to tier ' + NUMERALS[item.tier] : 'Raise to level ' + (item.level + 1),
      () => {
        const ok = up ? game.ascendItem(item.id) : game.upgradeItem(item.id)
        if (ok) bench.did({ id: item.id, how: up ? 'ascended' : 'raised', from: up ? undefined : from })
        return ok
      },
      !canRaise(state, item),
    )
    go.classList.add('bench-go')
    raise.append(chips, go)
    if (up) raise.append(make('p', '', 'A new tier opens four more levels.'))
    else if (isPart(item) && upgradeCouplings(state.workshop) < state.workshop.couplings)
      raise.append(make('p', '', '1 fitting kit reserved for your first mod.'))
  }
  card.append(raise)

  if (!item.protected && item.rarity !== RARITIES.at(-1)) {
    const box = make('div', 'bench-meld')
    const free = spares(state, item)
    const upper = RARITIES[RARITIES.indexOf(item.rarity) + 1]!
    const row = make('div', 'bench-trio')
    row.append(face(bench, item, 'bench-slot'))
    for (let i = 0; i < 2; i++) {
      const spare = free[i]
      row.append(spare ? face(bench, spare, 'bench-slot') : make('span', 'bench-slot empty'))
    }
    row.append(make('i', 'bench-arrow'), face(bench, { ...item, rarity: upper }, 'bench-slot result'))
    const copy = make('p')
    copy.append(
      make('strong', '', Math.min(3, free.length + 1) + ' of 3 alike'),
      make(
        'span',
        '',
        donors
          ? 'They become one ' + upper + ' piece. Levels and fitted parts stay.'
          : 'Find ' + (2 - free.length) + ' more ' + item.rarity.toLowerCase() + ' to raise it to ' + upper + '.',
      ),
    )
    box.append(row, copy)
    if (donors) {
      const from = structuredClone(item)
      const go = bench.action('merge-' + item.id, 'Meld to ' + upper, () => {
        const ok = game.mergeItems(item.id, donors[0]!.id, donors[1]!.id)
        if (ok) bench.did({ id: item.id, how: 'melded', from })
        return ok
      })
      go.classList.add('bench-go', 'bench-gold')
      go.dataset.rarity = upper.toLowerCase()
      const preview = gains(bench, item, melded(item, donors)).filter((g) => g.change > 0 && g.delta)
      if (preview.length) copy.append(make('em', '', preview.map((g) => g.delta + ' ' + g.label).join(' · ')))
      box.append(go)
      box.classList.add('full')
    }
    card.append(box)
  }

  const foot = make('footer', 'hideout-actions')
  if (isGear(item) && !worn)
    foot.append(
      bench.action(
        'equip-' + item.id,
        'Equip',
        () => game.equip(item.id),
        false,
        ITEMS[item.kind].label + ' equipped.',
      ),
    )
  if (isGear(item)) {
    const mods = make('button', 'hideout-action hideout-secondary', 'Parts and runes')
    mods.type = 'button'
    mods.dataset.campAction = 'bench-mods'
    mods.onclick = () => bench.fit(item)
    foot.append(mods)
  }
  const lock = bench.action(
    'protect-' + item.id,
    item.protected ? 'Unlock item' : 'Lock item',
    () => game.protectItem(item.id, !item.protected),
    false,
    item.protected ? 'Item unlocked.' : 'Protected from melding and melting.',
  )
  lock.setAttribute('aria-pressed', String(!!item.protected))
  foot.append(lock)
  if (item.socket === undefined && !item.protected && !used.has(item.id) && !isMountedAnywhere(state, item.id)) {
    const melt = make('details', 'bench-melt')
    melt.append(
      make('summary', '', 'Melt down'),
      bench.action(
        'salvage-' + item.id,
        'Melt for ' + (item.tier + item.level - 1) + ' scrap',
        () => game.salvageItem(item.id),
        false,
        'Scrap moved to storage.',
      ),
    )
    foot.append(melt)
  }
  if (foot.childElementCount) card.append(foot)
  return card
}
const isMountedAnywhere = (state: ProgressionState, id: string) =>
  state.inventory.items.some((i) => i.runeId === id || Object.values(i.mods).includes(id))

const PAGE = 24
export function renderBench(bench: Bench) {
  const { game } = bench
  const state = game.state
  const used = inUse(state)
  const view = make('section', 'hideout-section bench')
  const rank = (item: Item) =>
    (used.has(item.id) ? 1e5 : 0) + RARITIES.indexOf(item.rarity) * 1000 + (isGear(item) ? 100 : 0) + item.level
  const items = [...state.inventory.items].sort((a, b) => rank(b) - rank(a) || a.kind.localeCompare(b.kind))
  if (!items.length) {
    view.append(
      make('h3', '', 'The bench is empty'),
      make('p', 'hideout-muted', 'Forge something, or bring gear home from a chest.'),
    )
    return view
  }
  const marks = new Map(items.map((item) => [item.id, ready(state, item, used)]))
  const pools: Record<BenchView, Item[]> = {
    all: items,
    ready: items.filter((i) => marks.get(i.id)),
    worn: items.filter((i) => isWear(i.kind)),
    weapons: items.filter((i) => isGear(i) && !isWear(i.kind)),
    parts: items.filter((i) => !isGear(i)),
  }
  const pool = pools[bench.view]
  const item = items.find((i) => i.id === bench.selected) ?? pools.ready[0] ?? items[0]!
  view.append(stage(bench, item, used))

  const bar = make('div', 'bench-bar')
  bar.setAttribute('role', 'group')
  bar.setAttribute('aria-label', 'Show')
  const names: Record<BenchView, string> = {
    all: 'All',
    ready: 'Ready',
    worn: 'Clothing',
    weapons: 'Weapons',
    parts: 'Parts',
  }
  for (const id of Object.keys(names) as BenchView[]) {
    if (id !== 'all' && !pools[id].length) continue
    const chip = make('button', '', names[id])
    chip.type = 'button'
    chip.dataset.campAction = 'bench-' + id
    chip.setAttribute('aria-pressed', String(bench.view === id))
    chip.append(make('b', '', String(pools[id].length)))
    chip.onclick = () => bench.show(id)
    bar.append(chip)
  }
  view.append(bar)
  const trios = items.filter((i) => gearTrio(state, i.id))
  const kinds = new Set(trios.map((i) => i.kind + i.rarity)).size
  if (kinds > 1) {
    const plan = game.previewMerges()
    const preview = make('details', 'bench-preview')
    preview.append(make('summary', '', 'Review all melds · ' + plan.length))
    for (const step of plan) {
      preview.append(make('p', '', ITEMS[step.kind].label + ' · consume Lv ' + step.donors.join(' + ') +
        ' → ' + step.rarity + ' Lv ' + step.level))
    }
    const all = bench.action('meld-all', 'Confirm · consume ' + (plan.length * 2) + ' copies', () => {
      const made = game.mergeAll()
      const count = made.length
      const last = made.at(-1)
      const kept = last && game.state.inventory.items.find((i) => i.id === last.id)
      if (kept) bench.did({ id: kept.id, how: 'melded', count })
      return count > 0
    })
    all.classList.add('bench-go', 'bench-gold', 'bench-all')
    preview.append(all)
    view.append(preview)
  }
  const pages = Math.max(1, Math.ceil(pool.length / PAGE))
  const page = Math.min(bench.page, pages - 1)
  const grid = make('ul', 'bench-pack')
  for (const entry of pool.slice(page * PAGE, (page + 1) * PAGE)) {
    const cell = make('li')
    const tile = make('button')
    const mark = marks.get(entry.id)
    tile.type = 'button'
    tile.dataset.item = entry.id
    tile.dataset.campAction = 'item-' + entry.id
    tile.dataset.rarity = entry.rarity.toLowerCase()
    tile.setAttribute('aria-pressed', String(entry === item))
    const name =
      ITEMS[entry.kind].label +
      ', ' +
      entry.rarity +
      ', level ' +
      entry.level +
      (entry.protected ? ', locked' : '') +
      (used.has(entry.id) ? ', in use' : '') +
      (mark === 'meld' ? ', three alike' : mark ? ', can be raised' : '')
    tile.title = name
    tile.setAttribute('aria-label', name)
    tile.append(bench.icon(entry.kind, 'bench-icon'), make('b', '', String(entry.level)))
    if (used.has(entry.id)) tile.append(make('i', 'bench-used'))
    if (entry.protected) tile.append(make('i', 'bench-locked'))
    if (mark) tile.append(make('i', 'bench-mark ' + mark))
    tile.onclick = () => bench.look(entry.id)
    cell.append(tile)
    grid.append(cell)
  }
  view.append(grid)
  if (pages > 1) {
    const turn = make('div', 'bench-pages')
    const step = (label: string, to: number, name: string) => {
      const b = make('button', '', label)
      b.type = 'button'
      b.dataset.campAction = 'bench-page-' + to
      b.disabled = to < 0 || to >= pages
      b.setAttribute('aria-label', name)
      b.onclick = () => bench.turn(to)
      return b
    }
    turn.append(
      step('‹', page - 1, 'Previous page'),
      make('span', '', page + 1 + ' / ' + pages),
      step('›', page + 1, 'Next page'),
    )
    view.append(turn)
  }
  return view
}

/** The five families, what they are for and how far she has come with each. */
export function setBook(state: ProgressionState, icon: Bench['icon'], worn = outfit(state.inventory)) {
  const { sets } = outfitStats(worn)
  const list = make('div', 'set-shelf')
  for (const set of Object.values(SETS).sort((a, b) => sets[b.id] - sets[a.id])) {
    const card = make('article')
    card.style.setProperty('--tint', set.tint)
    const count = sets[set.id]
    const head = make('header')
    head.append(make('h4', '', set.id), make('b', '', count + ' / 6'))
    card.append(head, make('em', '', set.lore), make('small', '', set.bent))
    const pieces = make('div', 'set-pieces')
    for (const [kind, spec] of Object.entries(ITEMS)) {
      if (!isWear(kind) || family({ kind } as Item) !== set.id) continue
      const owned = state.inventory.items.some((i) => i.kind === kind)
      const on = worn[spec.slot as keyof typeof worn]?.kind === kind
      const cell = make('span', on ? 'on' : owned ? 'owned' : '')
      cell.title = spec.label + (on ? ' · worn' : owned ? ' · in the pack' : ' · not found')
      cell.append(icon(kind, 'bench-icon'))
      pieces.append(cell)
    }
    const notes = make('ol')
    set.notes.forEach((note, i) => {
      const line = make('li', count >= (i + 1) * 2 ? 'on' : '')
      line.append(make('b', '', String((i + 1) * 2)), make('span', '', note))
      notes.append(line)
    })
    card.append(pieces, notes)
    list.append(card)
  }
  return list
}
