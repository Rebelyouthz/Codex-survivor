import {
  artifactGate,
  artifactLoadout,
  type Coffer,
  chestSupplies,
  fieldEffects,
  artifactPlaces,
  artifacts,
  attuned,
  attunement,
  describeArtifact,
  familyOf,
  gradeOf,
  grades,
  inscriptions,
  placesAt,
  supplyRoute, wheelPrizes, wheelArc, wheelTurn, wheelPrizeName, wheelReceipt,
  utcDay,
} from './coffer.ts'
import { FEATS } from './feats.ts'
import { relicPower, relicPowers, temperOf } from './reliquary.ts'
import type { Progression } from './progression.ts'
import type { Price } from './purse.ts'

/** What the chests page needs from the desk it lies on. `picked` lives there, so a new drawing keeps the place. */
export type ChestDesk = {
  game: Progression
  icon(key: string, style: string): HTMLElement
  action(key: string, label: string, run: () => unknown, disabled?: boolean, done?: string): HTMLButtonElement
  priced(button: HTMLButtonElement, price: Price): HTMLButtonElement
  first?: 'daily' | 'wheel' | 'shelf' | 'machine'
  picked: { lowest?: boolean; artifact?: number }
  /** Draw the page again after another choice. */
  look(): void
  /** Walk up to the machine and play. */
  machine?: () => void
  wheelSound?: (step: 'lever' | 'tick' | 'stop', grade: number) => void
  collected?: () => void
}
export const GRADE_TINTS = ['#cfdddf', '#89df91', '#66baff', '#cf97f5', '#ffb04e', '#ff5469'] as const
export const chestIcon = (grade: number) => 'chest-' + grades[grade]!.toLowerCase()

/** Everything a chest of this grade is sure to hold, picture and number. The same sums as `openChest`. */
export function chestHolds(grade: number, artifact: boolean): [icon: string, count: number, name: string][] {
  const { coins, parts, wire, cores, couplings, stock } = chestSupplies(grade)
  const all: [string, number, string][] = [
    ['cards', 1, grades[grade] + ' card'],
    ['artifact-0', +artifact, 'Artifact'],
    ['coins', coins, 'Coins'],
    ['parts', parts, 'Parts'],
    ['scrap', stock.scrap, 'Scrap'],
    ['wire', wire, 'Wire'],
    ['wood', stock.wood, 'Wood'],
    ['core', cores, 'Core'],
    ['essence', stock.essence, 'Essence'],
    ['ore', stock.ore, 'Ore'],
    ['couplings', couplings, couplings === 1 ? 'Fitting kit' : 'Fitting kits'],
    ['goldOre', stock.goldOre, 'Gold ore'],
  ]
  return all.filter(([, count]) => count)
}
/** The chest that lies on the table: the one she picked, else the finest she has. */
export function onTable(chests: readonly number[], picked?: number) {
  if (picked !== undefined) return picked
  let best = chests.length - 1
  while (best > 0 && !chests[best]) best--
  return best
}
export function untilMidnight(now = Date.now()) {
  const minutes = Math.ceil((86400000 - (now % 86400000)) / 60000)
  return minutes < 60 ? minutes + ' min' : Math.floor(minutes / 60) + ' h ' + (minutes % 60) + ' min'
}

function make<K extends keyof HTMLElementTagNameMap>(tag: K, style = '', text = '') {
  const node = document.createElement(tag)
  if (style) node.className = style
  if (text) node.textContent = text
  return node
}
function pick(style: string, chosen: boolean, name: string, activate: () => void) {
  const button = make('button', style)
  button.type = 'button'
  button.setAttribute('aria-pressed', String(chosen))
  button.setAttribute('aria-label', name)
  button.onclick = activate
  return button
}
function heading(desk: ChestDesk, title: string, icon: string, count?: [icon: string, n: number, name: string]) {
  const head = make('header', 'case-head')
  head.append(desk.icon(icon, 'case-emblem'), make('h3', '', title))
  if (count) {
    const held = make('b', count[1] ? 'held' : 'held none')
    held.append(desk.icon(count[0], 'case-count'), String(count[1]), make('small', '', count[2]))
    head.append(held)
  }
  return head
}

