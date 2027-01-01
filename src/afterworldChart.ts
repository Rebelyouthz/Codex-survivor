import { sectorRoad } from './afterRoutes.ts'
import type { CombatSim } from './combat.ts'
import type { SurveyCover } from './world.ts'

// The silhouettes follow the working part of each site, in sector order.
// They share a 24 x 24 view box. Cache the contours across chart and HUD.
const signs = [
  ['Storm pennant', 'M4 21H20M8 21V3L20 6L8 10M5 18L8 14L11 18'],
  ['Peat windlass', 'M3 21L6 4H18L21 21M2 9H22M9 7V11H15V7ZM12 11V16M9 16H15V21H9Z'],
  ['Stone calendar', 'M12 2V22M2 12H22M4 4L20 20M4 20L20 4M12 4A8 8 0 1 1 11.99 4M12 9A3 3 0 1 1 11.99 9'],
  ['Chimney arch', 'M2 21H8V16Q12 11 16 16V21H22L18 11H20L16 3H8L4 11H6Z'],
  ['Rolling door', 'M11 3A9 9 0 1 1 10.99 3M11 9A3 3 0 1 1 10.99 9M3 21H22'],
  ['Blue flame', 'M11 2C19 9 8 10 16 13L18 8C27 26 0 25 6 11L9 14Q8 9 11 2Z'],
  ['Drift buoy', 'M2 18Q7 22 12 18T22 18M5 14L8 10H16L19 14ZM12 10V7M12 3A2 2 0 1 1 11.99 3'],
  ['Open fissure', 'M3 5L8 8L3 15L5 20M21 5L17 10L21 16L19 20M15 2L8 13H14L10 22'],
  ['Condenser', 'M12 2A10 10 0 1 1 11.99 2M12 9A3 3 0 1 1 11.99 9M12 9L10 3M9 12L3 14M12 15L14 21M15 12L21 10'],
  ['Portcullis', 'M3 21V3H7V7H10V3H14V7H17V3H21V21H16V15Q12 9 8 15V21Z'],
  ['Rose window', 'M12 12C-1 0 25 0 12 12C24 -1 24 25 12 12C25 24 -1 24 12 12C0 25 0 -1 12 12Z'],
  ['Fresnel lens', 'M4 22H20M8 21L10 11H14L16 21M8 11V6L12 3L16 6V11ZM2 6L5 7M22 6L19 7'],
  ['Gondola', 'M2 10Q5 16 21 11L18 17H7ZM17 4L9 15M2 20Q7 22 12 20T22 20'],
  ['Carnival mask', 'M2 4Q12 8 22 4V10Q22 17 12 21Q2 17 2 10ZM6 10L9 11M18 10L15 11M9 15Q12 18 15 15'],
  ['Tidal clock', 'M12 2A10 10 0 1 1 11.99 2M12 6V12L16 10M5 16Q8 13 12 16T19 16'],
  ['Water basket', 'M4 10H20L17 21H7ZM8 10Q8 1 12 5Q16 1 16 10M12 5V2M6 14H18'],
  ['Treasury façade', 'M2 9L12 3L22 9ZM6 9V18M10 9V18M14 9V18M18 9V18M4 18H20M2 21H22'],
  ['Water lift', 'M12 2A8 8 0 1 1 11.99 2M12 2V17M4 10H20M7 5L17 15M7 15L17 5M2 21Q7 18 12 21T22 21'],
  ['Ore bucket', 'M2 7L22 2M12 5V10M5 10H19V18L17 21H7L5 18ZM5 16H19M12 10V16'],
  ['Vault bolt', 'M3 21L5 6L20 2V21ZM9 21V12L15 10V21M6 9L17 6'],
  ['Polar receiver', 'M2 6Q3 21 18 21ZM10 13L18 5M15 2Q21 2 22 8M3 21L7 17'],
  ['Antler gate', 'M5 21V12L2 7M19 21V12L22 7M5 12Q12 12 12 8Q12 12 19 12M5 12L8 5M19 12L16 5M12 8V3'],
  ['Thatch hearth', 'M2 15L12 3L22 15H2M5 15V21H19V15M10 21V18H14V21'],
  ['Rescue Nine', 'M2 13H22L18 20H7ZM6 13V8H16L19 13M11 8V2M11 3H17M10 10V11M14 10V11'],
] as const

