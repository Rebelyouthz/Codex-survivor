import { arcana, arcaneFacts, arcaneStats, learned, learnedCards, type Arcanum } from './arcana.ts'
import { actionMetric } from './fieldActions.ts'
import { paintPortrait } from './cardPortrait.ts'
import type { Progression } from './progression.ts'
import { priceTag } from './purse.ts'
import { lessonMark } from './reloadMagic.ts'
import { lessons, perfectCast, spellCooldown, spellCost, spellIds, type Grimoire, type SpellId } from './spells.ts'

type Button = (key: string, label: string, act: () => boolean, disabled: boolean, success: string) => HTMLButtonElement
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, css: string, text = '') => {
  const node = document.createElement(tag)
  node.className = css
  node.textContent = text
  return node
}

function portrait(id: string) {
  const art = make('span', 'lens-art')
  art.setAttribute('aria-hidden', 'true')
  paintPortrait(art, id)
  return art
}

/** Use the same unlock rules as the vault. One lesson can grant several cards. */
export function lessonPrizes(book: Grimoire, id: SpellId) {
  const rank = book.ranks[id] ?? 0
  if (!spellCost[rank]) return []
  const after = { ranks: { ...book.ranks, [id]: rank + 1 } }
  return learnedCards.filter(c => !learned(c.id, book) && learned(c.id, after)).map(c => c.title)
}

function spellLesson(game: Progression, action: Button, id: SpellId) {
  const state = game.state
  const book = state.workshop.grimoire
  const lesson = lessons[id]
  const rank = book.ranks[id] ?? 0
  const active = id === book.bound
  const cost = spellCost[rank]
  const card = make('article', 'spell-lesson')
  card.dataset.spell = id
  card.toggleAttribute('data-bound', active)
  const art = make('span', 'lesson-art')
  const mark = make('i', 'lesson-mark')
  mark.innerHTML = lessonMark(id)
  art.append(portrait(lesson.icon), mark)
  const heading = make('div', 'spell-heading')
  const progress = !rank ? 'Unlearned' : rank === spellCost.length ? 'Mastered' : 'Rank ' + rank + '/' + spellCost.length
  const name = make('h4', '', lesson.name)
  if (active) name.append(make('strong', 'spell-bound', 'Bound'))
  heading.append(make('small', '', lesson.role + ' · ' + progress), name)
  const stats = make('div', 'lesson-values')
  const metric = (values: readonly number[], unit: string) => {
    const current = values[Math.max(0, rank - 1)]
    const value = make('span', '', String(current))
    if (rank && cost && current !== values[rank]) value.append(make('b', '', ' → ' + values[rank]))
    value.append(' ' + unit)
    return value
  }
  stats.append(metric(lesson.damage, 'dmg'), make('span', '', lesson.reach + ' m'))
  if (lesson.count[0] > 1) stats.append(metric(lesson.count, 'targets'))
  const controls = make('div', 'spell-controls')
  if (rank) {
    const bind = action('spell-bind-' + id, active ? 'Unbind' : 'Bind',
      () => game.bindSpell(active ? undefined : id), false, active ? 'Spell slot cleared.' : lesson.name + ' bound.')
    bind.setAttribute('aria-label', bind.textContent + ' ' + lesson.name + ' for free')
    bind.classList.add('hideout-secondary')
    controls.append(bind)
  }
  const effect = make('p', 'hideout-muted', lesson.effect)
  if (cost) {
    const prizes = lessonPrizes(book, id)
    const unlocks = prizes.length ? 'Unlocks ' + prizes.join(' + ') : ''
    if (unlocks) effect.append(' ', make('strong', 'spell-prize', unlocks))
    const train = action('spell-study-' + id, rank ? 'Upgrade' : 'Learn & bind',
      () => game.studySpell(id, rank), state.coins < cost.coins || state.resources.essence < cost.essence,
      lesson.name + (rank ? ' raised to rank ' + (rank + 1) : ' learned and bound') + (unlocks ? '. ' + unlocks + '.' : '.'))
    train.classList.add('has-price')
    train.append(make('span', 'sr-only', ' ' + lesson.name + ' for '), priceTag(state, cost))
    controls.append(train)
  }
  card.append(art, heading, stats, effect, controls)
  return card
}

