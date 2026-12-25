import { gate, seals } from './paths.ts'
import type { CombatSim } from './combat.ts'
import { BUILDINGS, type Building, type Progression } from './progression.ts'
import { isResource, type FieldWork } from './field.ts'
import { missions } from './session.ts'

type Point = { x: number; y: number }
const ink = {
  objective: '#ffd068',
  passage: '#f5ae50',
  echo: '#c899ff',
  rescue: '#65e2ff',
  chest: '#f0dcb0',
  altar: '#94ddc8',
  home: '#a1d9bf',
  boss: '#ff805b',
}
type Pin = Point & { type: keyof typeof ink; label: string }
export const eliasFire = { x: 0, y: 1.6 }
export function fieldPins(sim: CombatSim, field: FieldWork, echo?: Point, rescue?: Point): Pin[] {
  const pins: Pin[] = []
  function add(p: Point, type: Pin['type'], label: string) {
    pins.push({ x: p.x, y: p.y, type, label })
  }
  if (sim.needleActive) add(sim.vaultSite, 'echo', 'Nadir’s Needle · Hidden inscription')
  if (sim.passage) {
    add(gate, 'passage', sim.passage.clear ? 'Open passage' : 'Sealed arch')
    if (sim.witness) add(sim.witness, 'objective', 'True guest')
    if (sim.passage.archive && !sim.passage.house)
      seals.forEach((s, i) =>
        add(
          s,
          'altar',
          sim.passage!.ice
            ? sim.passage!.target === i
              ? 'Refuge'
              : 'Cold signal'
            : sim.passage!.glass
              ? ['West mirror', 'Source', 'East mirror'][i]
              : sim.passage!.wax[i]
                ? 'Wax seal'
                : 'Broken seal',
        ),
      )
  }
  for (const c of sim.chests) if (c.phase === sim.phase && c.openedAt < 0) add(c, 'chest', 'Chest')
  for (const c of sim.caches) if (c.phase === sim.phase && c.openedAt < 0) add(c, 'chest', 'Cache')
  for (const a of sim.altars) if (a.phase === sim.phase && a.state === 'waiting') add(a, 'altar', 'Trial')
  if (sim.perimeter) {
    for (const n of field.nodes) if (!isResource(n)) add(n, 'home', BUILDINGS[n.kind as Building].label)
  }
  if (sim.guardian?.foe) add(sim.guardian.foe, 'boss', 'Ringbreaker')
  const boss = sim.enemies.find((e) => e.active && e.kind === 'boss')
  if (boss) add(boss, 'boss', 'Warden')
  else if (sim.activeObjective) {
    const o = sim.activeObjective
    add(o, o.kind === 'passage' ? 'passage' : 'objective', o.label)
  }
  if (echo) add(echo, 'echo', 'Echo Shard')
  if (rescue) add(rescue, 'rescue', sim.perimeter ? 'Elias · Hearth' : 'Sealed capsule')
  return pins
}
export function eliasObjective(p: Progression, sim: CombatSim, pod?: Point) {
  const seen = p.state.memories
  if (!seen.includes('elias-free')) return sim.route && sim.stage === 2 && sim.phase === 1 ? pod : undefined
  if (sim.perimeter && (!seen.includes('elias-home') || (seen.includes('a2-shard') && !seen.includes('elias-repair'))))
    return eliasFire
}
export function sectorName(sim: CombatSim) {
  if (sim.passage) return sim.passage.name
  return sim.perimeter ? 'Hideout & woods' : sim.endless ? 'Endless' : missions[sim.stage - 1].places[sim.phase - 1]
}
/** North is -y, matching the compass. Use the same metre scale for both axes. */
export function drawSurvey(canvas: HTMLCanvasElement, sim: CombatSim, pins: Pin[], target?: Point) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width,
    small = w < 300,
    radius = sim.arenaRadius
  const scale = (w * 0.44) / radius,
    u = small ? 1 : 2.1
  const x = (p: Point) => w / 2 + p.x * scale,
    y = (p: Point) => w / 2 + p.y * scale
  const disc = (a: number, b: number, r: number, color: string, outline = '') => {
    ctx.beginPath()
    ctx.arc(a, b, r, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()
    if (outline) {
      ctx.strokeStyle = outline
      ctx.lineWidth = u
      ctx.stroke()
    }
  }
  ctx.clearRect(0, 0, w, w)
  disc(w / 2, w / 2, w * 0.49, '#071617ed', '#caa576')
  disc(w / 2, w / 2, w * 0.44, '#12292b', '#547575')
  ctx.save()
  ctx.clip()
  ctx.beginPath()
  for (let n = 0; n < radius; n += 10) {
    for (const dir of [-1, 1]) {
      const d = w / 2 + dir * n * scale
      ctx.moveTo(d, 0)
      ctx.lineTo(d, w)
      ctx.moveTo(0, d)
      ctx.lineTo(w, d)
    }
  }
  ctx.lineWidth = u * 0.75
  ctx.strokeStyle = '#6e9a973c'
  ctx.stroke()
  if (!small) {
    for (const trap of sim.traps)
      if (trap.phase === sim.phase) disc(x(trap), y(trap), scale * 1.1, '#d973431f', '#dc744780')
  }
  const p = sim.player
  if (target) {
    ctx.beginPath()
    ctx.moveTo(x(p), y(p))
    ctx.lineTo(x(target), y(target))
    ctx.setLineDash([3 * u, 3 * u])
    ctx.strokeStyle = '#ffdfa9'
    ctx.lineWidth = 1.3 * u
    ctx.stroke()
    ctx.setLineDash([])
  }
  for (const e of sim.enemies)
    if (e.active && e.kind !== 'boss') {
      disc(x(e), y(e), small ? 1.9 : 4, '#fa796b')
    }
  ctx.restore()
  const labels = { objective: '!', passage: '↓', echo: '◆', rescue: '+', boss: '!', home: '⌂', chest: '▪', altar: '△' }
  for (const pin of pins) {
    const a = x(pin),
      b = y(pin),
      r = (pin.type === 'chest' || pin.type === 'home' || pin.type === 'altar' ? 5 : 9) * u
    disc(a, b, r, ink[pin.type], '#09191c')
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold ' + r * 1.6 + 'px sans-serif'
    ctx.fillStyle = '#061d23'
    ctx.fillText(labels[pin.type], a, b + 0.5 * u)
  }
  if (target) disc(x(target), y(target), 12 * u, 'transparent', '#fff4ba')
  disc(x(p), y(p), 6 * u, '#72ffdc', '#0b1c22')
  disc(x(p), y(p), 2.6 * u, '#fff')
  ctx.font = 'bold ' + (small ? 14 : 27) + 'px monospace'
  ctx.fillStyle = '#fae1ac'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('N', w / 2, w * 0.043)
}