// Optional stops and the dragon campaign have dedicated route numbers (16–20).
// Separating the coloured stroke keeps each landmark legible over its road.
// The journal uses the same two contours in one gold engraving.
type Mark = readonly [name: string, line: string, tint?: string, detail?: readonly [string, string]]
const outposts = [
  ['Merchant galley', 'M2 12Q4 16 19 15L22 12Q21 20 16 20H8Q4 20 2 12ZM12 15V12M12 4V2M9 8L12 9L15 7', '#ffb859',
    ['#fff8d5', 'M5 5L18 3Q16 6 19 11L5 12Q7 9 5 5Z']],
  ['Armillary sphere', 'M5 10A7 7 0 1 1 19 10A7 7 0 1 1 5 10ZM12 17V21H18M12 21H6M7 2L17 18', '#76dbff',
    ['#ffda88', 'M3 15C0 10 18 2 21 5S6 18 3 15Z']],
  ['Pharos lantern', 'M12 2C17 6 16 10 12 10Q7 9 10 5L12 6ZM2 9L6 7M18 8L22 6', '#6effae',
    ['#fff1c1', 'M4 21H20M6 21L7 15H17L18 21M9 15V11H15V15M7 11H17M12 21V18']],
  ['Amazon spring', 'M17 10Q16 19 8 16L3 20L5 12Q5 9 9 8Q9 2 15 3M5 14Q8 10 12 10Q11 14 8 16M14 7h.1M9 21Q12 19 15 21T22 20', '#adf473',
    ['#ff986e', 'M15 3Q19 3 19 6Q23 6 21 12L17 9L19 6']],
  ['Cable mast', 'M6 21L11 3H13L18 21M2 14L10 6M22 14L14 6', '#ff9184',
    ['#fff7dd', 'M10 8H14M8 14H16M8 20L15 15M3 21H21']],
  ['Receiver dome', 'M2 3L9 8M12 2V8M22 3L15 8M6 8H18Q12 19 6 8Z', '#d2acff',
    ['#86f3ff', 'M2 15Q12 27 22 15Q12 17 2 15Z']],
  ['Dragon’s blood tree', 'M2 9Q4 3 12 3T22 9H2ZM5 9L11 14V19L8 21H16L13 19V14L19 9M12 9V14', '#b9ea84',
    ['#ff7849', 'M19 13Q24 20 19 20Q14 20 19 13Z']],
  ['Lateen skiff', 'M2 15L5 19H19L22 15H2ZM3 22Q6 20 9 22T15 22T21 22M8 3V15', '#6cece6',
    ['#ffda88', 'M5 2L20 12H5Q8 8 5 2ZM6 10L16 10']],
  ['Heart of resin', 'M12 19L6 13C3 8 9 6 12 10C15 6 21 8 18 13Z', '#ff754e',
    ['#fff0c8', 'M2 19V12Q2 3 12 2Q22 3 22 12V19M12 2V6']],
  ['Salt hoist', 'M2 21H8M5 21V4H19V21M16 21H22M2 4H22M5 11L10 4M19 11L14 4', '#f7dba4',
    ['#ff8457', 'M12 5V11L15 15L12 18L9 15L12 11']],
  ['Mineral vent', 'M2 18Q12 14 22 18Q12 24 2 18ZM4 14Q12 10 20 14', '#d2f879',
    ['#ffd064', 'M8 10C4 7 11 6 8 3M13 9C10 6 16 6 13 2M17 10C15 8 20 7 17 5']],
  ['Amber well', 'M12 2L18 9L12 17L6 9ZM9 6L15 6L12 17L9 6', '#ff993a',
    ['#ffdcac', 'M6 13L2 15L4 20Q12 23 20 20L22 15L18 13M2 15Q12 20 22 15']],
  ['Suspended planks', 'M3 19V5M21 19V5M3 13Q12 19 21 13M3 7Q12 13 21 7M7 9V15M12 10V16M17 9V15', '#ffbca4',
    ['#ff6847', 'M3 3L12 5L3 7Z']],
  ['Switchbacks', 'M4 20H20L4 13H20L4 6H14', '#83e7fa',
    ['#ff8745', 'M19 10V2M19 2L14 4L19 6']],
  ['Heaven’s Gate', 'M2 21L4 7L9 3L14 4L17 2L21 8L22 21H17V14Q12 5 7 14V21ZM4 8L8 5', '#e4e6ff',
    ['#ff9947', 'M9 19L12 15L15 19L12 21Z']],
] as const

function mark(index: number, phase: number): Mark | undefined {
  if (!Number.isInteger(phase) || phase < 1 || phase > 3 || !Number.isInteger(index)) return
  return index >= 16 ? outposts[(index - 16) * 3 + phase - 1] : signs[index * 3 + phase - 1]
}

const paths = new Map<string, Path2D>()
function contour(line: string) {
  let path = paths.get(line)
  if (!path) {
    path = new Path2D(line)
    paths.set(line, path)
  }
  return path
}

const tint = ['#e7b277', '#e4c69f', '#ff9465', '#f3c1b2', '#8dd6cd', '#edb78a', '#9cdcf0', '#ffc67d']

export function signDrawing(index: number, phase: number) {
  const sign = mark(index, phase)
  return sign ? sign[1] + (sign[3]?.[1] ?? '') : ''
}
export function chartSign(index: number, phase: number) {
  return mark(index, phase)?.[0] ?? ''
}

