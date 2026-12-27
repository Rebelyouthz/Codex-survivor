import { arcana, learned, learnedCards } from './arcana.ts'
import { actionMetric } from './fieldActions.ts'
import { paintPortrait } from './cardPortrait.ts'
import type { Progression } from './progression.ts'
import { priceTag } from './purse.ts'
import { lessons, perfectCast, spellCooldown, spellCost, spellIds } from './spells.ts'

type Button = (key: string, label: string, act: () => boolean, disabled: boolean, success: string) => HTMLButtonElement
const make = (tag: string, css: string, text = '') => {
  const node = document.createElement(tag)
  node.className = css
  node.textContent = text
  return node
}

export function spellSchool(game: Progression, action: Button) {
  const state = game.state
  const book = state.workshop.grimoire
  const school = make('section', 'hideout-section spell-school')
  const title = make('h3', 'sr-only', book.bound ? 'Bound · ' + lessons[book.bound].name : 'Bind one spell')
  school.append(
    title,
    make('p', 'hideout-muted', 'Bind one spell. Reload near enemies to cast automatically. A lit diamond on the weapon means ready.'),
    make('div', 'spell-rules', spellCooldown + ' s cooldown   ·   Perfect reload  +' + (perfectCast - 1) * 100 + '% damage'),
  )
  const list = make('div', 'spell-book')
  for (const id of spellIds) {
    const lesson = lessons[id]
    const rank = book.ranks[id] ?? 0
    const active = id === book.bound
    const cost = spellCost[rank]
    const card = make('article', 'spell-lesson')
    card.dataset.spell = id
    card.toggleAttribute('data-bound', active)
    const portrait = make('span', 'lens-art')
    portrait.setAttribute('aria-hidden', 'true')
    paintPortrait(portrait, lesson.icon)
    const heading = make('div', 'spell-heading')
    const name = make('h4', '', lesson.name)
    const progress = !rank ? 'Unlearned' : rank === spellCost.length ? 'Mastered' : 'Rank ' + rank + '/' + spellCost.length
    heading.append(
      make('small', '', (active ? '◆ Bound' : lesson.role) + ' · ' + progress),
      name,
    )
    const compare = (values: readonly number[]) => {
      const current = values[Math.max(0, rank - 1)]
      return String(current) + (rank && cost && current !== values[rank] ? ' → ' + values[rank] : '')
    }
    const stats = compare(lesson.damage) + ' base dmg · ' + lesson.reach + ' m' +
      (lesson.count[0] > 1 ? ' · ' + compare(lesson.count) + ' targets' : '')
    const controls = make('div', 'spell-controls')
    if (rank) {
      const bind = action('spell-bind-' + id, active ? 'Unbind' : 'Bind',
        () => game.bindSpell(active ? undefined : id), false, active ? 'Spell slot cleared.' : lesson.name + ' bound.')
      bind.setAttribute('aria-label', bind.textContent + ' ' + lesson.name + ' for free')
      bind.classList.add('hideout-secondary')
      controls.append(bind)
    }
    if (cost) {
      const after = { ranks: { ...book.ranks, [id]: rank + 1 } }
      const prizes = learnedCards.filter(c => !learned(c.id, book) && learned(c.id, after))
      const unlocks = prizes.length ? 'Unlocks ' + prizes.map(c => c.title).join(' + ') : ''
      if (unlocks) heading.append(make('strong', 'spell-prize', unlocks))
      const train = action('spell-study-' + id, rank ? 'Upgrade' : 'Learn & bind',
        () => game.studySpell(id, rank), state.coins < cost.coins || state.resources.essence < cost.essence,
        lesson.name + (rank ? ' raised to rank ' + (rank + 1) : ' learned and bound') + (unlocks ? '. ' + unlocks + '.' : '.'))
      train.classList.add('has-price')
      train.append(make('span', 'sr-only', ' ' + lesson.name + ' for '), priceTag(state, cost))
      controls.append(train)
    }
    card.append(portrait, heading, make('div', 'spell-stats', stats),
      make('p', 'hideout-muted', lesson.effect), controls)
    list.append(card)
  }
  school.append(list, make('p', 'hideout-muted', 'Lessons are permanent. Switch spells here for free.'))
  const help = make('details', 'spell-notes')
  help.append(
    make('summary', '', 'Casting rules & synergies'),
    make('p', '', 'Refill at least one round. The spell casts once even if you reload several weapons together. Cover blocks it. No target means no cooldown.'),
    make('p', '', 'Spells keep your ammo type intact. Power and elemental bonuses apply to base damage. Foxfire shares Meteor Shower bonuses, Rime Thorns shares North Star bonuses and Storm Thread uses Shock.'),
  )
  const shelf = make('div', 'spell-rewards')
  const unlocked = learnedCards.filter(c => learned(c.id, book)).length
  school.append(help, make('h3', 'spell-rules', 'Active skill cards · ' + unlocked + ' / ' + learnedCards.length),
    make('p', 'hideout-muted', 'Earn these through lessons. They can appear at level up. Pick one to replace your relic action. Your reload spell stays bound.'))
  for (const card of learnedCards) {
    const id = card.id
    const open = learned(id, book)
    const row = make('article', 'spell-reward')
    row.style.setProperty('--sigil', arcana[id].tint)
    row.toggleAttribute('data-earned', open)
    const art = make('span', 'lens-art')
    art.setAttribute('aria-hidden', 'true')
    paintPortrait(art, id)
    const text = make('div', 'spell-heading')
    text.append(
      make('small', '', open ? '◆ Unlocked · ' + card.rarity : 'Locked · ' + arcana[id].requirement),
      make('h4', '', card.title),
      make('p', 'hideout-muted', card.description),
      make('div', 'spell-stats', 'Base · ' + actionMetric(id, 1)),
    )
    row.append(art, text)
    shelf.append(row)
  }
  school.append(shelf, make('p', 'hideout-muted', 'Train these cards at the Star lens. In a run, tap the active badge or press V / L3 to cast.'))
  return school
}
