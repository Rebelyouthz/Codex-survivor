import { techniqueMedal } from './disciplineArt.ts'
import { catalogueView } from './cardAccess.ts'
import { paintPortrait } from './cardPortrait.ts'
import {
  availablePoints, echoes, isManual, requires, schoolIds, schoolMarks, schoolPoints, schoolStamp, schools,
  techniques, thresholds, type Mark, type Technique,
} from './discipline.ts'
import { fusionNames } from './pathAtlas.ts'
import { lootIcon } from './rewards.ts'
import type { WeaponId } from './combat.ts'
import type { Progression } from './progression.ts'

export type WorkBook = { weapon?: WeaponId; mark?: Mark }
type Action = (key: string, label: string, work: () => boolean, disabled: boolean) => HTMLButtonElement
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, css: string, text = '') => {
  const out = document.createElement(tag)
  out.className = css
  out.textContent = text
  return out
}
function art(key: Technique | 'fuse' | 'evolve' | 'school-point') {
  const mark = make('span', 'ms-medal')
  mark.innerHTML = key === 'school-point' ? lootIcon(key) : techniqueMedal(key)
  mark.setAttribute('aria-hidden', 'true')
  return mark
}
function portrait(id: string) {
  const tile = make('span', 'lens-art')
  paintPortrait(tile, id)
  tile.setAttribute('aria-hidden', 'true')
  return tile
}