function daily(desk: ChestDesk) {
  const { coffer: box } = desk.game.state
  const ready = utcDay() > box.day
  const today = !ready && box.visits && box.visits%7===0 ? 7 : box.visits % 7
  const view = make('section', 'case')
  view.append(heading(desk, 'Daily chest', chestIcon(0)))
  const week = make('ol', 'week')
  supplyRoute.forEach((_, i) => {
    const day = make('li', i === today && ready ? 'now' : i < today ? 'had' : '')
    day.style.setProperty('--tint', GRADE_TINTS[0])
    day.append(desk.icon(chestIcon(0), 'week-chest'), make('b', '', i < today ? '✓' : 'Day ' + (i + 1)))
    day.title = 'Sealed chest and key'
    week.append(day)
  })
  view.append(
    week,
    make('p','','Day 3 grants 8 extra coins. Day 7 grants a Reliquary token. Missed days keep your progress.'),
    desk.action(
      'daily-delivery',
      ready
        ? 'Take today’s chest and key'
        : 'Next chest in ' + untilMidnight(),
      () => desk.game.claimSupply(),
      !ready,
      'Delivery secured.',
    ),
  )
  return view
}

function luckyWheel(desk: ChestDesk) {
  const prior = desk.game.state.coffer.wheel
  const ready = utcDay() > (prior?.day ?? 0)
  const view = make('section', 'case wheel-case')
  view.append(heading(desk, 'Lucky wheel', 'orbit'))
  const panel = make('div', 'daily-wheel')
  const axis = make('div', 'daily-axis')
  axis.setAttribute('aria-hidden', 'true')
  const dial = make('div', 'daily-dial')
  const key = make('ol')
  const priorIndex = prior?.edition === 2 ? prior.result : undefined
  wheelPrizes.forEach(({ icon, grade, amount }, index) => {
    const coin = make('span', 'spin-spoke')
    coin.style.setProperty('--arc', (index + .5) * wheelArc + 'deg')
    const item = make('li')
    for (const mark of [coin, item]) mark.style.setProperty('--tint', GRADE_TINTS[grade])
    coin.append(desk.icon(icon, 'spin-icon'), make('b', '', String(amount)))
    dial.append(coin)
    item.append(desk.icon(icon, 'spin-icon'), wheelPrizeName(index))
    if (!ready && index === priorIndex) item.className = 'won'
    key.append(item)
  })
  const rotation = (deg: number) => 'rotate(' + deg + 'deg)'
  dial.style.transform = rotation(wheelTurn(0, priorIndex).from)
  axis.append(dial, make('div', 'spin-center'))
  panel.append(axis, key)
  const button = make('button', 'hideout-action', ready ? 'Spin free' : 'Next spin in ' + untilMidnight())
  button.type = 'button'
  button.dataset.campAction = 'daily-wheel'
  const message = make('p', 'wheel-result', ready
    ? 'One free spin per UTC day' : 'Received ' + wheelReceipt(prior!))
  message.setAttribute('role', 'status')
  const odds = make('small', 'wheel-odds', (100 / wheelPrizes.length) + '% per slice')
  button.disabled = !ready
  button.onclick = () => {
    if (button.disabled || !view.isConnected) return
    // Commit before motion. Leaving, skipping, or returning can never pay again.
    button.disabled = true
    try {
      if (!desk.game.spinDaily()) return desk.look()
    } catch (error) {
      message.textContent = error instanceof Error ? error.message : 'Could not save your spin.'
      button.disabled = false
      return
    }
    const result = desk.game.state.coffer.wheel!.result
    const { grade } = wheelPrizes[result]!
    const { from, to } = wheelTurn(result, priorIndex)
    button.textContent = 'Spinning…'
    message.textContent = 'Prize secured'
    dial.style.transform = rotation(to)
    desk.collected?.()
    const settle = () => {
      if (!view.isConnected) return
      if (!document.hidden) desk.wheelSound?.('stop', grade)
      desk.look()
    }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !dial.animate) return settle()
    desk.wheelSound?.('lever', grade)
    const duration = 2450
    // Sample one fixed curve for both animation and the clicks at actual boundaries.
    const frames: Keyframe[] = []
    const ticks: number[] = []
    let prevSlice = 0
    for (let i = 0; i <= 96; i++) {
      const t = i / 96, angle = from + (to - from) * (1 - (1 - t) ** 2.8)
      frames.push({ transform: rotation(angle) })
      const slice = Math.floor(angle / wheelArc)
      if (i && prevSlice !== slice && t * duration - (ticks.at(-1) ?? 0) > 85) ticks.push(t * duration)
      prevSlice = slice
    }
    const spin = dial.animate(frames, duration)
    let tick = 0
    const click = () => {
      if (!view.isConnected || spin.playState !== 'running') return
      const time = Number(spin.currentTime)
      if (ticks[tick] <= time) {
        while (ticks[tick] <= time) tick++
        if (!document.hidden) desk.wheelSound?.('tick', grade)
      }
      if (tick < ticks.length) requestAnimationFrame(click)
    }
    requestAnimationFrame(click)
    spin.onfinish = spin.oncancel = settle
  }
  view.append(panel, message, odds, button)
  return view
}

