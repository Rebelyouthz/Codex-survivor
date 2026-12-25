import { GpuClock, type GpuSample } from './gpuClock.ts'
/**
 * Measures a run on the player's own device. No machine here behaves like a warm phone, so the game keeps its
 * own notes: how long each picture took, which part of the game it went to, and what happened just before a hitch.
 * It costs a handful of clock readings per frame and allocates nothing while a run is on.
 */
export const PARTS = ['fight', 'bodies', 'world', 'panels', 'drawing', 'shadows', 'loading'] as const
export type Part = (typeof PARTS)[number]
const DRAWING = PARTS.indexOf('drawing'),
  SHADOWS = PARTS.indexOf('shadows'),
  LOADING = PARTS.indexOf('loading')

/** One stretch of ten seconds. */
export type Stretch = {
  t: number
  phase: number
  level: number
  fps: number
  /** Nineteen pictures in twenty were quicker than this, in milliseconds. */
  slow: number
  frames?: number
  overBudget?: number
  gpu?: GpuSample
  worst: number
  parts: number[]
  /** What the browser itself needed beside the game: compositing, sound, memory, waiting for the screen. */
  rest: number
  foes: number
  shots: number
  drops: number
  /** Drawings in the picture itself, and those in the shadows beside it. */
  calls: number
  casts?: number
  sharp: number
}
export type Hitch = { t: number; ms: number; part: Part | 'browser'; note: string }
/** One way from a sector to the next. Milliseconds, but for `t` and `held`. */
export type Trip = {
  t: number
  phase: number
  stairs: boolean
  /** Putting the sector up: all of it, and the most that fell on one picture. */
  build: number
  buildWorst: number
  /** From the last stone to the last shader. Pictures go on meanwhile. */
  shaders: number
  /** Sending it to the graphics chip, and its first picture. */
  send: number
  first: number
  /** Seconds she had to wait after the scene was over. */
  held: number
  fps: number
  /** The longest gap between two pictures, and what was going on in it. */
  worst: number
  during: string
}
/** What a body cost that was loaded while a run was on. */
export type Arrival = {
  t: number
  name: string
  fetch: number
  rig: number
  maps: number
  shaders: number
  worst: number
}
export type Report = {
  at: string
  stage: number
  endless: boolean
  stretches: Stretch[]
  hitches: Hitch[]
  trips?: Trip[]
  arrivals?: Arrival[]
}
export type Scene = Pick<Stretch, 't' | 'phase' | 'level' | 'foes' | 'shots' | 'drops' | 'calls' | 'casts' | 'sharp'>

const SPAN = 10_000,
  ROOM = 90,
  HITCHES = 12,
  /** A pause longer than this is a hidden tab or a screen that stopped the game, not a slow picture. */
  PAUSE = 700,
  HITCH = 45

/** Keeps the ways between sectors apart from the fight, each with its own times. */
export class Trips {
  list: Trip[] = []
  private now?: Trip
  private step = 'scene'
  private frames = 0
  private span = 0
  start(t: number, phase: number, stairs: boolean) {
    this.now = {
      t: Math.round(t),
      phase,
      stairs,
      build: 0,
      buildWorst: 0,
      shaders: 0,
      send: 0,
      first: 0,
      held: 0,
      fps: 0,
      worst: 0,
      during: '',
    }
    this.step = 'scene'
    this.frames = this.span = 0
  }
  get active() {
    return !!this.now
  }
  /** The time between two pictures. What was done in the earlier one, or right after it, made it long. */
  gap(ms: number) {
    const { now } = this
    if (now && ms > 0) {
      this.frames++
      this.span += ms
      if (ms > now.worst) {
        now.worst = Math.round(ms)
        now.during = this.step
      }
    }
    this.step = 'scene'
  }
  build(ms: number) {
    if (!this.now) return
    this.step = 'building'
    this.now.build += ms
    this.now.buildWorst = Math.max(this.now.buildWorst, ms)
  }
  shaders(ms: number) {
    if (this.now) this.now.shaders = ms
  }
  send(ms: number) {
    if (!this.now) return
    this.step = 'sending'
    this.now.send += ms
  }
  first(ms: number) {
    if (!this.now) return
    this.step = 'first picture'
    this.now.first = ms
  }
  end(held: number) {
    const { now } = this
    if (!now) return
    this.now = undefined
    for (const key of ['build', 'buildWorst', 'shaders', 'send', 'first'] as const) now[key] = tenth(now[key])
    now.held = tenth(held)
    now.fps = this.span ? tenth((this.frames * 1000) / this.span) : 0
    this.list.push(now)
    if (this.list.length > 24) this.list.shift()
  }
  reset() {
    this.list = []
    this.now = undefined
  }
}