function castingRules() {
  const help = make('details', 'spell-notes')
  help.append(
    make('summary', '', 'Casting rules & synergies'),
    make('p', '', 'The timer by your ammo shows when the spell is ready. Lessons are permanent. Bind one spell at a time for free. Learning a new spell binds it immediately.'),
    make('p', '', 'Refill at least one round. You cast once even if you reload several weapons together. Cover blocks magic. No target means no cooldown.'),
    make('p', '', 'Your ammo keeps its element. Power and elemental bonuses apply to base damage. Foxfire shares Meteor Shower bonuses, Rime Thorns shares North Star bonuses and Storm Thread uses Shock.'),
  )
  return help
}

function skillGoal(id: Arcanum, book: Grimoire) {
  const goal = arcana[id].requirement
  if (id !== 'witchfire' && id !== 'starfall') return goal
  const rank = id === 'witchfire' ? 1 : spellCost.length
  const done = spellIds.filter(spell => (book.ranks[spell] ?? 0) >= rank)
  return goal + ' · ' + done.length + '/' + spellIds.length
}

function skillCards(book: Grimoire) {
  const shelf = make('div', 'spell-rewards')
  shelf.append(make('p', 'hideout-muted', 'Pick one at level up to replace your relic action. Your reload spell stays bound. Tap the active badge or press V / L3 to cast.'))
  for (const card of learnedCards) {
    const id = card.id
    const open = learned(id, book)
    const row = make('details', 'spell-reward')
    row.style.setProperty('--sigil', arcana[id].tint)
    row.toggleAttribute('data-earned', open)
    const summary = make('summary', '')
    const text = make('span', 'spell-heading')
    text.append(
      make('small', '', open ? '◆ Unlocked · ' + card.rarity : 'Locked · ' + skillGoal(id, book)),
      make('strong', 'spell-skill', card.title),
      make('span', 'spell-stats', actionMetric(id, 1)),
    )
    summary.append(portrait(id), text)
    const facts = make('div', 'spell-facts')
    facts.append(make('p', '', card.description))
    for (const [label, value] of arcaneFacts(id, arcaneStats(id, 1))) {
      const field = make('p', 'hideout-muted')
      field.append(make('b', '', label + ' '), value)
      facts.append(field)
    }
    row.append(summary, facts)
    row.ontoggle = () => {
      if (row.open && row.isConnected) row.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    shelf.append(row)
  }
  shelf.append(make('p', 'hideout-muted', 'Open a card for its base effects. Train unlocked cards at the Star lens.'))
  return shelf
}

export function spellSchool(game: Progression, action: Button) {
  const book = game.state.workshop.grimoire
  const school = make('section', 'hideout-section spell-school')
  const switches = make('div', 'spell-switches')
  switches.setAttribute('role', 'group')
  switches.setAttribute('aria-label', 'Spell school')
  const channel = (name: string, count: number, total: number) => {
    const button = make('button', '', name)
    button.type = 'button'
    button.append(make('span', '', count + '/' + total))
    switches.append(button)
    return button
  }
  const reload = channel('Reload spells', spellIds.filter(id => book.ranks[id]).length, spellIds.length)
  const active = channel('Active cards', learnedCards.filter(card => learned(card.id, book)).length, learnedCards.length)
  const list = make('div', 'spell-book')
  const guide = make('p', 'hideout-muted')
  if (book.bound) {
    guide.dataset.spell = book.bound
    guide.append(make('b', '', lessons[book.bound].name), ' casts on reload near foes. Every third level can offer a matching fourth card if a path is open.')
  } else guide.append('Bind one spell to cast on reload near foes.')

  const rules = make('div', 'spell-rules')
  rules.append(make('span', '', spellCooldown + ' s cooldown'), make('span', '', 'Perfect reload +' + (perfectCast - 1) * 100 + '% damage'))
  list.append(guide, rules)
  for (const id of spellIds) list.append(spellLesson(game, action, id))
  list.append(castingRules())
  school.append(switches, list)
  let cards: HTMLElement | undefined
  function select(showCards: boolean) {
    reload.setAttribute('aria-pressed', String(!showCards))
    active.setAttribute('aria-pressed', String(showCards))
    if (showCards && !cards) {
      cards = skillCards(book)
      school.append(cards)
    }
    list.hidden = showCards
    if (cards) cards.hidden = !showCards
  }
  reload.onclick = () => select(false)
  active.onclick = () => select(true)
  select(false)
  return school
}