// Keep stored rarities and their guarantees. Never reach past a lower grade to fuse higher ones.
export function sealedShelf(chests: readonly number[]) {
  const count = chests.reduce((sum, n) => sum + n, 0)
  const lowest = chests.findIndex((n) => n > 0)
  const best = onTable(chests)
  const canFuse = lowest >= 0 && lowest < grades.length - 1 && chests[lowest] >= 3
  return { count, lowest, best, canFuse }
}

function shelf(desk: ChestDesk) {
  const { game, picked } = desk
  const { coffer: box } = game.state
  const { count, lowest, best, canFuse } = sealedShelf(box.chests)
  const view = make('section', 'case')
  view.append(heading(desk, 'Your chests', chestIcon(0), ['ward-key', box.keys, box.keys === 1 ? 'key' : 'keys']))

  const table = make('div', 'chest-table' + (count ? '' : ' bare'))
  const picture = make('div', 'chest-picture')
  picture.append(desk.icon(chestIcon(0), 'chest-big'))
  const words = make('div', 'chest-words')
  words.append(make('strong', '', count === 1 ? '1 sealed chest' : count + ' sealed chests'))
  words.append(make('p', '', count
    ? 'The glow reveals the grade. Higher grades hold more loot.'
    : 'Claim a daily delivery or beat a map boss to earn a chest.'))
  if (count > 1) {
    const order = make('div', 'chest-order')
    for (const low of [false, true]) {
      const label = low ? 'Lowest first' : 'Best first'
      const button = pick('', !!picked.lowest === low, label, () => {
        picked.lowest = low
        desk.look()
      })
      button.textContent = label
      order.append(button)
    }
    words.append(order)
  }
  const buttons = make('div', 'chest-buttons')
  const open = desk.action(
    'open-chest',
    count ? (box.keys ? 'Open · 1 key' : 'No key') : 'None yet',
    () => game.openChest(picked.lowest ? lowest : best, Math.random(), Math.random()),
    !count || !box.keys,
    'Seal broken.',
  )
  buttons.append(open)
  table.append(picture, words, buttons)
  view.append(table)
  if (count >= 3) {
    const details = make('details', 'chest-fusion')
    details.append(make('summary', '', 'Fuse chests'), make('p', 'case-note',
      'Trade your three lowest chests for one grade higher. All three must match. Mythical chests cannot be fused. No key needed.'))
    const fuse = desk.action('merge-chest', 'Fuse 3 into 1', () => {
      const current = sealedShelf(game.state.coffer.chests)
      return current.canFuse && current.lowest === lowest && game.mergeChests(lowest)
    }, !canFuse, 'Three chests fused into one.')
    fuse.classList.add('hideout-secondary')
    details.append(fuse)
    view.append(details)
  }
  return view
}

function machine(desk: ChestDesk) {
  const { coffer: box } = desk.game.state
  const view = make('section', 'case')
  view.append(
    heading(
      desk,
      'Artifact machine',
      'reliquary',
      ['token', box.tokens, box.tokens === 1 ? 'token' : 'tokens'],
    ),
  )
  const card = make('div', 'machine-card')
  const how = make('ol', 'machine-how')
  for (const [icon, text] of [
    ['token', 'One token, three wheels'],
    ['relic-case', 'Keep one of the three'],
    ['rarity', 'Two alike, one grade up. Three, two up'],
  ] as const) {
    const step = make('li')
    step.append(desk.icon(icon === 'rarity' ? 'attribute' : icon, 'hold-icon'), make('span', '', text))
    how.append(step)
  }
  const play = make('button', 'hideout-action')
  play.type = 'button'
  play.dataset.campAction = 'open-reliquary'
  play.disabled = !desk.machine
  play.textContent = box.spin ? 'Choose your artifact' : 'Play'
  if (!box.spin) play.append(desk.icon('token', 'button-icon'), '1')
  play.onclick = () => desk.machine?.()
  card.append(desk.icon('reliquary', 'machine-picture'), how, play)
  view.append(card)
  if (!box.tokens && !box.spin)
    view.append(make('p', 'case-note', 'Clear a map or reach an Endless milestone for a token.'))
  return view
}