export class Gauge {
  readonly trips = new Trips()
  readonly gpu = new GpuClock()
  arrivals: Arrival[] = []
  stretches: Stretch[] = []
  hitches: Hitch[] = []
  private readonly times = new Float32Array(2400)
  private readonly sums = new Float64Array(PARTS.length)
  private readonly now = new Float64Array(PARTS.length)
  private count = 0
  private span = 0
  private worst = 0
  private mark = 0
  private last = 0
  private noted = ''
  private notedAt = -Infinity
  /** The picture whose time is still running: it ends when the next one begins. */
  private playing = false
  private renewed = false
  /** Numbers for the line on screen, renewed twice a second. */
  readonly live = { fps: 0, ms: 0, work: 0 }
  private readonly recent = { frames: 0, ms: 0, work: 0 }

  reset() {
    this.stretches = []
    this.hitches = []
    this.arrivals = []
    this.trips.reset()
    this.gpu.finish()
    this.count = this.span = this.worst = 0
    this.sums.fill(0)
    this.rest()
  }
  /** Something heavy is about to happen. A hitch right after it carries its name. */
  note(what: string, at = performance.now()) {
    this.noted = what
    this.notedAt = at
  }
  /** Nothing is being drawn: the time until the next picture belongs to nobody. */
  rest() {
    this.last = 0
    this.now.fill(0)
  }
  /**
   * A new picture begins. Only now is it known how long the one before took, and what it was busy with is still on
   * the table: the two belong together. `stamp` is the browser's time of the picture, `at` the time by the clock.
   */
  begin(stamp: number, at: number, scene: () => Scene) {
    const ms = stamp - this.last
    if (this.last > 0 && ms > 0 && ms <= PAUSE) this.settle(ms, stamp, scene)
    this.last = stamp
    this.mark = at
    this.now.fill(0)
  }
  /** Everything since the last call belongs to `part`. */
  to(part: Part, at: number) {
    this.now[PARTS.indexOf(part)] += at - this.mark
    this.mark = at
  }
  /** Shadows are drawn in the middle of the drawing. Their share is moved out of it. */
  shadows(ms: number) {
    this.now[SHADOWS] += ms
    this.now[DRAWING] -= ms
  }
  /** Work that was done between two pictures: a body put together, a shader looked up. */
  beside(ms: number) {
    this.now[LOADING] += ms
  }
  arrive(arrival: Arrival) {
    this.arrivals.push(arrival)
    if (this.arrivals.length > 40) this.arrivals.shift()
  }
  /**
   * The work of this picture is done. `playing` is false behind menus and on the stairs, whose pace says nothing
   * about the fight. True when the numbers for the screen are new.
   */
  end(playing: boolean): boolean {
    this.playing = playing
    const { renewed } = this
    this.renewed = false
    return renewed
  }
  private settle(ms: number, stamp: number, scene: () => Scene) {
    this.trips.gap(ms)
    let work = 0,
      most = 0
    for (let i = 0; i < this.now.length; i++) {
      work += this.now[i]!
      if (this.now[i]! > this.now[most]!) most = i
    }
    const { recent, live } = this
    recent.frames++
    recent.ms += ms
    recent.work += work
    if (recent.ms > 500) {
      live.ms = recent.ms / recent.frames
      live.fps = 1000 / live.ms
      live.work = recent.work / recent.frames
      recent.frames = recent.ms = recent.work = 0
      this.renewed = true
    }
    if (!this.playing) return
    if (this.count < this.times.length) this.times[this.count++] = ms
    this.span += ms
    this.worst = Math.max(this.worst, ms)
    for (let i = 0; i < this.sums.length; i++) this.sums[i] += this.now[i]!
    if (ms > HITCH) this.remember(ms, work, PARTS[most]!, stamp, scene)
    if (this.span >= SPAN) this.close(scene())
  }
  private remember(ms: number, work: number, part: Part, stamp: number, scene: () => Scene) {
    const least = this.hitches.length < HITCHES ? undefined : this.hitches.reduce((a, b) => (a.ms < b.ms ? a : b))
    if (least && least.ms >= ms) return
    if (least) this.hitches.splice(this.hitches.indexOf(least), 1)
    this.hitches.push({
      t: Math.round(scene().t),
      ms: Math.round(ms),
      part: work > ms * 0.5 ? part : 'browser',
      note: stamp - this.notedAt < 900 ? this.noted : '',
    })
  }
  /** Preserve short encounters separately, even when they take less than ten seconds. */
  checkpoint(scene: Scene) {
    if (this.count) this.close(scene)
    else this.gpu.finish()
    this.rest()
    this.playing = false
    this.recent.frames = this.recent.ms = this.recent.work = 0
    this.renewed = false
  }
  private close(scene: Scene) {
    const n = this.count
    const sorted = this.times.subarray(0, n).sort()
    // 60 Hz timestamps round to 16.6 or 16.7 ms. Allow the same rounding
    // tolerance on displays reporting rAF stamps as whole milliseconds.
    let overBudget = 0
    for (let i = n - 1; i >= 0 && sorted[i] > 17; i--) overBudget++
    const parts = Array.from(this.sums, (sum) => tenth(sum / n))
    const mean = this.span / n
    this.stretches.push({
      ...scene,
      frames: n,
      gpu: this.gpu.finish(),
      overBudget,
      t: Math.round(scene.t),
      fps: tenth(1000 / mean),
      slow: tenth(sorted[Math.min(n - 1, Math.floor(n * 0.95))]!),
      worst: Math.round(this.worst),
      parts,
      rest: tenth(Math.max(0, mean - parts.reduce((a, b) => a + b, 0))),
    })
    // A long dive keeps its whole length: every other old stretch goes, never the start.
    if (this.stretches.length > ROOM) this.stretches = this.stretches.filter((_, i) => i % 2 === 0 || i > ROOM - 12)
    this.count = this.span = this.worst = 0
    this.sums.fill(0)
  }
}
const tenth = (n: number) => Math.round(n * 10) / 10