export function mapView(sim: CombatSim, pins: Pin[], goal?: Point) {
  const node = document.createElement('section')
  node.className = 'sector-map'
  const route = sim.route
    ? missions[sim.stage - 1].places
        .map((s, i) => '<span class="' + (sim.phase === i + 1 ? 'here' : '') + '">' + (i + 1) + ' · ' + s + '</span>')
        .join('')
    : ''
  const d = (p: Point) => Math.ceil(Math.hypot(p.x - sim.player.x, p.y - sim.player.y))
  const rows = pins.filter((a) => a.type !== 'home' || sim.inCamp).sort((a, b) => d(a) - d(b))
  const key = (a: Pin) => a.label
  const listed = new Set<string>()
  node.innerHTML =
    '<div><canvas width="660" height="660" aria-label="Sector map, north up"></canvas><div class="map-key">● Liv　<b>● Hostile</b>　Grid 10 m</div></div><div class="bearings"><small>' +
    sectorName(sim) +
    '</small>' +
    (route ? '<div class="sector-route">' + route + '</div>' : '') +
    (goal ? '<p>Tracking · ' + d(goal) + ' m</p>' : '') +
    rows
      .filter((a) => !listed.has(key(a)) && listed.add(key(a)))
      .map(
        (a) =>
          '<div class="pin-row"><i style="background:' +
          ink[a.type] +
          '"></i>' +
          a.label +
          '<b>' +
          d(a) +
          ' m</b></div>',
      )
      .join('') +
    '</div>'
  drawSurvey(node.querySelector('canvas')!, sim, pins, goal)
  return node
}
