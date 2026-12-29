import { MAKERS, partModel } from './makers.ts'
import { specialistFit } from './equipment.ts'
import { ITEMS, RARITIES, SKILLS, type Item, type ItemKind, type Progression, type ProgressionState } from './progression.ts'
import { caravanPart, consignment, nextPart, pattern } from './workshop.ts'
import { COUPLING_COST } from './spoils.ts'
import { recipeBill } from './recipeRoute.ts'
import { isWear } from './sets.ts'
import { lootIcon } from './rewards.ts'

const kinds = Object.keys(ITEMS) as ItemKind[]
export const fitCost = (part: Item) => (ITEMS[part.kind].slot === 'rune' ? 0 : COUPLING_COST[part.rarity])
export const fitAction = (kind: ItemKind) =>
  'Fit ' + (kind === 'muzzle' ? 'Silencer' : kind === 'magazine' ? 'Magazine' : ITEMS[kind].label)
export const fitPrice = (need: number, held: number) =>
  need ? `${need} fitting kit${need === 1 ? '' : 's'} · ${held} held` : 'Free'

// Two runes share one seat. Count empty sockets rather than recipes.
export function sockets(base: Item) {
  return [...(ITEMS[base.kind].mods ?? []), 'rune' as const].map((slot) => ({
    slot,
    fitted: slot === 'rune' ? base.runeId : base.mods[slot],
    options: kinds.filter((kind) => ITEMS[kind].slot === slot)
      .sort((a, b) => (partModel(a)?.marks ?? 0) - (partModel(b)?.marks ?? 0)),
  }))
}

export function sources(state: ProgressionState, kind: ItemKind) {
  const { inventory, workshop } = state
  const hosts = new Map<string, Item>()
  if (!isWear(kind)) {
    for (const host of inventory.items) {
      if (host.runeId) hosts.set(host.runeId, host)
      for (const id of Object.values(host.mods)) if (id) hosts.set(id, host)
    }
  }
  const copies = inventory.items
    .filter((item) => item.kind === kind)
    .map((item) => ({ item, host: hosts.get(item.id) }))
    .sort((a, b) => Number(!!a.host) - Number(!!b.host) ||
      RARITIES.indexOf(b.item.rarity) - RARITIES.indexOf(a.item.rarity) || b.item.level - a.item.level)
  const stock = !workshop.sold.includes('gear') && consignment(workshop).find((o) => o.id === kind)
  const partOrder = caravanPart(kind)
  const delivery = partOrder ? nextPart({ ...workshop, partOrder }) : undefined
  return { copies, stock, delivery, bill: recipeBill(kind, state) }
}

// Before buying or forging, compare a real spare if available. Otherwise
// simulate a Common forge copy, without changing the saved item or its tuning.
export function trialFit(items: Item[], base: Item, id: ItemKind, spare?: Item) {
  const slot = ITEMS[id].slot
  if (slot !== 'sight' && slot !== 'barrel' && slot !== 'magazine') return
  if (!ITEMS[base.kind].mods?.includes(slot)) return
  const old = items.find(i => i.id === base.mods[slot])
  if (!spare && old?.kind === id) return
  let preview = 'preview'
  while (items.some(i => i.id === preview)) preview += '-'
  const sample: Item = spare ?? { id: preview, kind: id, tier: 1, level: 1, rarity: 'Common', mods: {} }
  const next = { ...base, mods: { ...base.mods, [slot]: sample.id }, patterns: { ...base.patterns } }
  const reset = !!next.patterns[slot]
  delete next.patterns[slot]
  const pool = spare ? items : [...items, sample]
  return { next, old, sample, pool, reset }
}