const mean = (list: readonly number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0)

/** Before and after a point in the run, so a change shows as a change. */
export function compare(stretches: readonly Stretch[]) {
  const phases = [...new Set(stretches.map((s) => s.phase))].sort((a, b) => a - b)
  return phases.map((phase) => {
    const own = stretches.filter((s) => s.phase === phase)
    // A one-second tail must not outweigh ten seconds of combat. Old saves
    // lack frame counts, so fall back to their equally spaced samples.
    const measured = own.every((s) => Number.isSafeInteger(s.frames) && s.frames! > 0 && s.fps > 0)
    const frames = measured ? own.reduce((n, s) => n + s.frames!, 0) : own.length
    const average = (read: (s: Stretch) => number) =>
      own.reduce((n, s) => n + read(s) * (measured ? s.frames! : 1), 0) / frames
    const misses =
      measured &&
      own.every((s) => Number.isSafeInteger(s.overBudget) && s.overBudget! >= 0 && s.overBudget! <= s.frames!)
    return {
      phase,
      fps: tenth(measured ? 1 / average((s) => 1 / s.fps) : average((s) => s.fps)),
      slow: tenth(average((s) => s.slow)),
      over: misses ? tenth((100 * own.reduce((sum, s) => sum + s.overBudget!, 0)) / frames) : undefined,
      parts: PARTS.map((_, i) => tenth(average((s) => s.parts[i] ?? 0))),
      rest: tenth(average((s) => s.rest)),
    }
  })
}

