import { millSite, millReplaces, MILL_CHOICES, groundKey } from './campFinds.ts'
import type { Progression } from './progression.ts'
import { CAMP_RADIUS } from './combat.ts'
import { deposits, isResource, type FieldNode, type FieldWork } from './field.ts'
import type { Resource } from './progression.ts'
import { lootIcon } from './rewards.ts'

type Spot = FieldNode & { kind: Resource }
type Location = { x: number; y: number }
const order: Resource[] = ['wood', 'stone', 'ore', 'scrap', 'essence', 'goldOre']
const distance = (a: Location, b: Location) => Math.hypot(a.x - b.x, a.y - b.y)

export function survey(field: FieldWork, origin: Location) {
  const sites = field.nodes.filter(isResource)
  return order.map((kind) => {
    const all = sites.filter((node) => node.kind === kind)
    const ready = all.filter((node) => !node.cooldown).sort((a, b) => distance(a, origin) - distance(b, origin))
    return { kind, all, ready }
  })
}

export function supplyMap(field: FieldWork, origin: Location, track: (node: Spot) => void, profile?: Progression) {
  const rows = survey(field, origin)
  const w = profile?.state.workshop
  const site = w && millSite(w.sorties, w.millReady)
  const delivery = site
    ? rows.find((r) => r.kind === w?.millReady)?.ready.find((n) => groundKey(n.kind, n.x, n.y) === site)
    : undefined
  const map = document.createElement('div')
  map.className = 'woodland'
  map.innerHTML = `<div class="woodland-compass" aria-hidden="true">
    <svg viewBox="-28 -28 56 56">
      <circle r="25" fill="#091918" stroke="#996f3e" stroke-width=".27"/>
      <circle r="24" fill="none" stroke="#cdb576" stroke-width=".8" stroke-dasharray=".22 1.037"/>
      <g fill="none" stroke="#9bb6a5" stroke-width=".12" opacity=".34">
        <path d="M-23 0H23M0 -23V23M-16 -16L16 16M16 -16L-16 16"/>
        <circle r="18"/><circle r="7"/>
      </g>
      <circle r="${CAMP_RADIUS}" fill="#43846a" fill-opacity=".21" stroke="#87cdb2" stroke-width=".24"/>
      <circle cx="${origin.x}" cy="${origin.y}" r="1" fill="#ffdc8c" stroke="#36230c" stroke-width=".38"/>
      <path d="M-1.1 -23L0 -25L1.1 -23Z" fill="#ffb356"/>
      <g class="woodland-pins"></g>
    </svg>
    <b>N</b></div>
    <div class="woodland-controls"><div class="woodland-grid"></div>
    <button class="woodland-track" type="button" aria-live="polite"></button></div>`
  const pins = map.querySelector('.woodland-pins')!
  const grid = map.querySelector('.woodland-grid')!
  const route = map.querySelector<HTMLButtonElement>('.woodland-track')!
  let previous: Spot | undefined
  const buttons = rows.map((row) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.campAction = 'locate-' + row.kind
    button.disabled = !row.ready.length
    button.innerHTML =
      lootIcon(row.kind) +
      '<span>' +
      deposits[row.kind].name +
      '</span><b>' +
      row.ready.length +
      '/' +
      row.all.length +
      '</b>'
    if (row.ready.length > 1) button.title = 'Select again to cycle sites'
    button.onclick = () => select(row)
    grid.append(button)
    return button
  })
  function select(row: (typeof rows)[number]) {
    const index = previous ? row.ready.indexOf(previous) : -1
    const target =
      index >= 0 ? row.ready[(index + 1) % row.ready.length] : delivery?.kind === row.kind ? delivery : row.ready[0]
    previous = target
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(rows[i] === row)))
    let svg = ''
    for (const { all } of rows)
      for (const node of all) {
        const color = '#' + deposits[node.kind].color.toString(16).padStart(6, '0')
        const hot = node.kind === row.kind
        svg += `<circle cx="${node.x}" cy="${node.y}" r="${hot ? 1 : 0.65}" fill="${node.cooldown ? 'none' : color}" stroke="${color}" stroke-width=".2" opacity="${node.cooldown ? 0.25 : hot ? 1 : 0.55}"/>`
      }
    if (delivery)
      svg += `<path transform="translate(${delivery.x} ${delivery.y})" d="M0 -2.35L2.35 0 0 2.35 -2.35 0Z" fill="#ffda7740" stroke="#ffd275" stroke-width=".38"/>`
    route.disabled = !target
    if (target) {
      svg += `<path class="woodland-path" d="M${origin.x} ${origin.y}L${target.x} ${target.y}"/>
      <circle r="1.85" cx="${target.x}" cy="${target.y}" fill="none" stroke="#ffe2a1" stroke-width=".34"/>`
      route.textContent =
        (target === delivery ? 'Waterwheel · ' : 'Track ') +
        deposits[row.kind].name +
        ' · ' +
        Math.round(distance(target, origin)) +
        ' m'
      route.style.setProperty('--bearing', Math.atan2(target.x - origin.x, origin.y - target.y) + 'rad')
      route.onclick = () => track(target)
    } else route.textContent = 'All sites cleared'
    pins.innerHTML = svg
  }
  select(rows.find((row) => row.kind === delivery?.kind) ?? rows.find((row) => row.ready.length) ?? rows[0])
  if (profile && w?.sorties) map.append(wheelPanel(profile, !!delivery))
  return map
}

