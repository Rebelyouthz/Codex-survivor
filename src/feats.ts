/**
 * Powers that are let loose by hand: the rite of a calling, and the relic power of an artifact.
 * Each is a short score over simulation ticks. It plays on the few instruments the fight lends it
 * and never touches the fight's own state, so every power stays deterministic and bounded.
 */
export type RiteId = 'arrowfall' | 'judgement' | 'bloodmoon' | 'standingstones' | 'longnight' | 'fallingsky' | 'choir'
export type RelicId = 'firewheel' | 'flood' | 'vaultbreak' | 'whitewall' | 'stoppedclock'
/** What a companion does when Liv calls on it. */
export type CallId = 'foxfire' | 'cloudburst' | 'howl' | 'unkindness' | 'deepwater'
export type FeatId = RiteId | RelicId | CallId

type Foe = { id: number; x: number; y: number; health: number; maxHealth: number; active: boolean }
export interface FeatTools {
  readonly x: number
  readonly y: number
  random(): number
  foes(): readonly Foe[]
  /** Everything within reach of a point is struck. `push` throws it outward, a negative push draws it in. */
  strike(
    x: number,
    y: number,
    radius: number,
    damage: number,
    element: 'physical' | 'fire' | 'ice' | 'electric',
    push?: number,
  ): number
  /** A bolt from the sky on one foe, with `jumps` more after it. */
  bolt(foe: Foe, damage: number, jumps: number): void
  /** A hunting spirit. It turns towards the nearest foe by itself. */
  spirit(kind: 'arrow' | 'wisp', x: number, y: number, angle: number, damage: number): void
  /** Hold everything within reach still. */
  hold(x: number, y: number, radius: number, seconds: number): void
  /** Tell the picture that something happens here. */
  sign(feat: FeatId, x: number, y: number, radius: number, beat: number): void
}
export interface FeatRun {
  id: FeatId | ''
  /** Ticks since it was let loose. */
  t: number
  /** The direction is captured once, even when the pet follows us afterwards. */
  form?: import('./nightCalls.ts').CallForm
  aimX?: number
  aimY?: number
  /** Where it was let loose. */
  x: number
  y: number
  /** Multiplies every blow. */
  reachRank?: number
  shapeRank?: number
  forceRank?: number
  might: number
  area: number
  /** Points announced ahead of their blow, and the foe struck last. */
  lanes: Float32Array
  mark: number
}
export function aimCall(run: FeatRun, form: FeatRun['form'], x: number, y: number) {
  run.form = form
  if (!form) return
  const length = Math.hypot(x,y)
  run.aimX = length > 0.001 ? x / length : 0
  run.aimY = length > 0.001 ? y / length : 1
}

const LANES = 8
export const quietFeat = (): FeatRun => ({
  id: '',
  t: 0,
  x: 0,
  y: 0,
  might: 1,
  area: 1,
  lanes: new Float32Array(LANES * 2),
  mark: -1,
})

