import { techniqueMedal } from './disciplineArt.ts'
import { catalogueView } from './cardAccess.ts'
import { paintPortrait } from './cardPortrait.ts'
import {
  availablePoints, echoes, isManual, requires, schoolIds, schoolMarks, schoolPoints, schoolStamp, schools,
  techniques, thresholds, type Mark, type Technique,
} from './discipline.ts'
import { knowsManual, previewOpening } from './manualLoadout.ts'
import { fusionNames } from './pathAtlas.ts'
import { lootIcon } from './rewards.ts'
import { standing } from './heroKit.ts'
import { swordBeats, swordChainLength, swordPeriod } from './swordChain.ts'
import { SKILLS } from './talents.ts'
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

// Follow the same dependencies as trainWeapon. When an entire branch is
// occupied, name a point the player can actually return right now.
export function returnFirst(mark: Mark, learned: readonly Mark[]): Mark | undefined {
  const remaining = learned.filter(m => m !== mark)
  const blocked = remaining.find(m => !requires(m, remaining))
  return blocked && (returnFirst(blocked, learned) ?? blocked)
}

export function masteryNeed(arm: WeaponId, mark: Mark, learned: readonly Mark[]) {
  if (requires(mark, learned)) return ''
  const school = schools[arm]
  const grip = techniques[school.grip][0], sight = techniques[school.sight][0]
  switch (mark) {
    case 'craft': return grip
    case 'strike': return sight
    case 'link': return grip + ' or ' + sight
    case 'evolve': return techniques[school.craft][0] + ' or ' + techniques[school.strike][0]
    case 'fuse': return [
      !learned.includes('grip') && grip, !learned.includes('sight') && sight,
      !learned.includes('evolve') && 'Evolution', !learned.includes('link') && 'Synergy',
    ].filter(Boolean).join(' + ')
    default: return ''
  }
}

// Sword forms use permanent skill points, separate from this weapon's marks.
export function swordProgress(skills: readonly string[]) {
  const count = swordChainLength(skills)
  const next = (['fourth', 'fifth', 'crosscut', 'spin'] as const)[count - 3]
  const move = count === 3 ? 'air catch' : count === 4 ? 'long thrust' : swordBeats.at(count)?.name
  return { count, next: next && SKILLS[next], move }
}

function strikeGuide(game: Progression) {
  const guide = make('details', 'ms-chain')
  const { count, next, move } = swordProgress(game.state.hero.skills)
  const opener = make('summary', '')
  const title = make('strong', '', count + '-hit combo')
  const marks = make('span', 'ms-beats')
  marks.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < swordBeats.length; i++) marks.append(make('i', i < count ? 'learned' : ''))
  opener.append(title, marks, make('span', 'ms-next', next ?
    'Next · ' + next.label + ' → ' + move : 'All seven cuts learned'))
  guide.append(opener)
  // Reading the equipped stats builds a simulation. Only do that on demand.
  guide.ontoggle = () => {
    if (!guide.open || guide.childElementCount > 1) return
    const rate = standing(game).attacksPerSecond('katana')
    const table = make('table', '')
    const columns = table.createTHead().insertRow()
    for (const label of ['Cut', 'Power', 'To next cut']) columns.append(make('th', '', label))
    const body = table.createTBody()
    for (let i = 0; i < count; i++) {
      const beat = swordBeats[i]
      const row = body.insertRow()
      row.append(make('th', '', (i + 1) + ' · ' + beat.name))
      row.insertCell().textContent = '×' + beat.weight.toFixed(2)
      row.insertCell().textContent = (swordPeriod(i + 1, count, 60 / rate) / 60).toFixed(2) + ' s'
    }
    const note = make('p', '', 'Hold Attack to link the cuts. Power is relative to the base hit. Aim and armour affect damage.')
    guide.append(table, note)
    if (next) guide.append(make('b', '', 'Cabin → Skills → ' + next.label + ' · ' + next.cost + ' SP'))
  }
  return guide
}

