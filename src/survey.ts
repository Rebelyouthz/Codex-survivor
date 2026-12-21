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

export function supplyMap(field: FieldWork, origin: Location, track: (node: Spot) => void) {
  const rows = survey(field, origin)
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
      <path d="M-1.6 1.6L0 -1.6L1.6 1.6ZM-3 2H3" fill="none" stroke="#fdd286" stroke-width=".54"/>
      <path d="M-1.1 -23L0 -25L1.1 -23Z" fill="#ffb356"/>
      <g class="woodland-pins"></g>
    </svg>
    <b>N</b></div>
    <div class="woodland-controls"><div class="woodland-grid"></div>
    <button class="woodland-track" type="button" aria-live="polite"></button></div>`
  const pins = map.querySelector('.woodland-pins')!
  const grid = map.querySelector('.woodland-grid')!
  const route = map.querySelector<HTMLButtonElement>('.woodland-track')!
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
    button.onclick = () => select(row)
    grid.append(button)
    return button
  })
  function select(row: (typeof rows)[number]) {
    const target = row.ready[0]
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(rows[i] === row)))
    let svg = ''
    for (const { all } of rows)
      for (const node of all) {
        const color = '#' + deposits[node.kind].color.toString(16).padStart(6, '0')
        const hot = node.kind === row.kind
        svg += `<circle cx="${node.x}" cy="${node.y}" r="${hot ? 1 : 0.65}" fill="${node.cooldown ? 'none' : color}" stroke="${color}" stroke-width=".2" opacity="${node.cooldown ? 0.25 : hot ? 1 : 0.55}"/>`
      }
    route.disabled = !target
    if (target) {
      svg += `<path class="woodland-path" d="M${origin.x} ${origin.y}L${target.x} ${target.y}"/>
      <circle r="1.85" cx="${target.x}" cy="${target.y}" fill="none" stroke="#ffe2a1" stroke-width=".34"/>`
      route.textContent = 'Track ' + deposits[row.kind].name + ' · ' + Math.round(distance(target, origin)) + ' m'
      route.style.setProperty('--bearing', Math.atan2(target.x - origin.x, origin.y - target.y) + 'rad')
      route.onclick = () => track(target)
    } else route.textContent = 'All sites cleared'
    pins.innerHTML = svg
  }
  select(rows.find((row) => row.ready.length) ?? rows[0])
  return map
}