/** How long each power lasts, in ticks, and how long it takes to gather again, in seconds without a kill. */
export const FEATS: Record<FeatId, { ticks: number; recharge: number; name: string; tint: string }> = {
  arrowfall: { ticks: 186, recharge: 70, name: 'Arrowfall', tint: '#a9d8ff' },
  judgement: { ticks: 132, recharge: 70, name: 'Judgement', tint: '#c3b2ff' },
  bloodmoon: { ticks: 420, recharge: 80, name: 'Blood Moon', tint: '#ff6a5e' },
  standingstones: { ticks: 336, recharge: 78, name: 'Standing Stones', tint: '#e0c795' },
  longnight: { ticks: 186, recharge: 75, name: 'Long Night', tint: '#9ff1ff' },
  fallingsky: { ticks: 190, recharge: 72, name: 'Falling Sky', tint: '#ffa04d' },
  choir: { ticks: 104, recharge: 70, name: 'The Choir', tint: '#8dffc0' },
  firewheel: { ticks: 84, recharge: 52, name: 'Fire Wheel', tint: '#ff8a3c' },
  flood: { ticks: 74, recharge: 52, name: 'Flood', tint: '#58c8ff' },
  vaultbreak: { ticks: 122, recharge: 55, name: 'Vault Break', tint: '#b8a4ff' },
  whitewall: { ticks: 300, recharge: 58, name: 'White Wall', tint: '#f4ead2' },
  stoppedclock: { ticks: 270, recharge: 62, name: 'Stopped Clock', tint: '#ffd98a' },
  foxfire: { ticks: 126, recharge: 46, name: 'Foxfire', tint: '#7df29a' },
  cloudburst: { ticks: 128, recharge: 46, name: 'Cloudburst', tint: '#63e6ff' },
  howl: { ticks: 118, recharge: 48, name: 'The Howl', tint: '#ff7a3c' },
  unkindness: { ticks: 312, recharge: 50, name: 'Unkindness', tint: '#9cc4ff' },
  deepwater: { ticks: 150, recharge: 48, name: 'Deep Water', tint: '#4fe3e8' },
}

const STONES = 8
export const STONE_RING = 4.3
/** The middle of the thickest crowd near a point: the foe with most others about it. */
export function thickest(foes: readonly Foe[], x: number, y: number, reach: number, random: () => number) {
  let best: Foe | undefined
  let most = -1
  for (let i = 0; i < Math.min(14, foes.length); i++) {
    const foe = foes[Math.floor(random() * foes.length)]!
    if ((foe.x - x) ** 2 + (foe.y - y) ** 2 > reach * reach) continue
    let near = 0
    for (const other of foes) if ((other.x - foe.x) ** 2 + (other.y - foe.y) ** 2 < 6.3) near++
    if (near > most) {
      most = near
      best = foe
    }
  }
  return best
}

/** How many spirit beasts run in a call, and where each one is. The picture asks the same question. */
export const GHOSTS: Partial<Record<FeatId, number>> = { foxfire: 7, unkindness: 9 }
export function ghostAt(
  run: Pick<FeatRun, 'id' | 't' | 'x' | 'y' | 'area' | 'form' | 'aimX' | 'aimY'>,
  i: number,
  x: number,
  y: number,
  out: Ghost,
) {
  const { t, area, form, aimX = 0, aimY = 1 } = run
  if (form && run.id === 'foxfire') {
    // All seven mark the same launch point and converge on Liv on return.
    const u = Math.min(1, t / 116)
    const open = Math.sin(Math.PI * u)
    const trail = form === 'trail'
    const turn = u * u * (3 - 2 * u)
    const home = trail ? turn : Math.min(1, 3 * u)
    const angle = trail ? (i - 3) * .27 + .12 * Math.sin(u * Math.PI * 2) :
      i / 7 * Math.PI * 2 + u * Math.PI * 4
    const radius = open * area * (trail ? 11.6 - .7 * Math.abs(i-3) : 5 - .35 * (i % 3))
    const f = Math.cos(angle) * radius, w = Math.sin(angle) * radius
    out.x = run.x + (x - run.x) * home + f * aimX - w * aimY
    out.y = run.y + (y - run.y) * home + f * aimY + w * aimX
    out.z = 0
  } else if (form && run.id === 'unkindness') {
    // Use the very same paths for the mesh, the swept body and the strike.
    const lane = i % 3
    const angle = 2 * Math.PI * (i / 9 + t / (form === 'trail' ? 119 : 106))
    const open = Math.min(1,t/40) * Math.max(0, Math.min(1,(306-t)/34))
    const f = open * area * (form === 'trail' ? 3.4 - 4.9 * Math.cos(angle) :
      (1.55 + .4 * lane) * Math.sin(angle * 2))
    const w = open * area * (form === 'trail' ? (1.1 + .68 * lane) * Math.sin(angle) :
      (2.5 + .4 * lane) * Math.cos(angle))
    out.x = x + f * aimX - w * aimY
    out.y = y + f * aimY + w * aimX
    out.z = .7 + lane * .32 + 1.5 * (1-open) + .18 * Math.sin(2*angle)
  } else if (run.id === 'foxfire') {
    // Out in a curve and home again to wherever she is by then.
    const k = Math.min(1, t / 116),
      home = Math.max(0, k * 2 - 1),
      a = (i / 7) * Math.PI * 2 + 0.4 + Math.sin(k * Math.PI) * 0.75
    const far = Math.sin(k * Math.PI) ** 0.8 * (8.2 + (i % 2) * 1.6) * area
    out.x = run.x + (x - run.x) * home * home + Math.sin(a) * far
    out.y = run.y + (y - run.y) * home * home + Math.cos(a) * far
    out.z = 0
  } else {
    // Three rings of three, each at its own height and pace.
    const ring = i % 3,
      open = Math.min(1, t / 40) * Math.min(1, Math.max(0, (306 - t) / 34)),
      a = (Math.floor(i / 3) / 3) * Math.PI * 2 + ring * 0.7 + (t / 60) * (ring === 1 ? -3.1 : 3.5 - ring * 0.35)
    const far = (0.6 + (1.35 + ring * 1.3) * open) * area
    out.x = x + Math.sin(a) * far
    out.y = y + Math.cos(a) * far
    out.z = 0.75 + ring * 0.3 + (1 - open) * 1.6 + 0.12 * Math.sin(t * 0.16 + i)
  }
  return out
}
export type Ghost = { x: number; y: number; z: number }
const ghost: Ghost = { x: 0, y: 0, z: 0 }