const KEY = 'zpr.gauge'
export function saveReport(gauge: Gauge, stage: number, endless: boolean) {
  if (!gauge.stretches.length) return
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        at: new Date().toISOString().slice(0, 16),
        stage,
        endless,
        stretches: gauge.stretches,
        hitches: gauge.hitches,
        trips: gauge.trips.list,
        arrivals: gauge.arrivals,
      } satisfies Report),
    )
  } catch {
    // A full or closed storage only costs the notes.
  }
}
export function readReport(): Report | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Report | null
    if (!saved || !Array.isArray(saved.stretches) || !Array.isArray(saved.hitches)) return
    // Drawn as numbers and plain words only, whatever the storage holds.
    const stretches = saved.stretches.filter(
      (s) => s && [s.t, s.phase, s.fps, s.slow, s.worst, s.rest].every(Number.isFinite) && Array.isArray(s.parts),
    )
    const trips = (Array.isArray(saved.trips) ? saved.trips : []).filter(
      (t) =>
        t &&
        [t.t, t.phase, t.build, t.buildWorst, t.shaders, t.send, t.first, t.held, t.fps, t.worst].every(
          Number.isFinite,
        ),
    )
    const arrivals = (Array.isArray(saved.arrivals) ? saved.arrivals : []).filter(
      (a) => a && [a.t, a.fetch, a.rig, a.maps, a.shaders, a.worst].every(Number.isFinite),
    )
    return stretches.length ? { ...saved, stretches, trips, arrivals } : undefined
  } catch {
    return
  }
}

const clock = (t: number) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
const safe = (text: unknown) => String(text).replace(/[^\w .:+·-]/g, '')

/** Plain text for the clipboard. It holds times and counts, nothing about the player. */
/** Two adjacent minutes of actual combat. Never include a stretch from downstairs. */
export function approach(report: Report) {
  const stair = report.trips?.find((t) => t.stairs)
  if (!stair) return ''
  const window = (end: number) => report.stretches.filter((s) => s.t > end - 60 && s.t <= end && s.phase < stair.phase)
  const late = window(stair.t)
  if (!late.length) return ''
  const early = window(stair.t - 60)
  const avg = (rows: Stretch[], value: (s: Stretch) => number) => tenth(mean(rows.map(value)))
  const pair = (value: (s: Stretch) => number) => (early.length ? avg(early, value) + ' → ' : '') + avg(late, value)
  const costs = [
    ...PARTS.map((part, i) => ({ part, read: (s: Stretch) => s.parts[i] ?? 0 })),
    { part: 'browser', read: (s: Stretch) => s.rest },
  ]
  const change = (c: (typeof costs)[number]) => avg(late, c.read) - avg(early, c.read)
  const peak = costs.sort((a, b) => change(b) - change(a))[0]!
  const growth = early.length && change(peak) > 0
  const heavy = growth ? peak : costs.sort((a, b) => avg(late, b.read) - avg(late, a.read))[0]!
  return (
    'Before the first stairs · ' +
    (early.length ? 'previous → last minute' : 'last minute') +
    ' · ' +
    pair((s) => s.fps) +
    ' fps · mean p95 ' +
    pair((s) => s.slow) +
    ' ms · ' +
    pair((s) => s.foes) +
    ' foes · ' +
    pair((s) => s.drops) +
    ' drops · ' +
    pair((s) => s.calls) +
    ' draws · ' +
    (growth ? 'Largest increase' : 'Largest cost') +
    ' · ' +
    heavy.part +
    ' ' +
    pair(heavy.read) +
    ' ms.'
  )
}

const gateSectors = ['Plateau', 'Causeway', 'Hall', 'Terrace', 'Shaft', 'Weigh', 'Write', 'Erase', 'Finish', 'Vault']
function sectorName(stage: number, phase: number) {
  return stage === 5 ? (gateSectors[phase - 1] ?? 'Giza') : 'Sector ' + phase
}

