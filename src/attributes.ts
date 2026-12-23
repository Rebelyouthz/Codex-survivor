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
  /** The one that lies on the card at the top. */
  picked?: Attribute
  look(id: Attribute): void
  /** What the last tap raised and from where, shown once. */
  raised?: Raised
  did(raised: Raised): void
}
export type Raised = { id: Attribute; from: number; gain: string }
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
/** What each of them is for, in plain words. */
export const ATTRIBUTE_WORDS: Record<Attribute, string> = {
  strength: 'Every weapon and every power hits harder.',
  precision: 'A steadier hand: every shot and cut does more.',
  area: 'Blasts, auras and orbits cover more ground.',
  affliction: 'Bleeding, fire and frost hurt more while they last.',
  resonance: 'Each kill fills her special faster.',
  vitality: 'She can take more before she falls.',
  grit: 'Every hit that lands takes less out of her.',
  evasion: 'Now and then a hit misses her altogether.',
  haste: 'Automatic powers are ready again sooner.',
  reach: 'Runes and coins fly to her from farther off.',
  luck: 'Runes, caches and chests come in better grades.',
  agility: 'She runs faster in every direction.',
  acceleration: 'She is up to full speed sooner.',
  braking: 'She stops in a shorter stretch.',
  steering: 'She turns sharper at full speed.',
  strafe: 'She loses less speed running sideways while she aims.',
  retreat: 'She loses less speed backing away while she aims.',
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

/** The number runs from what it was to what it is now, and lands. */
function countUp(node: HTMLElement, from: number, to: number, text: (value: number) => string) {
  node.textContent = text(to)
  if (typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const long = 520
  let start = 0
  node.textContent = text(from)
  const step = (now: number) => {
    start ||= now
    const t = Math.min(1, (now - start) / long)
    node.textContent = text(from + (to - from) * (1 - (1 - t) ** 3))
    if (t < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

/** One attribute on the card: what it is, what it does, and what it gives now and next. */
function card(desk: AttributeDesk, id: Attribute, row: AttributeReading) {
  const { raised } = desk
  const won = raised?.id === id ? raised : undefined
  const box = make('div', 'attr-card' + (won ? ' won' : ''))
  box.setAttribute('role', 'status')
  const words = make('div', 'attr-card-words')
  const title = make('strong', '', ATTRIBUTE_LABELS[id])
  title.append(make('small', '', row.points + ' / ' + row.cap))
  words.append(title, make('p', '', ATTRIBUTE_WORDS[id]))
  const sum = make('div', 'attr-card-sum')
  sum.append(make('small', '', row.label))
  const line = make('span')
  const big = make('b', 'big')
  if (won) {
    line.append(make('s', '', row.text(won.from)), make('i', 'bench-arrow'), big)
    countUp(big, won.from, row.now, row.text)
  } else {
    big.textContent = row.text(row.now)
    line.append(big)
    if (!row.full) line.append(make('i', 'bench-arrow'), make('b', 'then', row.text(row.next)))
  }
  sum.append(line)
  if (won) sum.append(make('em', '', '▲ ' + won.gain + ' ' + row.label.toLowerCase()))
  box.append(desk.icon(id, 'attr-card-icon'), words, sum)
  return box
}

export function renderAttributes(desk: AttributeDesk) {
  const { hero } = desk.game.state
  const page = make('div', 'attr-page')
  const purse = make('p', 'attr-purse')
  purse.append(
    make('b', '', String(hero.attributePoints)),
    make('span', '', hero.attributePoints === 1 ? 'attribute point to spend' : 'attribute points to spend'),
  )
  if (!hero.attributePoints) purse.classList.add('spent')
  const sheet = attributeSheet(desk.game)
  const shown = desk.raised?.id ?? desk.picked ?? 'strength'
  const top = make('div', 'attr-top')
  top.append(card(desk, shown, sheet[shown]), purse)
  page.append(top)
  for (const [title, ids] of GROUPS) {
    const group = make('section', 'attr-group')
    group.append(make('h4', '', title))
    const list = make('ul')
    for (const id of ids) {
      const row = sheet[id]
      const fresh = desk.raised?.id === id
      const line = make('li', (fresh ? 'fresh ' : '') + (id === shown ? 'shown' : ''))
      // The name lays it on the card at the top, where there is room to say what it does.
      const words = make('button', 'attr-words')
      words.type = 'button'
      words.setAttribute('aria-pressed', String(id === shown))
      words.onclick = () => desk.look(id)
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
          if (ok) desk.did({ id, from: row.now, gain })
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
      list.append(line)
    }
    group.append(list)
    page.append(group)
  }
  return page
}