// A narrow advancing storm corridor or an expanding rear guard. A single
// scan per bolt still finds an isolated boss outside the preferred arc.
function stormTarget(run: FeatRun, tools: FeatTools) {
  const x = run.aimX ?? 0, y = run.aimY ?? 1
  const front = run.form === 'trail'
  let selected: Foe | undefined
  let best = Infinity
  for (const foe of tools.foes()) {
    if (!foe.active || foe.health <= 0) continue
    const dx = foe.x - tools.x, dy = foe.y - tools.y
    const dist = dx*dx + dy*dy
    if (dist > (9.5 * run.area) ** 2) continue
    const ahead = (dx * x + dy * y) * (front ? 1 : -1)
    const side = Math.abs(dx * y - dy * x)
    const cost = Math.sqrt(dist) + side * (front ? 1.35 : .24) + (ahead < 0 ? 8 : 0) +
      (run.mark === foe.id ? 2 : 0)
    if (cost < best) { selected = foe; best = cost }
  }
  if (selected) run.mark = selected.id
  return selected
}

/** Play one tick of a power. */
export function playFeat(run: FeatRun, tools: FeatTools) {
  if (!run.id) return
  const { t, might, area, lanes, reachRank = 0, shapeRank = 0, forceRank = 0 } = run
  switch (run.id) {
    case 'arrowfall': {
      if (!t) tools.sign('arrowfall', tools.x, tools.y, 7.5 * area, 0)
      // Every arrow is announced a third of a second before it lands, so the picture can bring it down.
      if (t < 162 && t % 4 === 0) {
        const foe = tools.random() < 0.72 + 0.08 * shapeRank ? thickest(tools.foes(), tools.x, tools.y, 9 * area, tools.random) : undefined
        const a = tools.random() * Math.PI * 2,
          r = Math.sqrt(tools.random()) * 7 * area
        const x = foe ? foe.x + (tools.random() - 0.5) : tools.x + Math.cos(a) * r,
          y = foe ? foe.y + (tools.random() - 0.5) : tools.y + Math.sin(a) * r
        const slot = (t / 4) % LANES
        lanes[slot * 2] = x
        lanes[slot * 2 + 1] = y
        tools.sign('arrowfall', x, y, 1.15 * area, 1)
      }
      if (t >= 20 && t < 182 && (t - 20) % 4 === 0) {
        const slot = ((t - 20) / 4) % LANES
        tools.strike(lanes[slot * 2]!, lanes[slot * 2 + 1]!, 1.15 * area, 27 * might, 'physical', 1.6 + 0.6 * forceRank)
      }
      break
    }
    case 'judgement': {
      if (!t) tools.sign('judgement', tools.x, tools.y, 9, 0)
      if (t >= 12 && (t - 12) % 7 === 0 && t < 124) {
        // The strongest foe standing that has not just been struck.
        let mark: Foe | undefined
        for (const foe of tools.foes())
          if (
            foe.id !== run.mark &&
            (foe.x - tools.x) ** 2 + (foe.y - tools.y) ** 2 < (12 + 1.5 * reachRank) ** 2 &&
            (!mark || foe.health > mark.health)
          )
            mark = foe
        if (mark) {
          run.mark = mark.id
          tools.sign('judgement', mark.x, mark.y, 1.8, 1)
          tools.bolt(mark, 58 * might, 1 + shapeRank)
        }
      }
      break
    }
    case 'bloodmoon':
      if (!t) {
        tools.sign('bloodmoon', tools.x, tools.y, 6 * area, 0)
        tools.strike(tools.x, tools.y, 4.5 * area, 40 * might, 'physical', 9)
      }
      if (t && t % 60 === 0) tools.sign('bloodmoon', tools.x, tools.y, 3.2, 1)
      break
    case 'standingstones': {
      if (!t) tools.sign('standingstones', run.x, run.y, STONE_RING, 0)
      if (t === 9)
        for (let i = 0; i < STONES; i++) {
          const a = (i / STONES) * Math.PI * 2
          tools.strike(
            run.x + Math.cos(a) * STONE_RING,
            run.y + Math.sin(a) * STONE_RING,
            1.5 * area,
            46 * might,
            'physical',
            7,
          )
        }
      // While the circle stands, whoever touches the line between two stones is thrown back.
      if (t > 20 && t < 300 && t % 20 === 0) {
        for (const foe of tools.foes()) {
          const d = Math.hypot(foe.x - run.x, foe.y - run.y)
          if (Math.abs(d - STONE_RING) < 1) tools.strike(foe.x, foe.y, 0.5, 13 * might, 'electric', 5)
        }
      }
      if (t === 300) tools.sign('standingstones', run.x, run.y, STONE_RING, 1)
      if (t === 318) tools.strike(run.x, run.y, (STONE_RING + 3.2) * area, (88 + 12 * forceRank) * might, 'physical', 13)
      break
    }
    case 'longnight':
      if (!t) {
        tools.sign('longnight', tools.x, tools.y, 11 * area, 0)
        tools.hold(tools.x, tools.y, 11 * area, 3.1 + 0.3 * shapeRank)
      }
      if (t === 182) {
        tools.sign('longnight', tools.x, tools.y, 11 * area, 1)
        tools.strike(tools.x, tools.y, 12.5 * area, 105 * might, 'ice', 5 + 2 * forceRank)
      }
      break
    case 'fallingsky':
      if (!t) tools.sign('fallingsky', tools.x, tools.y, 8, 0)
      if (t < 154 && t % 11 === 0) {
        const foe = thickest(tools.foes(), tools.x, tools.y, 10 + shapeRank, tools.random)
        const a = tools.random() * Math.PI * 2
        const slot = (t / 11) % LANES
        lanes[slot * 2] = foe?.x ?? tools.x + Math.cos(a) * 5
        lanes[slot * 2 + 1] = foe?.y ?? tools.y + Math.sin(a) * 5
        tools.sign('fallingsky', lanes[slot * 2]!, lanes[slot * 2 + 1]!, 2.6 * area, 1)
      }
      if (t >= 24 && t < 178 && (t - 24) % 11 === 0) {
        const slot = ((t - 24) / 11) % LANES
        tools.sign('fallingsky', lanes[slot * 2]!, lanes[slot * 2 + 1]!, 2.6 * area, 2)
        tools.strike(lanes[slot * 2]!, lanes[slot * 2 + 1]!, 2.6 * area, 74 * might, 'fire', 5 + 2 * forceRank)
      }
      break
    case 'choir':
      if (!t) tools.sign('choir', tools.x, tools.y, 4, 0)
      // Interleave extra voices without extending the cast or dropping a beat.
      if ((t % 4 === 0 && t < 104) || (t % 4 === 2 && t < 8 * reachRank)) {
        const a = t * 0.61, r = 1.7 + 0.4 * shapeRank
        tools.spirit('wisp', tools.x + Math.cos(a) * r, tools.y + Math.sin(a) * r, a + 1.2, 46 * might)
      }
      break
    case 'firewheel':
      if (t % 26 === 0 && t < 78) {
        tools.sign('firewheel', tools.x, tools.y, (3 + (t / 26) * 1.6) * area, t / 26)
        tools.strike(tools.x, tools.y, (3 + (t / 26) * 1.6) * area, 36 * might, 'fire', 6)
      }
      break
    case 'flood':
      if (!t) tools.sign('flood', run.x, run.y, 9 * area, 0)
      // The front runs outward and strikes each ring once as it passes.
      if (t > 4 && t % 10 === 0 && t <= 70) {
        const front = (t / 70) * 9 * area
        for (const foe of tools.foes()) {
          const d = Math.hypot(foe.x - run.x, foe.y - run.y)
          if (d <= front && d > front - 1.35 * area) tools.strike(foe.x, foe.y, 0.45, 62 * might, 'ice', 0)
        }
        tools.strike(run.x, run.y, front, 0, 'ice', 8)
      }
      break
    case 'vaultbreak':
      if (!t) tools.sign('vaultbreak', tools.x, tools.y, 5, 0)
      if (t % 20 === 10) {
        let near: Foe | undefined
        let most = 81
        for (const foe of tools.foes()) {
          const d = (foe.x - tools.x) ** 2 + (foe.y - tools.y) ** 2
          if (d < most) {
            most = d
            near = foe
          }
        }
        if (near) tools.bolt(near, 34 * might, 5)
        tools.sign('vaultbreak', tools.x, tools.y, 2.4, 1)
      }
      break
    case 'whitewall':
      if (!t) {
        tools.sign('whitewall', tools.x, tools.y, 4 * area, 0)
        tools.strike(tools.x, tools.y, 4 * area, 52 * might, 'physical', 12)
      }
      break
    case 'stoppedclock':
      if (!t) {
        tools.sign('stoppedclock', tools.x, tools.y, 10 * area, 0)
        tools.hold(tools.x, tools.y, 13 * area, 4.3)
      }
      if (t % 60 === 0 && t) tools.sign('stoppedclock', tools.x, tools.y, 3, 1)
      break
    case 'foxfire':
      if (!t) tools.sign('foxfire', run.x, run.y, 4.5 * area, 0)
      if (t > 5 && t % 6 === 0 && t < 116)
        for (let i = 0; i < 7; i++) {
          ghostAt(run, i, tools.x, tools.y, ghost)
          tools.strike(ghost.x, ghost.y, 0.95 * area, (run.form === 'trail' ? 12 : run.form ? 11.25 : 15) * might, 'physical', 2.4)
        }
      break
    case 'cloudburst':
      if (!t) tools.sign('cloudburst', tools.x, tools.y, 6.5 * area, 0)
      if (t >= 22 && (t - 22) % 8 === 0 && t < 118) {
        const foe = run.form ? stormTarget(run,tools) : thickest(tools.foes(), tools.x, tools.y, 9.5 * area, tools.random)
        if (foe) {
          const {x,y} = foe
          const trail = run.form === 'trail'
          const radius = (trail ? 1.25 : run.form ? 2.35 : 1.7) * area
          tools.sign('cloudburst', x, y, radius, 1)
          tools.bolt(foe, 31 * might * (trail ? .8 : 1), trail ? 2 : run.form ? 0 : 1)
          tools.strike(x, y, radius, 22 * might, 'electric', 3)
        }
      }
      break
    case 'howl':
      if (run.form) {
        if (t >= 16 && t <= 72 && (t - 16) % 28 === 0) {
          const beat = (t - 16) / 28
          const trail = run.form === 'trail'
          const x = trail ? run.x + (run.aimX ?? 0) * (beat+1) * 3 : tools.x
          const y = trail ? run.y + (run.aimY ?? 1) * (beat+1) * 3 : tools.y
          tools.sign('howl', x, y, 4 * area, beat)
          tools.hold(x, y, 4 * area, trail ? 1.2 : 1)
          tools.strike(x, y, 4 * area, 30 * might, 'fire', beat === 2 ? 8 : 0)
        }
        break
      }
      if (t === 16) tools.hold(run.x, run.y, 9.5 * area, 2.6)
      if (t >= 16 && t <= 72 && (t - 16) % 28 === 0) {
        const beat = (t - 16) / 28
        tools.sign('howl', run.x, run.y, 9.5 * area, beat)
        tools.strike(run.x, run.y, (5.5 + beat * 2) * area, 30 * might, 'fire', beat === 2 ? 8 : 0)
      }
      break
    case 'unkindness':
      if (!t) tools.sign('unkindness', tools.x, tools.y, 4 * area, 0)
      if (t > 20 && t % 6 === 0 && t < 300)
        for (let i = (t / 6) % 3; i < 9; i += 3) {
          ghostAt(run, i, tools.x, tools.y, ghost)
          tools.strike(ghost.x, ghost.y, 0.85 * area, (run.form === 'hearth' ? 9.6 : 12) * might, 'physical', 2)
        }
      break
    case 'deepwater':
      if (!t) tools.sign('deepwater', tools.x, tools.y, 7 * area, 0)
      if (t >= 14 && t <= 86 && (t - 14) % 24 === 0) {
        const slot = (t - 14) / 24
        if (run.form) {
          const side = run.form === 'trail' ? 0 : (slot % 2 ? 1 : -1) * (slot < 2 ? 1.65 : 4.95)
          const forward = run.form === 'trail' ? (slot + 1) * 2.5 : 3
          const x = run.aimX ?? 0, y = run.aimY ?? 1
          lanes[slot * 2] = run.x + x * forward - y * side
          lanes[slot * 2 + 1] = run.y + y * forward + x * side
        } else {
          const foe = thickest(tools.foes(), tools.x, tools.y, 9 * area, tools.random)
          const a = tools.random() * Math.PI * 2
          lanes[slot * 2] = foe?.x ?? tools.x + Math.cos(a) * 4
          lanes[slot * 2 + 1] = foe?.y ?? tools.y + Math.sin(a) * 4
        }
        tools.sign('deepwater', lanes[slot * 2]!, lanes[slot * 2 + 1]!, 2.5 * area, 1)
      }
      if (t >= 40 && t <= 112 && (t - 40) % 24 === 0) {
        const slot = (t - 40) / 24,
          x = lanes[slot * 2]!,
          y = lanes[slot * 2 + 1]!
        tools.sign('deepwater', x, y, 2.5 * area, 2)
        tools.strike(x, y, 2.5 * area, 74 * might, 'ice', 6)
        tools.hold(x, y, 2.5 * area, 1.6)
      }
      break
  }
  run.t++
  if (run.t >= FEATS[run.id].ticks) run.id = ''
}