type Change = { label: string; value: string; direction: number }

/** Preview only the contribution from artifacts, including both set thresholds.
 * Compute the two loadouts through the same functions that assemble a run. */
export function artifactChanges(box: Coffer, level: number, id: number, outgoing?: number) {
  const equipped = artifactLoadout(box, level, id, outgoing)
  if (!equipped) return
  const proposed = { ...box, equipped }
  const a = attunement(box), b = attunement(proposed)
  const rows: Change[] = []
  function delta(label: string, change: number, unit = '') {
    const n = Math.round(change * 100) / 100
    if (n) rows.push({ label, value: (n > 0 ? '+' : '−') + Math.abs(n) + unit, direction: Math.sign(n) })
  }
  delta('Max HP', b.health - a.health)
  delta('Damage', (b.damage - a.damage) * 100, '%')
  delta('Movement', b.speed - a.speed)
  delta('Attack rate', (b.rate - a.rate) * 100, '%')
  for (const [family, old] of a.counts.entries()) {
    const count = b.counts[family]!
    if ((old >= 2) !== (count >= 2))
      rows.push({ label: artifacts[family*2]![1] + ' pair', value: count >= 2 ? 'Active' : 'Lost', direction: count - old })
    if ((old >= 3) !== (count >= 3))
      rows.push({ label: attuned[family]!.name, value: count >= 3 ? 'Active' : 'Lost', direction: count - old })
  }
  const prev = relicPower(box), lead = relicPower(proposed)
  if (prev?.feat !== lead?.feat)
    rows.push({ label: 'First slot', value: lead ? FEATS[lead.feat].name : 'Empty', direction: lead ? 0 : -1 })
  if (lead) {
    const changed = !prev || prev.feat !== lead.feat
    const cooldown = Math.round(FEATS[lead.feat].recharge / lead.haste)
    const previous = prev && Math.round(FEATS[prev.feat].recharge / prev.haste)
    if (changed || prev.might !== lead.might)
      rows.push({label:'Power', value:Math.round(lead.might*100) + '%', direction:changed ? 0 : lead.might - prev.might})
    if (changed || prev.area !== lead.area)
      rows.push({label:'Reach', value:Math.round(lead.area*100) + '%', direction:changed ? 0 : lead.area - prev.area})
    if (changed || previous !== cooldown)
      rows.push({label:'Charge time', value:cooldown + ' s', direction:changed ? 0 : previous! - cooldown})
    if (prev?.ready !== lead.ready && (prev || lead.ready))
      rows.push({label:'Start charged', value:lead.ready ? 'Yes' : 'No', direction:lead.ready ? 1 : -1})
  }
  return rows
}

// Small positive bonuses round to the same value at some ranks. Show
// only the actual gain and the power the piece would have in slot one.
export function temperPreview(box: Coffer, id: number, level: number, outgoing?: number) {
  const rank = box.ranks[id]
  if (!rank || rank >= 24 || level < artifactGate) return
  const rest = box.equipped.filter(other => other !== id && other !== outgoing).slice(0, placesAt(level) - 1)
  const next = { ...box, ranks: box.ranks.slice(), equipped: [id, ...rest] }
  const now = relicPower(next)!
  next.ranks[id] = rank + 1
  const then = relicPower(next)!
  const lines = []
  if (describeArtifact(id,rank) !== describeArtifact(id,rank + 1))
    lines.push(describeArtifact(id,rank + 1))
  lines.push('In slot 1 · ' + Math.round(100 * now.might) + ' → ' + Math.round(100 * then.might) + '% power')
  if (then.ready && !now.ready) lines.push('Start charged')
  return lines.join(' · ')
}