function gateTable(report: Report) {
  // One row per room keeps the complete route readable in portrait.
  const phases = [...new Set(report.stretches.map((s) => s.phase))].sort((a, b) => a - b)
  return (
    '<table class="gauge-table"><thead><tr><th scope="col">Giza</th><th scope="col">FPS</th><th scope="col">Over 17 ms</th><th scope="col">Max ms</th></tr></thead><tbody>' +
    phases
      .map((phase) => {
        const list = report.stretches.filter((s) => s.phase === phase)
        let total = 0,
          time = 0,
          misses = 0,
          worst = 0
        for (const row of list) {
          const frames = Number(row.frames) || 1
          total += frames
          time += frames / row.fps
          misses += Number(row.overBudget) || 0
          worst = Math.max(worst, row.worst)
        }
        return `<tr><th scope="row">${sectorName(5, phase)}</th><td>${tenth(total / time)}</td><td>${tenth((misses * 100) / total)}%</td><td>${worst}</td></tr>`
      })
      .join('') +
    '</tbody></table><p class="settings-help">Over 17 ms shows how often a frame missed the 60 FPS target, allowing for clock rounding. Copy the numbers for p95 and drawing times.</p>'
  )
}

function validGpu(sample?: GpuSample): sample is GpuSample {
  return (
    !!sample &&
    Number.isSafeInteger(sample.samples) &&
    sample.samples > 0 &&
    Number.isFinite(sample.mean) &&
    sample.mean >= 0 &&
    Number.isFinite(sample.peak) &&
    sample.peak >= sample.mean
  )
}

function gpuTable(report: Report) {
  const sums = new Map<number, { total: number; peak: number; n: number }>()
  for (const { phase, gpu } of report.stretches) {
    if (!validGpu(gpu)) continue
    const sum = sums.get(phase) ?? { total: 0, peak: 0, n: 0 }
    sum.total += gpu.mean * gpu.samples
    sum.peak = Math.max(sum.peak, gpu.peak)
    sum.n += gpu.samples
    sums.set(phase, sum)
  }
  if (!sums.size) return ''
  return (
    '<table class="gauge-table"><thead><tr><th scope="col">GPU</th><th scope="col">Mean ms</th><th scope="col">Peak ms</th><th scope="col">Samples</th></tr></thead><tbody>' +
    Array.from(
      sums,
      ([phase, s]) =>
        `<tr><th scope="row">${sectorName(report.stage, phase)}</th><td>${tenth(s.total / s.n)}</td><td>${tenth(s.peak)}</td><td>${s.n}</td></tr>`,
    ).join('') +
    '</tbody></table><p class="settings-help">Sampled GPU time overlaps game work. The peak covers sampled frames only.</p>'
  )
}

export function reportText(report: Report) {
  const rows = report.stretches.map(
    (s) =>
      `${clock(s.t)} ${report.stage === 5 ? sectorName(5, s.phase) : 's' + s.phase} lv${s.level} ${s.fps}fps p95 ${s.slow} max ${s.worst} | ` +
      PARTS.map((part, i) => part + ' ' + (s.parts[i] ?? 0)).join(' ') +
      (validGpu(s.gpu) ? ` GPU ${s.gpu.mean}ms peak ${s.gpu.peak}ms n=${s.gpu.samples}` : '') +
      ` browser ${s.rest} | foes ${s.foes} shots ${s.shots} drops ${s.drops} calls ${s.calls}+${s.casts ?? 0} x${s.sharp}`,
  )
  return [
    `Zero Point performance · map ${report.stage}${report.endless ? ' endless' : ''}`,
    ...[approach(report)].filter(Boolean),
    ...rows,
    'Longest: ' + report.hitches.map((h) => `${clock(h.t)} ${h.ms}ms ${h.part} ${h.note}`.trim()).join(', '),
    ...(report.trips ?? []).map(
      (t) =>
        `${clock(t.t)} to s${t.phase} by ${t.stairs ? 'stairs' : 'gate'}: ${t.fps}fps max ${t.worst} (${safe(t.during)}) | ` +
        `build ${t.build} (${t.buildWorst} at once) shaders ${t.shaders} send ${t.send} first ${t.first} waited ${t.held}s`,
    ),
    ...(report.arrivals?.length
      ? [
          'Bodies: ' +
            report.arrivals
              .map(
                (a) =>
                  `${clock(a.t)} ${safe(a.name)} fetch ${a.fetch} rig ${a.rig} maps ${a.maps} shaders ${a.shaders} (${a.worst} at once)`,
              )
              .join(', '),
        ]
      : []),
  ].join('\n')
}