/** Keep main objective instructions identical across a live chart and a paused journal.
 * In particular, a vent can require moving away, and a crossing can still be locked. */
export function voyageAction(sim: CombatSim) {
  const sounding = sim.sounding
  if (!sounding) return
  const o = sim.activeObjective
  if (o) {
    const wait = sim.sealRemaining(o)
    const hint =
      wait > 0
        ? sim.passageGoal(o) - sim.kills + ' more kills or ' + Math.ceil(wait) + ' s to open'
        : sounding.instruction(o, sim.tick)
    return { point: o, title: sounding.title(o), hint, progress: o.progress / o.target }
  }
  const boss = sim.enemies.find(e => e.active && e.kind === 'boss')
  if (boss)
    return {
      point: boss,
      title: sim.wardenName,
      hint: boss.warden?.hint(boss) ?? sim.keeper!.hints[0],
      progress: 1 - boss.health / boss.maxHealth,
    }
  const kills = Math.max(0, sim.bossGoal - sim.kills)
  const wait = Math.ceil(sim.duration * 0.8 - sim.elapsed)
  return {
    title: sim.wardenName,
    hint: kills && wait > 0 ? 'Arrives in ' + kills + ' kills or ' + wait + ' s' : 'Approaching',
    progress: Math.min(1, sim.kills / sim.bossGoal),
  }
}

type Site = Extract<SurveyCover, { kind: 'site' }>

export function chartRoad(
  ctx: CanvasRenderingContext2D,
  sim: CombatSim,
  small: boolean,
  cx: number,
  cy: number,
  scale: number,
  cover: readonly SurveyCover[],
) {
  const sounding = sim.sounding!
  const sign = mark(sounding.index, sim.phase)
  if (!sign) return
  const [start, signal, end] = sectorRoad(sounding.route, sim.phase)
  const color = sign[2] ?? tint[sounding.index]
  const u = small ? 1 : 2
  ctx.save()
  ctx.translate(cx, cy)
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(start.x * scale, start.y * scale)
  ctx.lineTo(signal.x * scale, signal.y * scale)
  if (end) ctx.lineTo(end.x * scale, end.y * scale)
  else if (sim.onBoard && sim.activeObjective) ctx.lineTo(sim.activeObjective.x * scale, sim.activeObjective.y * scale)
  ctx.lineWidth = Math.max(3, scale * 1.94)
  ctx.strokeStyle = color + '29'
  ctx.stroke()
  ctx.lineWidth = 1.2 * u
  ctx.strokeStyle = color + '72'
  ctx.stroke()
  // A quiet outline at the far end of the road denotes a future crossing.
  // Never publish it as a navigable objective before the signal is answered.
  if (end && !sim.objectives[sim.phase - 1].complete) {
    ctx.beginPath()
    const x = end.x * scale,
      y = end.y * scale
    ctx.moveTo(x - 4 * u, y + 3 * u)
    ctx.lineTo(x - 4 * u, y - 2 * u)
    ctx.quadraticCurveTo(x, y - 8 * u, x + 4 * u, y - 2 * u)
    ctx.lineTo(x + 4 * u, y + 3 * u)
    ctx.closePath()
    ctx.fillStyle = '#12292b'
    ctx.fill()
    ctx.lineWidth = (small ? 1.2 : 1.7) * u
    ctx.strokeStyle = color
    ctx.stroke()
  }

  let landmark: Site | undefined
  for (const site of cover) {
    if (site.kind !== 'site') continue
    if (site.landmark) {
      landmark = site
      continue
    }
    draw(site.outline, '27', '7b')
    draw(site.crest, '32', '50')
  }
  function draw(dots: number[], wash: string, line: string) {
    if (!dots.length) return
    ctx.beginPath()
    for (let i = 0; i < dots.length; i += 2) ctx.lineTo(dots[i] * scale, dots[i + 1] * scale)
    ctx.closePath()
    ctx.fillStyle = color + wash
    ctx.strokeStyle = color + line
    ctx.lineWidth = 1.5
    ctx.fill()
    ctx.stroke()
  }

  const size = small ? 0.49 : Math.min(2.9, scale * 0.234)
  const lift = small ? (sim.onBoard ? 11.6 : 9.4) : 7
  ctx.translate((landmark?.x ?? signal.x) * scale, (landmark?.z ?? signal.y - lift) * scale)
  ctx.scale(size, size)
  ctx.translate(-12, -12)
  ctx.strokeStyle = color
  ctx.lineWidth = small ? 2.45 : 1.45
  ctx.stroke(contour(sign[1]))
  if (sign[3]) {
    ctx.strokeStyle = sign[3][0]
    ctx.stroke(contour(sign[3][1]))
  }
  ctx.restore()
}