export function masteryView(game: Progression, panel: WorkBook, act: Action, render: () => void) {
  const state = game.state
  const book = state.disciplines
  const library = new Map(catalogueView(state).map(row => [row.c.id, row]))
  const owned = schoolIds.filter(id =>
    id === 'katana' || book.weapons[id] || ['Unlocked', 'Conditional'].includes(library.get(id)?.status ?? ''))
  const free = (id: WeaponId) => availablePoints(book.weapons[id])
  const arm = panel.weapon && owned.includes(panel.weapon) ? panel.weapon :
    owned.find(free) ?? book.focus ?? owned.find(id => book.weapons[id]) ?? owned[0]
  panel.weapon = arm
  const page = make('div', 'hideout-section mastery-forge')
  const school = schools[arm]
  const row = book.weapons[arm], learned = row?.learned ?? []
  const practice = row?.practice ?? 0, points = schoolPoints(practice)
  const unspent = free(arm), target = thresholds[points]
  const other = school.partner
  const partner = fusionNames[other], explained = library.get(other)
  const main = echoes[school.effect], last = echoes[school.union]
  const focus = book.focus === arm
  const expected = schoolStamp(book, arm)
  const sight = (mark: Mark) => learned.includes(mark)
  const can = (mark: Mark) => requires(mark, learned)
  const first = schoolMarks.find(m => !sight(m) && can(m))
  const selected = panel.mark ?? first ?? learned[learned.length - 1]
  function node(id: Mark) {
    switch (id) {
      case 'link': return {
        label: 'Synergy', hint: partner, need: 'Either first technique',
        detail: 'Carry ' + fusionNames[arm] + ' and ' + partner + ' together. Both deal +6% damage.',
      }
      case 'evolve': return {
        label: 'Evolution', hint: main.title + ' · R3', need: 'Either second technique',
        detail: 'From weapon rank 3, a hit triggers ' + main.detail + ' · ' + main.force + ' base damage · ' + main.delay + ' s cooldown.',
      }
      case 'fuse': return {
        label: school.name, hint: 'Fusion · R8 + R8', need: 'Both first techniques, Evolution and Synergy',
        detail: 'At R8 + R8, ' + main.title + ' triggers a second hit after 0.2 s · ' + last.detail + ' · ' + last.force + ' base damage.',
      }
      default: {
        const [label, detail] = techniques[school[id]]
        const need = id === 'craft' ? techniques[school.grip][0] : id === 'strike' ? techniques[school.sight][0] : ''
        return { label, detail, hint: '', need }
      }
    }
  }

  const banner = make('header', 'ms-banner')
  const pick = make('label', 'ms-picker')
  const select = make('select', '')
  select.setAttribute('aria-label', 'Select a manual weapon')
  for (const id of owned) {
    const opt = new Option(fusionNames[id] + (free(id) ? ' · ' + free(id) + ' free' : '') + (book.focus === id ? ' ★' : ''), id)
    opt.selected = arm === id
    select.add(opt)
  }
  select.onchange = () => {
    if (!isManual(select.value)) return
    panel.weapon = select.value
    panel.mark = undefined
    render()
  }
  const names = make('span', 'ms-names')
  names.append(make('small', '', 'Weapon ' + (owned.indexOf(arm) + 1) + ' / ' + owned.length),
    make('strong', '', fusionNames[arm] + '  ▾'))
  pick.append(portrait(arm), names, select)
  const counter = make('div', 'ms-score')
  counter.append(art('school-point'), make('strong', '', String(unspent)), make('small', '', 'Free'))
  const bar = make('div', 'ms-meter')
  for (let i = 0; i < thresholds.length; i++) {
    const step = make('span', i < points ? 'earned' : '')
    if (i === points) {
      const start = thresholds[i - 1] ?? 0
      step.style.setProperty('--earned', 100 * (practice - start) / (target - start) + '%')
    }
    bar.append(step)
  }
  const meter = make('div', 'ms-progress')
  meter.append(make('span', '', points + '/6 points'), bar,
    make('span', '', target ? practice + '/' + target + ' hits' : 'Mastered'))
  banner.append(pick, counter, meter)
  page.append(banner)

  const grid = make('div', 'ms-graph')
  grid.setAttribute('role', 'group')
  grid.setAttribute('aria-label', 'Techniques for ' + fusionNames[arm])
  for (const id of schoolMarks) {
    const { label, hint } = node(id)
    const b = make('button', 'ms-node')
    b.type = 'button'
    b.dataset.mark = id
    const status = sight(id) ? 'Learned' : !can(id) ? 'Locked' : unspent ? 'Available' : 'Needs a point'
    b.dataset.state = status
    b.ariaLabel = label + ' · ' + status
    b.setAttribute('aria-pressed', String(id === selected))
    const text = make('span', 'ms-lines')
    text.append(make('small', '', sight(id) ? ('✓ ' + (hint || 'Learned')) : id === 'fuse' || id === 'link' || id === 'evolve' ? hint :
      can(id) ? '1 point' : 'Second technique'),
      make('b', '', label))
    b.append(id === 'link' ? portrait(other) : art(id === 'fuse' || id === 'evolve' ? id : school[id]), text)
    b.onclick = () => {
      panel.mark = id
      render()
    }
    grid.append(b)
  }
  const descr = make('article', 'ms-descr')
  descr.setAttribute('aria-live', 'polite')
  const { label, detail, need } = node(selected)
  const known = sight(selected)
  const remaining = learned.filter(m => m !== selected)
  const child = remaining.find(m => !requires(m, remaining))
  const help = known ? child ? 'Return ' + node(child).label + ' first.' : 'Return this point at no cost.' :
    !can(selected) ? 'Requires ' + need + '.' :
    !unspent ? (target ? (target - practice) + ' more hits earn a point.' : 'Return one point to change paths.') : 'Permanent · Free to change'
  descr.append(make('h4', '', label), make('p', '', detail), make('p', 'ms-require', help))
  const btn = act('learn-' + arm + '-' + selected, known ? 'Return point' : 'Learn · 1 point', () => {
    const ok = game.trainWeapon({ weapon: arm, change: selected, expected })
    if (ok) panel.mark = selected
    return ok
  }, known ? !!child : !can(selected) || !unspent)
  descr.append(btn)
  if (selected === 'link' || selected === 'fuse') {
    const link = make('p', 'ms-condition')
    if (explained?.status === 'Locked' || explained?.status === 'Ready')
      link.textContent = partner + ' · ' + (explained.needs || explained.route)
    else link.textContent = selected === 'fuse' ? 'Frees one auto slot per build unless the partner already shares a slot.' :
      'From level 3, favour an eligible card. Replaces any tracked fusion.'
    if (arm === 'katana') link.textContent += ' Red Knot ranks require Moon Edge and a second weapon.'
    if (sight('link')) descr.append(act('watch-' + arm, focus ? 'Tracking · Stop' : 'Track ' + partner,
      () => game.trainWeapon({ weapon: arm, change: 'focus', expected }), false))
    descr.append(link)
  }
  page.append(grid, descr)
  const info = make('details', 'ms-guide')
  info.append(make('summary', '', 'How to master a weapon'),
    make('p', '', 'Land hits on expeditions, even on a loss. Each weapon earns up to one mark every half second and 80 per trip. Pellets in one shot count once. Your training stays when you change gear.'),
    make('p', '', 'Six points, seven techniques. Learn both first techniques, then one second technique to reach Fusion. Or train both branches and leave Fusion for another build.'),
    make('p', '', 'Card ranks start again each run. Tracking helps you find the pair once both cards are unlocked.'))
  page.append(info)
  return page
}