function wheelPanel(profile: Progression, ready: boolean) {
  const card = document.createElement('section')
  card.className = 'mill-order'
  const spokes = Array.from(
    { length: 10 },
    (_, i) => `<path transform="rotate(${i * 36})" d="M-1 -5L-1.6 -23H1.6L1 -5Z M-4 -24h8v3h-8Z"/>`,
  ).join('')
  card.innerHTML = `<svg viewBox="-28 -28 56 60" aria-hidden="true">
 <circle r="23" fill="#071919" stroke="#976b38"/>
 <g fill="#c99555" stroke="#ffda8b" stroke-width=".6">${spokes}
 <circle r="18" stroke-width="2.5" fill="none"/><circle r="5"/><circle r="2" fill="#443422"/></g>
 <path d="M-26 16Q-19 13 -10 17T7 17T26 16V31H-26Z" fill="#0f2929"/>
 <path d="M-26 16Q-19 13 -10 17T7 17T26 16M-18 22q6 -2 12 0t17 0m-10 5 10 -1" stroke="#7ee1d3" stroke-width="1.5" fill="none"/></svg>
 <div><h4>Waterwheel</h4><div class="mill-rule">Swap one site after a field objective and 20 seconds or 8 kills. A win always counts.</div></div>
 <div class="mill-options" role="group" aria-label="Material for next harvest"></div>
 <div class="mill-slip" role="status"></div>`
  const options = card.querySelector('.mill-options')!
  const slip = card.querySelector('.mill-slip')!
  const controls = MILL_CHOICES.map((kind) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.dataset.campAction = 'wheel-' + kind
    button.innerHTML =
      lootIcon(kind) +
      `<span>${deposits[kind].name} ×${deposits[kind].amount}</span><small>${profile.state.resources[kind]} stored</small>`
    button.onclick = () => {
      try {
        if (profile.orderMill(kind)) update()
      } catch {
        slip.textContent = 'Could not save your order. Free space and try again.'
      }
    }
    options.append(button)
    return button
  })
  function update() {
    const { millOrder: kind, millReady } = profile.state.workshop
    controls.forEach((b, i) => b.setAttribute('aria-pressed', String(MILL_CHOICES[i] === kind)))
    const status = millReady ? (ready ? '◆ Harvest ' + millReady + ' now. ' : 'Collected ' + millReady + '. ') : ''
    slip.textContent =
      status +
      (kind
        ? `Next · ${deposits[kind].label} replaces ${deposits[millReplaces(kind)].label}. Tap again to cancel.`
        : 'Choose one material or keep the natural harvest.')
  }
  update()
  return card
}