function artifactFit(desk: ChestDesk, id: number, card: HTMLElement) {
  const { game } = desk
  const { coffer: box, hero } = game.state
  const worn = box.equipped.includes(id)
  const full = !worn && box.equipped.length >= placesAt(hero.level)
  // Default to the last socket, keeping the lead power in its place.
  let outgoing = full ? box.equipped.at(-1) : undefined
  const bind = desk.action('bind-' + id, worn ? 'Take off' : 'Wear',
    () => game.equipArtifact(id, outgoing), false, 'Loadout saved.')
  if (worn) bind.classList.add('hideout-secondary')
  const preview = make('section','relic-fit')
  const summary = make('div','relic-deltas')
  const choices = make('div','relic-choices')
  const rank = box.ranks[id]
  const next = rank < 24 && game.buildInfo('forge').completed ? make('p', 'relic-next') : undefined
  if (next) card.querySelector('.relic-words')!.append(next)
  function refresh() {
    if (next) next.replaceChildren(make('i', 'bench-arrow'), 'Lv ' + (rank + 1) + ' · ' + temperPreview(box, id, hero.level, outgoing))
    const changes = artifactChanges(box, hero.level, id, outgoing)
    bind.disabled = !changes
    if (outgoing !== undefined) {
      bind.textContent = 'Replace ' + artifacts[outgoing]![0]
      Array.from(choices.children).forEach((el,i) => el.setAttribute('aria-pressed',String(box.equipped[i] === outgoing)))
    }
    summary.replaceChildren()
    for (const { label, value, direction } of changes ?? []) {
      const row = make('span',direction > 0 ? 'gain' : direction < 0 ? 'loss' : '')
      row.append(make('span','',label),make('strong','',value))
      summary.append(row)
    }
    if (!changes?.length) summary.append('No stat change')
  }
  if (full) {
    choices.setAttribute('role','group')
    choices.setAttribute('aria-label','Choose an artifact to replace')
    for (const [i,old] of box.equipped.entries()) {
      const button = pick('relic-choice',old === outgoing,artifacts[old]![0],() => {
        outgoing = old
        refresh()
      })
      button.append(desk.icon('artifact-'+old,'relic-icon'),make('span','',(i+1)+' · '+artifacts[old]![0]))
      choices.append(button)
    }
    preview.append(make('b','','Replace which artifact?'),choices)
  }
  summary.setAttribute('aria-live','polite')
  summary.setAttribute('aria-atomic','true')
  preview.append(make('b','',worn ? 'If removed' : 'Loadout change'),summary)
  refresh()
  card.append(preview)
  return bind
}