type Board = {
  game: Progression
  guide: Record<ItemKind, string>
  stats: (items: Item[], next: Item, before: Item) => { label: string; from: string; value: string; delta: string; change: number }[]
  track?: { current: () => ItemKind | undefined; toggle: (id: ItemKind) => void }
  open: (station: 'shop' | 'forge', kind: ItemKind, button: string) => void
  choose: (item: Item, host?: Item) => void
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') {
  const n = document.createElement(tag)
  n.className = cls
  if (text) n.textContent = text
  return n
}
function button(label: string, action: () => void, cls = '') {
  const b = el('button', cls, label)
  b.type = 'button'
  b.onclick = action
  return b
}
function icon(kind: string) {
  const i = el('span', 'part-emblem')
  i.setAttribute('aria-hidden', 'true')
  i.innerHTML = lootIcon(kind)
  return i
}

export function openBoard(config: Board, target: { base: Item; socket?: string; selected?: string } | { lost: ItemKind; stand: number }) {
  const { game, guide, track } = config
  const state = game.state,
    w = state.workshop
  const forge = game.buildInfo('forge').completed
  const gear = 'base' in target ? target.base : undefined
  const slots = gear ? sockets(gear) : []
  const dlg = el('dialog', 'parts-board')
  dlg.setAttribute('aria-label', 'Parts board')
  const head = el('header')
  const title = el('div')
  title.append(
    el('small', '', 'PARTS BOARD'),
    el('h2', '', 'lost' in target ? 'Outfit · Stand ' + target.stand : ITEMS[target.base.kind].label),
  )
  const close = button('×', () => dlg.close(), 'parts-close')
  close.setAttribute('aria-label', 'Close parts board')
  head.append(title, close)
  const body = el('div', 'parts-body')
  const list = el('div', 'parts-list')
  const details = el('section', 'parts-detail')
  details.setAttribute('aria-live', 'polite')
  const tabs = new Map<ItemKind, HTMLButtonElement>()
  const rails = new Map<string, HTMLButtonElement>()
  const go = (station: 'shop' | 'forge', id: ItemKind, key: string) => {
    dlg.close()
    config.open(station, id, key)
  }
  const show = (id: ItemKind) => {
    const slot = ITEMS[id].slot
    for (const [key, b] of rails) b.setAttribute('aria-pressed', String(key === slot))
    for (const [kind, b] of tabs) {
      b.hidden = ITEMS[kind].slot !== slot
      b.setAttribute('aria-pressed', String(kind === id))
    }
    if (dlg.open) tabs.get(id)?.scrollIntoView({ block: 'nearest', inline: 'center' })
    const { copies, stock, delivery, bill } = sources(state, id)
    const wearable = isWear(id)
    const name = ITEMS[id].label
    const banner = el('div', 'parts-banner')
    const desc = el('div')
    const model = partModel(id)
    if (model) {
      const identity = el('small', '', model.maker.toUpperCase() + ' · ' + MAKERS[model.maker].role)
      identity.style.color = '#' + MAKERS[model.maker].tint
      desc.append(identity)
    }
    desc.append(el('h3', '', name))
    banner.append(icon(id), desc)
    details.replaceChildren(banner)
    const chosen = 'base' in target ? target.selected : undefined
    const free = copies.find(c => !c.host && c.item.id === chosen)?.item ?? copies.find(c => !c.host)?.item
    const test = gear && trialFit(state.inventory.items, gear, id, free)
    if (!test) desc.append(el('p', '', guide[id]))
    if (gear && test) {
      const report = el('div', 'part-test')
      const from = test.old ? ITEMS[test.old.kind].label : 'Empty ' + slot
      const to = test.sample.rarity + ' · Lv ' + test.sample.level
      report.append(el('small', '', from + ' → ' + (free ? 'Bag' : 'Forge') + ' · ' + to))
      const changes = config.stats(test.pool, test.next, gear).filter(row => row.change)
      if (changes.length) {
        const headers = el('div', 'part-columns')
        for (const label of ['Weapon', 'Now', 'Preview', 'Change']) headers.append(el('span', '', label))
        report.append(headers)
      }
      for (const row of changes) {
        const change = el('div', row.change > 0 ? 'gain' : 'loss')
        change.append(
          el('span', '', row.label),
          el('span', '', row.from),
          el('b', '', row.value),
          el('b', '', row.delta),
        )
        report.append(change)
      }
      if (!changes.length) report.append(el('p', '', 'Same weapon stats'))
      if (changes.some(row => row.label === 'Spread')) report.append(el('p', '', 'Less spread means a tighter shot group.'))
      if (test.reset) report.append(el('p', '', 'Replacing this part resets its tuning.'))
      details.append(report)
    }
    if (gear && slot !== 'rune') {
      const now = specialistFit(state.inventory.items, gear, state.hero.skills)
      const fit = test ? specialistFit(test.pool, test.next, state.hero.skills) : now
      if (fit) {
        const panel = el('div', 'part-test')
        const status = fit.active ? 'Active' : 'Locked'
        const change = test && now?.active !== fit.active ? (fit.active ? 'Unlocks' : 'Disables') : status
        const title = el('small', '', 'Specialist · ' + (test ? 'Preview · ' : '') + change)
        if (fit.active) title.style.color = '#8af0bf'
        else if (now?.active) title.style.color = '#ff9f91'
        panel.append(title)
        if (fit.missing.length) panel.append(el('p', '', 'Fit ' + fit.missing.join(' + ') + '.'))
        if (!fit.maker) panel.append(el('p', '', 'Match one maker across ' + fit.rails.join(' + ') + '.'))
        if (fit.training.length) panel.append(el('p', '', 'Learn ' + fit.training.map(s => SKILLS[s].label).join(' + ') + '.'))
        panel.append(el('p', '', (fit.maker ? fit.maker + ' · ' : '') + 'A critical through the centre hits the head (at least +22% damage).'))
        details.append(panel)
      }
    }
    // When the player entered through a specific bag copy, keep that
    // copy's actions beside its own numbers even if a rarer one exists.
    if (free && copies[0]?.item !== free) copies.unshift(...copies.splice(copies.findIndex(c => c.item === free), 1))
    for (const { item, host } of copies) {
      const onBase = !!host && host.id === gear?.id
      const line = el('div', 'parts-copy')
      const detail = el('div')
      detail.append(el('strong', '', item.rarity + ' · Lv ' + item.level + (item.protected ? ' · Locked' : '')))
      if (!wearable) {
        const need = fitCost(item)
        detail.append(
          el(
            'p',
            '',
            host
              ? 'Fitted · ' + ITEMS[host.kind].label
              : fitPrice(need, w.couplings),
          ),
        )
      }
      const action = button(wearable ? 'Use on stand' : onBase ? 'Inspect' : host ? 'View host' : 'Preview', () => {
        dlg.close()
        config.choose(item, host)
      })
      if (test && item.id === free?.id) {
        action.className = 'preview-part'
        action.setAttribute('aria-label', 'Preview ' + name + ' · ' + item.rarity + ' · Lv ' + item.level)
      }
      line.append(detail, action)
      details.append(line)
    }
    if (test) details.append(el('p', 'part-traits', 'Base part · ' + guide[id]))
    details.append(
      el(
        'h4',
        '',
        'Forge · ' + (!forge ? 'Not built' : !bill ? 'Pattern locked' : bill.ready ? 'Ready' : 'Supplies needed'),
      ),
    )
    if (!bill) details.append(el('p', '', pattern(state, id).hint))
    else {
      const ledger = el('div', 'parts-ledger')
      for (const row of bill.rows) {
        const lack = Math.max(0, row.need - row.held)
        const line = el('div', lack ? 'short' : 'met')
        line.append(
          el('span', '', row.label),
          el('b', '', row.held + ' / ' + row.need),
          el('span', '', lack ? 'Need ' + lack : '✓'),
        )
        ledger.append(line)
      }
      details.append(ledger)
      const special = bill.rows.filter((row) => row.held < row.need).map((row) => row.label)
      if (special.includes('Precision parts'))
        details.append(el('p', '', 'Precision parts · Expeditions, chests and contracts.'))
      if (special.includes('Anchor silk') || special.includes('Star alloy'))
        details.append(
          el(
            'p',
            '',
            'Next qualifying return · ' +
              (w.sorties % 2 === 0 ? 'Anchor silk' : 'Star alloy') +
              '. Victory brings both.',
          ),
        )
      if (delivery)
        details.append(
          el(
            'p',
            '',
            'Install a forged part with ' + COUPLING_COST.Common + ' fitting kit. Find kits in caches or defeat Wardens.',
          ),
        )
      const actions = el('div', 'parts-actions')
      if (track) {
        const pinned = track.current() === id
        const follow = button(
          pinned ? 'Stop tracking' : 'Track on map',
          () => {
            track.toggle(id)
            show(id)
            details.querySelector<HTMLButtonElement>('.track-part')?.focus({ preventScroll: true })
          },
          'track-part',
        )
        follow.setAttribute('aria-pressed', String(pinned))
        actions.append(follow)
      }
      if (forge) actions.append(button('Open Forge', () => go('forge', id, 'forge-' + id)))
      details.append(actions)
      const tracked = track?.current()
      if (tracked) details.append(el('p', 'parts-pin', '★ Tracking · ' + ITEMS[tracked].label))
    }
    if (game.buildInfo('shop').completed && (stock || delivery)) {
      details.append(el('h4', '', 'Trading Post'))
      if (stock)
        details.append(
          button('In stock · ' + stock.rarity + ' · ' + stock.price + ' coins', () => go('shop', id, 'order-' + id)),
        )
      if (delivery) {
        const reserved = w.partOrder === id
        details.append(
          el(
            'p',
            '',
            (reserved ? 'Reserved' : 'Next delivery if reserved') +
              ' · ' +
              delivery.rarity +
              ' · ' +
              delivery.price +
              ' coins',
          ),
        )
        details.append(button('View reservations', () => go('shop', id, 'reserve-' + id)))
      }
    }
    details.scrollTop = 0
  }
  if ('base' in target) {
    const missing = slots.filter((s) => !s.fitted).length
    list.append(el('small', '', missing + ' OF ' + slots.length + ' SOCKETS OPEN'))
    const railBar = el('nav', 'part-rails')
    railBar.setAttribute('aria-label', 'Choose socket')
    const preferred = new Map<string, ItemKind>()
    for (const slot of slots) {
      const key = button(slot.slot === 'magazine' ? 'Mag' : slot.slot, () => show(preferred.get(slot.slot)!))
      key.title = slot.slot + (slot.fitted ? ' · Fitted' : ' · Open')
      railBar.append(key)
      rails.set(slot.slot, key)
      for (const id of slot.options) {
        const { copies, bill } = sources(state, id)
        const fitted = copies.some((c) => c.item.id === slot.fitted)
        const free = copies.filter((c) => !c.host).length
        if (copies.some(c => c.item.id === target.selected)) preferred.set(slot.slot, id)
        else if (!preferred.has(slot.slot) && free) preferred.set(slot.slot, id)
        const status = fitted
          ? 'Fitted'
          : free
            ? free + ' in bag'
            : copies.length
              ? 'On other gear'
              : !bill
                ? 'Locked'
                : bill.ready && forge ? 'Forge ready' : 'Blueprint'
        const pick = button('', () => show(id))
        const label = el('span')
        label.append(el('b', '', ITEMS[id].label), el('small', '', status))
        pick.append(icon(id), label)
        tabs.set(id, pick)
        list.append(pick)
      }
      if (!preferred.has(slot.slot)) {
        preferred.set(slot.slot, state.inventory.items.find(i => i.id === slot.fitted)?.kind ?? slot.options[0])
      }
    }
    body.classList.add('socket-parts')
    body.append(railBar, list)
    const first = slots.find((s) => s.slot === target.socket) ?? slots.find((s) => !s.fitted) ?? slots[0]
    show(preferred.get(first.slot)!)
  } else {
    body.classList.add('piece-only')
    show(target.lost)
  }
  body.append(details)
  dlg.append(head, body)
  dlg.onclose = () => dlg.remove()
  dlg.addEventListener('keydown', (e) => e.stopPropagation())
  document.body.append(dlg)
  dlg.showModal()
  list.querySelector<HTMLButtonElement>('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}