/** The last run as a curve, with one line per sector and the longest hitches named. */
export function reportMarkup(report: Report) {
  const { stretches } = report
  const from = stretches[0]!.t,
    width = Math.max(1, stretches.at(-1)!.t - from)
  const x = (t: number) => (6 + ((t - from) / width) * 308).toFixed(1),
    y = (fps: number) => (84 - (Math.min(62, fps) / 62) * 76).toFixed(1)
  const before = approach(report)
  const line = (value: (s: Stretch) => number) => stretches.map((s) => x(s.t) + ',' + y(value(s))).join(' ')
  const stairs = stretches.filter((s, i) => i && s.phase !== stretches[i - 1]!.phase)
  const row = (name: string, values: readonly (string | number)[]) =>
    `<tr><th scope="row">${name}</th>${values.map((v) => `<td>${v}</td>`).join('')}</tr>`
  const sectors = compare(stretches)
  return (
    `<svg class="gauge-curve" viewBox="0 0 320 92" role="img" aria-label="Pictures per second through the last run">` +
    [60, 30]
      .map((v) => `<path class="gauge-grid" d="M6 ${y(v)}H314"/><text x="6" y="${Number(y(v)) - 2}">${v}</text>`)
      .join('') +
    stairs.map((s) => `<path class="gauge-stair" d="M${x(s.t)} 6V86"/>`).join('') +
    `<polyline class="gauge-low" points="${line((s) => 1000 / Math.max(1, s.slow))}"/>` +
    `<polyline class="gauge-mean" points="${line((s) => s.fps)}"/></svg>` +
    (report.stage === 5
      ? gateTable(report)
      : `<table class="gauge-table"><thead><tr><th scope="col">Milliseconds per picture</th>` +
        sectors.map((s) => `<th scope="col">${sectorName(report.stage, s.phase)}</th>`).join('') +
        `</tr></thead><tbody>` +
        row(
          'Pictures per second',
          sectors.map((s) => s.fps),
        ) +
        row(
          'Mean p95',
          sectors.map((s) => s.slow),
        ) +
        (sectors.some((s) => s.over !== undefined)
          ? row(
              'Over 17 ms',
              sectors.map((s) => (s.over === undefined ? '–' : s.over + '%')),
            )
          : '') +
        ['Fight', 'Bodies and effects', 'World', 'Panels', 'Drawing', 'Shadows', 'Loading']
          .map((name, i) =>
            row(
              name,
              sectors.map((s) => s.parts[i] ?? 0),
            ),
          )
          .join('') +
        row(
          'The browser itself',
          sectors.map((s) => s.rest),
        ) +
        `</tbody></table>`) +
    gpuTable(report) +
    (before ? `<p class="settings-help">${before}</p>` : '') +
    (report.hitches.length
      ? `<p class="settings-help">Longest stops: ${[...report.hitches]
          .sort((a, b) => b.ms - a.ms)
          .slice(0, 5)
          .map((h) => `${clock(h.t)} · ${Math.round(h.ms)} ms${h.note ? ' (' + safe(h.note) + ')' : ''}`)
          .join(', ')}.</p>`
      : '') +
    (report.trips?.length
      ? `<p class="settings-help">Between sectors: ${report.trips
          .map(
            (t) =>
              `${clock(t.t)} · built in ${Math.round(t.build)} ms, longest stop ${Math.round(t.worst)} ms` +
              (t.held ? `, waited ${t.held} s` : ''),
          )
          .join('; ')}.</p>`
      : '')
  )
}
