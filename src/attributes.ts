import { attributeSheet, type AttributeReading } from './heroKit.ts'
import type { Attribute, Progression } from './progression.ts'

/**
 * Where attribute points are spent. Every row shows the number it moves as Liv has it now and as she would
 * have it, computed from the same body she fights with, so the green number is the truth.
 */
export type AttributeDesk = {
  game: Progression
  icon(key: string, style?: string): HTMLElement
  action(key: string, label: string, fn: () => unknown, disabled?: boolean, success?: string): HTMLButtonElement
  /** What the last tap raised, shown once. */
  raised?: { id: Attribute; gain: string }
  did(raised: { id: Attribute; gain: string }): void
}
export const ATTRIBUTE_LABELS: Record<Attribute, string> = {
  strength: 'Strength',
  agility: 'Agility',
  acceleration: 'First step',
  braking: 'Braking',
  steering: 'Turn response',
  strafe: 'Strafe',
  retreat: 'Backpedal',
  vitality: 'Endurance',
  precision: 'Precision',
  reach: 'Range',
  resonance: 'Resonance',
  haste: 'Haste',
  grit: 'Grit',
  luck: 'Fortune',
  evasion: 'Evasion',
  area: 'Area',
  affliction: 'Affliction',
}
const GROUPS: [string, Attribute[]][] = [
  ['Attack', ['strength', 'precision', 'area', 'affliction', 'resonance']],
  ['Survival', ['vitality', 'grit', 'evasion']],
  ['Field', ['haste', 'reach', 'luck']],
  ['Movement', ['agility', 'acceleration', 'braking', 'steering', 'strafe', 'retreat']],
]
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, style = '', text = '') => {
  const node = document.createElement(tag)
  if (style) node.className = style
  if (text) node.textContent = text
  return node
}
/** The change written with its sign: more health is +8, a shorter wait is −1.5%. */
export const gainText = (row: AttributeReading) =>
  (row.next > row.now ? '+' : '−') + row.text(Math.abs(row.next - row.now))

export function renderAttributes(desk: AttributeDesk) {
  const { hero } = desk.game.state
  const page = make('div', 'attr-page')
  const purse = make('p', 'attr-purse')
  purse.append(
    make('b', '', String(hero.attributePoints)),
    make('span', '', hero.attributePoints === 1 ? 'attribute point to spend' : 'attribute points to spend'),
  )
  if (!hero.attributePoints) purse.classList.add('spent')
  page.append(purse)
  const sheet = attributeSheet(desk.game)
  for (const [title, ids] of GROUPS) {
    const group = make('section', 'attr-group')
    group.append(make('h4', '', title))
    const list = make('ul')
    for (const id of ids) {
      const row = sheet[id]
      const fresh = desk.raised?.id === id
      const line = make('li', fresh ? 'fresh' : '')
      const words = make('div', 'attr-words')
      words.append(make('strong', '', ATTRIBUTE_LABELS[id]), make('small', '', row.label))
      const value = make('div', 'attr-value')
      value.append(make('b', '', row.text(row.now)))
      if (!row.full) value.append(make('i', 'bench-arrow'), make('strong', '', row.text(row.next)))
      const gain = gainText(row)
      const plus = desk.action(
        'attribute-' + id,
        '',
        () => {
          const ok = desk.game.spendAttribute(id)
          if (ok) desk.did({ id, gain })
          return ok
        },
        row.full || hero.attributePoints < 1,
      )
      plus.classList.add('attr-plus')
      if (row.full) plus.append(make('span', '', 'Max'))
      else plus.append(make('i', 'bench-arrow'), make('span', '', gain.replace(' m/s', '')))
      plus.setAttribute(
        'aria-label',
        row.full
          ? ATTRIBUTE_LABELS[id] + ' is at its highest'
          : `Increase ${ATTRIBUTE_LABELS[id].toLowerCase()}: ${row.label.toLowerCase()} ${row.text(row.now)} to ${row.text(row.next)}`,
      )
      const track = make('span', 'attr-track')
      track.style.setProperty('--share', String(row.points / row.cap))
      track.title = row.points + ' of ' + row.cap + ' points'
      line.append(desk.icon(id, 'attr-icon'), words, value, plus, track)
      if (fresh) line.append(make('em', 'attr-won', '▲ ' + desk.raised!.gain))
      list.append(line)
    }
    group.append(list)
    page.append(group)
  }
  return page
}
