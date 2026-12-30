import { sectorRoad } from './afterRoutes.ts'
import type { CombatSim } from './combat.ts'
import type { SurveyCover } from './world.ts'

// The silhouettes follow the working part of each site, in sector order.
// They share a 24 x 24 view box. Path2D is created only on the pause map.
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
const paths = new Map<number, Path2D>()
const tint = ['#e7b277', '#e4c69f', '#ff9465', '#f3c1b2', '#8dd6cd', '#edb78a', '#9cdcf0', '#ffc67d']

export function signDrawing(index: number, phase: number) {
  return signs[index * 3 + phase - 1][1]
}
export function chartSign(index: number, phase: number) {
  return signs[index * 3 + phase - 1][0]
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
    return { point: o, title: o.label, hint, progress: o.progress / o.target }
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
  const [start, signal, end] = sectorRoad(sounding.route, sim.phase)
  const color = tint[sounding.index]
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

  const id = sounding.index * 3 + sim.phase - 1
  let path = paths.get(id)
  if (!path) {
    path = new Path2D(signs[id][1])
    paths.set(id, path)
  }
  const size = small ? 0.49 : Math.min(2.9, scale * 0.234)
  const lift = small ? (sim.onBoard ? 11.6 : 9.4) : 7
  ctx.translate((landmark?.x ?? signal.x) * scale, (landmark?.z ?? signal.y - lift) * scale)
  ctx.scale(size, size)
  ctx.translate(-12, -12)
  ctx.strokeStyle = color
  ctx.lineWidth = small ? 2.45 : 1.45
  ctx.stroke(path)
  ctx.restore()
}