function collection(desk: ChestDesk) {
  const { game, picked } = desk
  const { coffer: box, hero, resources } = game.state
  const places = placesAt(hero.level)
  const { counts, power } = attunement(box)
  const view = make('section', 'case')
  const owned = box.ranks.filter(Boolean).length
  view.append(heading(desk, 'Your artifacts', 'relic-case', ['relic-case', owned, 'of ' + artifacts.length]))

  // What she carries. The first one lends her its power.
  const shown = picked.artifact !== undefined && box.ranks[picked.artifact]
    ? picked.artifact : box.equipped[0] ?? box.ranks.findIndex(Boolean)
  const worn = make('div', 'relic-places')
  worn.style.setProperty('--open-places', String(places))
  artifactPlaces.slice(0, places).forEach((_, i) => {
    const id = box.equipped[i]
    const name = id === undefined ? 'Empty' : artifacts[id]![0]
    const place = pick('relic-place', id !== undefined && id === shown, name, () => {
      if (id !== undefined) picked.artifact = id
      desk.look()
    })
    place.disabled = id === undefined
    if (id !== undefined) {
      place.style.setProperty('--tint', GRADE_TINTS[gradeOf(box.ranks[id]!)]!)
      place.append(desk.icon('artifact-' + id, 'relic-icon'))
      if (!i) place.classList.add('leads')
    } else place.append(make('i', 'free'))
    place.append(make('small', '', name))
    worn.append(place)
  })
  view.append(worn)
  const lead = relicPower(box)
  if (lead) {
    const id = box.equipped[0]!
    const card = make('div', 'relic-lead')
    card.style.setProperty('--tint', FEATS[lead.feat].tint)
    const words = make('div')
    const facts = [
      Math.round(lead.might * 100) + '% power',
      Math.round(lead.area * 100) + '% reach',
      'ready in ' + Math.round(FEATS[lead.feat].recharge / lead.haste) + ' s',
    ]
    if (lead.ready) facts.push('charged from the start')
    words.append(
      make('small', '', 'Your power, from the first artifact'),
      make('strong', '', FEATS[lead.feat].name),
      make('p', '', relicPowers[familyOf(id)]!.text),
      make('span', '', facts.join(' · ')),
    )
    card.append(desk.icon('feat-' + lead.feat, 'hideout-art'), words)
    view.append(card)
  }

  if (!owned) {
    view.append(make('p', 'hideout-muted', 'Open a sealed chest or spend a token to discover your first artifact.'))
    return view
  }
  const rank = box.ranks[shown]!
  const family = familyOf(shown)
  const card = make('div', 'relic-card')
  card.style.setProperty('--tint', GRADE_TINTS[gradeOf(rank)]!)
  const words = make('div', 'relic-words')
  const title = make('strong', '', artifacts[shown]![0])
  title.append(make('small', '', grades[gradeOf(rank)] + ' · level ' + rank + ' / 24'))
  words.append(
    title,
    make('p', 'relic-stats', describeArtifact(shown, rank)),
    make('p', '', 'First place gives ' + FEATS[relicPowers[family]!.feat].name + ' · ' + temperOf(shown).line),
  )
  if (fieldEffects[shown]) words.append(make('p', '', fieldEffects[shown]))
  const buttons = make('div', 'chest-buttons')
  card.append(desk.icon('artifact-' + shown, 'relic-big'), words)
  const bound = box.equipped.includes(shown)
  buttons.append(artifactFit(desk,shown,card))
  if (bound && box.equipped[0] !== shown)
    buttons.append(
      desk.action(
        'lead-' + shown,
        'Put first',
        () => game.leadArtifact(shown),
        false,
        FEATS[relicPowers[family]!.feat].name + ' is ready for the next run.',
      ),
    )
  if (rank < 24 && game.buildInfo('forge').completed) {
    const essence = Math.ceil(rank / 4)
    const raise = desk.action(
      'temper-' + shown,
      rank % 4 === 0 ? 'Raise to ' + grades[gradeOf(rank) + 1] : 'Level up',
      () => game.temperArtifact(shown),
      resources.essence < essence || resources.scrap < 2,
    )
    raise.classList.add('hideout-secondary')
    buttons.append(desk.priced(raise, { essence, scrap: 2 }))
  }
  card.append(buttons)
  view.append(card)

  // Reveal families as their first member is found, without leaking the others.
  const all = make('div', 'relic-families')
  attuned.forEach((full, f) => {
    const line = make('div', 'relic-family' + (counts[f]! >= 2 ? ' lit' : ''))
    const members = artifacts.map((_, id) => id).filter((id) => box.ranks[id] && familyOf(id) === f)
    if (!members.length) return
    line.append(make('b', '', artifacts[members[0]!]![1]))
    const tiles = make('div', 'relic-tiles')
    for (const id of members) {
      const have = box.ranks[id]!
      const tile = pick('relic-tile', id === shown, artifacts[id]![0], () => {
        picked.artifact = id
        desk.look()
      })
      if (have) tile.style.setProperty('--tint', GRADE_TINTS[gradeOf(have)]!)
      tile.append(desk.icon('artifact-' + id, 'relic-icon'))
      if (box.equipped.includes(id)) tile.append(make('i', 'worn', '✓'))
      tiles.append(tile)
    }
    const gives = make('ol', 'inscription-steps')
    for (const [need, text] of [
      [2, inscriptions[f]!],
      [3, full.name + ': ' + full.effect],
    ] as const) {
      if (members.length < need || places < need) continue
      const step = make('li', counts[f]! >= need && (need < 3 || full.id === power) ? 'lit' : '')
      step.append(make('b', '', counts[f] + '/' + need + ' bound'), make('span', '', text))
      gives.append(step)
    }
    line.append(tiles, gives)
    if (members.length < 2)
      line.append(make('small', 'hideout-muted', 'Find one more in this family for a pair.'))
    all.append(line)
  })
  view.append(all)
  return view
}

/** Chests, the machine and what came out of them: pictures first, one thing at a time on the table. */
export function renderChests(desk: ChestDesk) {
  const page = make('div', 'chest-page')
  const { coffer, hero } = desk.game.state
  const waits = utcDay() > coffer.day
  const parts = [shelf(desk), daily(desk), luckyWheel(desk)]
  if (hero.level >= artifactGate) parts.push(machine(desk))
  // A directory visit opens the shelf it advertised, including the free spin.
  // Normal visits keep the first available chest or daily delivery in front.
  const first = desk.first ? { shelf: 0, daily: 1, wheel: 2, machine: 3 }[desk.first]
    : waits && !(coffer.keys && coffer.chests.some(Boolean)) ? 1 : 0
  if (first && parts[first]) parts.unshift(...parts.splice(first, 1))
  page.append(...parts)
  if (hero.level >= artifactGate) page.append(collection(desk))
  return page
}