export function masteryView(game: Progression, panel: WorkBook, act: Action, render: () => void) {
  const state = game.state
  const book = state.disciplines
  const library = new Map(catalogueView(state).map(row => [row.c.id, row]))
  const owned = schoolIds.filter(id =>
    id === 'katana' || book.weapons[id] || ['Unlocked', 'Conditional'].includes(library.get(id)?.status ?? ''))
  const free = (id: WeaponId) => availablePoints(book.weapons[id])
  const arm = panel.weapon && owned.includes(panel.weapon) ? panel.weapon :
    owned.find(free) ?? book.opener ?? book.focus ?? owned.find(id => book.weapons[id]) ?? owned[0]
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
  const selected = panel.mark ?? (sight('fuse') ? 'fuse' : first) ?? learned[learned.length - 1]
  function node(id: Mark) {
    switch (id) {
      case 'link': return {
        label: 'Synergy', hint: can(id) ? partner : 'Either first skill',
        detail: 'Carry ' + fusionNames[arm] + ' and ' + partner + ' together. Both deal +6% damage.',
      }
      case 'evolve': return {
        label: 'Evolution', hint: can(id) ? main.title + ' · R3' : 'Either second skill',
        detail: 'From weapon rank 3, a hit triggers ' + main.detail + ' · ' + main.force + ' base damage · ' + main.delay + ' s cooldown.',
      }
      case 'fuse': return {
        label: school.name, hint: can(id) ? 'Fusion · R8 + R8' : 'Both first + Evolution + Synergy',
        detail: 'R8 weapon + R8 ' + partner + ' · ' + main.title + ' → ' + last.title + ' in 0.2\u00a0s · ' + last.detail + ' · ' + last.force + ' base damage.',
      }
      default: {
        const [label, detail] = techniques[school[id]]
        const tier = id === 'grip' || id === 'sight' ? 'First' : 'Second'
        const hint = can(id) ? tier + (sight(id) ? '' : ' · 1 point') : 'Needs ' + masteryNeed(arm, id, learned)
        return { label, detail, hint }
      }
    }
  }

  const banner = make('header', 'ms-banner')
  const pick = make('label', 'ms-picker')
  const select = make('select', '')
  select.setAttribute('aria-label', 'Select a manual weapon')
  for (const id of owned) {
    const opt = new Option(fusionNames[id] + (book.opener === id ? ' · Lv 2' : '') + (free(id) ? ' · ' + free(id) + ' unspent' : '') + (book.focus === id ? ' ★' : ''), id)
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
  counter.append(art('school-point'), make('strong', '', String(unspent)), make('small', '', 'Unspent'))
  const bar = make('div', 'ms-meter')
  for (let i = 0; i < thresholds.length; i++) {
    const step = make('span', i < learned.length ? 'spent' : i < points ? 'earned' : '')
    if (i === points) {
      const start = thresholds[i - 1] ?? 0
      step.style.setProperty('--earned', 100 * (practice - start) / (target - start) + '%')
    }
    bar.append(step)
  }
  const meter = make('div', 'ms-progress')
  meter.append(make('span', '', points + '/' + thresholds.length + ' earned · ' + learned.length + ' spent'), bar,
    make('span', '', target ? practice + '/' + target + ' marks' : 'Practice complete'))
  banner.append(pick, counter, meter)
  if (arm === 'katana' && game.buildInfo('home').completed && game.buildInfo('forge').completed)
    banner.append(strikeGuide(game))
  page.append(banner)

  const grid = make('div', 'ms-graph')
  grid.setAttribute('role', 'group')
  grid.setAttribute('aria-label', 'Techniques for ' + fusionNames[arm])
  for (const id of schoolMarks) {
    const { label, hint } = node(id)
    const b = make('button', 'ms-node')
    b.type = 'button'
    b.dataset.mark = id
    b.dataset.campAction = 'mastery-' + arm + '-' + id
    const status = sight(id) ? 'Learned' : !can(id) ? 'Locked' : unspent ? 'Available' : 'Needs a point'
    b.dataset.state = status
    b.ariaLabel = label + ' · ' + status + ' · ' + hint
    b.setAttribute('aria-pressed', String(id === selected))
    const text = make('span', 'ms-lines')
    text.append(make('small', '', (sight(id) ? '✓ ' : '') + hint),
      make('b', '', id === 'fuse' && !can(id) ? 'Fusion · ' + label : label))
    b.append(id === 'link' ? portrait(other) : art(id === 'fuse' || id === 'evolve' ? id : school[id]), text)
    b.onclick = () => {
      panel.mark = id
      render()
    }
    grid.append(b)
  }
  const descr = make('article', 'ms-descr')
  descr.setAttribute('aria-live', 'polite')
  const { label, detail } = node(selected)
  const known = sight(selected)
  const child = known && returnFirst(selected, learned)
  const swap = !target && !unspent && !known && can(selected) && learned.find(m =>
    !returnFirst(m, learned) && requires(selected, learned.filter(other => other !== m)))
  const help = known ? child ? 'Return ' + node(child).label + ' first.' : 'Return this point at no cost.' :
    !can(selected) ? 'Requires ' + masteryNeed(arm, selected, learned) + '.' :
    swap ? 'Return ' + node(swap).label + ' to switch.' :
    !unspent && target ? (target - practice) + ' more ' + (target - practice === 1 ? 'mark' : 'marks') + ' with ' + fusionNames[arm] + ' for a point.' :
    'Permanent · Free to change'
  const headingRow = make('div', 'ms-heading')
  headingRow.append(make('h4', '', label))
  if (arm === 'katana' || knowsManual(state, arm)) {
    const trial = make('button', 'ms-prove', 'Try weapon')
    trial.type = 'button'
    trial.dataset.drill = arm
    if (known) trial.dataset.lesson = selected
    trial.setAttribute('aria-label', 'Try ' + fusionNames[arm] + ' on the training posts')
    trial.dataset.pair = String(!!explained && explained.status !== 'Locked' && explained.status !== 'Ready')
    headingRow.append(trial)
  }
  const firstFusion = selected === 'fuse' && known && !child && row?.seal !== 2
  const cue = make('p', 'ms-require', firstFusion ? 'Hit with it. Land ' + last.title + ' for gold.' : help)
  if (firstFusion) cue.title = 'Hit with ' + fusionNames[arm] + ', then damage an enemy with ' + last.title + ' to earn the gold relief.'
  descr.append(headingRow, make('p', '', detail), cue)
  const btn = act('learn-' + arm + '-' + selected, known ? 'Return point' : 'Learn · 1 point', () => {
    const ok = game.trainWeapon({ weapon: arm, change: selected, expected })
    if (ok) panel.mark = selected
    return ok
  }, known ? !!child : !can(selected) || !unspent)
  if (firstFusion) btn.title = help
  descr.append(btn)
  if (selected === 'link' || selected === 'fuse') {
    const link = make('p', 'ms-condition')
    if (explained?.status === 'Locked' || explained?.status === 'Ready')
      link.textContent = partner + ' · ' + (explained.needs || explained.route)
    else link.textContent = selected === 'fuse' ? 'Frees one auto slot per build unless the partner already shares a slot.' :
      'From level 3, favour an eligible card. Replaces any tracked fusion.'
    if (arm === 'katana') link.textContent += ' Red Knot ranks require Moon Edge and a second weapon.'
    if (sight('link')) descr.append(act('watch-' + arm, focus ? 'Stop tracking' : 'Track ' + partner,
      () => game.trainWeapon({ weapon: arm, change: 'focus', expected }), false))
    descr.append(link)
  }
  const current = book.opener
  const prepared = current === arm
  const { reason, conflict } = previewOpening(state, arm)
  const opening = make('div', 'ms-opening')
  opening.classList.toggle('prepared', prepared)
  const note = make('div', '')
  note.setAttribute('aria-live', 'polite')
  const heading = prepared ? 'Opening draw · Level 2' : current ? 'Replace ' + fusionNames[current] + '?' : 'Opening draw · Level 2'
  note.append(make('strong', '', heading), make('p', reason || conflict ? 'warning' : '', reason ||
    (conflict ? 'Last slot. Taking this blocks ' + fusionNames[conflict] + '.' :
    prepared ? fusionNames[arm] + ' on your first campaign hand.' :
    'Offer ' + fusionNames[arm] + ' at level 2. You still choose.')))
  const choose = act('opener-' + arm, prepared ? 'Clear opener' : 'Set opener',
    () => game.chooseOpener(prepared ? null : arm, current), !!reason && !prepared)
  choose.setAttribute('aria-pressed', String(prepared))
  opening.append(note, choose)
  page.append(grid, descr, opening)
  const info = make('details', 'ms-guide')
  info.append(make('summary', '', 'How to master a weapon'),
    make('p', '', 'Land hits on expeditions, even on a loss. Each weapon earns up to one mark every half second and 80 per trip. Pellets in one shot count once. Spend each point on the weapon that earned it.'),
    make('p', '', 'Six points, seven techniques. Either first technique opens Synergy. Either second opens Evolution. For Fusion, learn both first techniques, one second, Synergy and Evolution. You can return points for free.'),
    make('p', '', 'Set one opener for campaign runs. Gear, holsters and banishes still matter. A chest that fills the last slot before level 2 favours your eligible opener. It does not cost a point.'),
    make('p', '', 'Card ranks start again each run. Tracking helps you find the pair once both cards are unlocked.'))
  page.append(info)
  return page
}
