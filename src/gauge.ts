/**
 * Measures a run on the player's own device. No machine here behaves like a warm phone, so the game keeps its
 * own notes: how long each picture took, which part of the game it went to, and what happened just before a hitch.
 * It costs a handful of clock readings per frame and allocates nothing while a run is on.
 */
export const PARTS = ['fight', 'bodies', 'world', 'panels', 'drawing'] as const
export type Part = (typeof PARTS)[number]

/** One stretch of ten seconds. */
export type Stretch = {
  t: number
  phase: number
  level: number
  fps: number
  /** Nineteen pictures in twenty were quicker than this, in milliseconds. */
  slow: number
  worst: number
  parts: number[]
  /** What the browser itself needed beside the game: compositing, sound, memory, waiting for the screen. */
  rest: number
  foes: number
  shots: number
  drops: number
  calls: number
  sharp: number
}
export type Hitch = { t: number; ms: number; part: Part | 'browser'; note: string }
export type Report = { at: string; stage: number; endless: boolean; stretches: Stretch[]; hitches: Hitch[] }
export type Scene = Pick<Stretch, 't' | 'phase' | 'level' | 'foes' | 'shots' | 'drops' | 'calls' | 'sharp'>

const SPAN = 10_000,
  ROOM = 90,
  HITCHES = 12,
  /** A pause longer than this is a hidden tab or a screen that stopped the game, not a slow picture. */
  PAUSE = 700,
  HITCH = 45

export class Gauge {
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
  /** Numbers for the line on screen, renewed twice a second. */
  readonly live = { fps: 0, ms: 0, work: 0 }
  private readonly recent = { frames: 0, ms: 0, work: 0 }

  reset() {
    this.stretches = []
    this.hitches = []
    this.count = this.span = this.worst = 0
    this.sums.fill(0)
    this.last = 0
  }
  /** Something heavy is about to happen. A hitch right after it carries its name. */
  note(what: string, at = performance.now()) {
    this.noted = what
    this.notedAt = at
  }
  begin(at: number) {
    this.mark = at
    this.now.fill(0)
  }
  /** Everything since the last call belongs to `part`. */
  to(part: Part, at: number) {
    this.now[PARTS.indexOf(part)] += at - this.mark
    this.mark = at
  }
  /** Close a frame. `playing` is false behind menus and stairs, whose pace says nothing about the fight. */
  end(stamp: number, playing: boolean, scene: () => Scene): boolean {
    const ms = stamp - this.last
    const fresh = this.last > 0
    this.last = stamp
    if (!fresh || ms <= 0 || ms > PAUSE) return false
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
    let renewed = false
    if (recent.ms > 500) {
      live.ms = recent.ms / recent.frames
      live.fps = 1000 / live.ms
      live.work = recent.work / recent.frames
      recent.frames = recent.ms = recent.work = 0
      renewed = true
    }
    if (!playing) return renewed
    if (this.count < this.times.length) this.times[this.count++] = ms
    this.span += ms
    this.worst = Math.max(this.worst, ms)
    for (let i = 0; i < this.sums.length; i++) this.sums[i] += this.now[i]!
    if (ms > HITCH) this.remember(ms, work, PARTS[most]!, stamp, scene)
    if (this.span >= SPAN) this.close(scene())
    return renewed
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
  private close(scene: Scene) {
    const n = this.count
    const sorted = this.times.subarray(0, n).sort()
    const parts = Array.from(this.sums, (sum) => tenth(sum / n))
    const mean = this.span / n
    this.stretches.push({
      ...scene,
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
    return {
      phase,
      fps: tenth(mean(own.map((s) => s.fps))),
      slow: tenth(mean(own.map((s) => s.slow))),
      parts: PARTS.map((_, i) => tenth(mean(own.map((s) => s.parts[i] ?? 0)))),
      rest: tenth(mean(own.map((s) => s.rest))),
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
    return stretches.length ? { ...saved, stretches } : undefined
  } catch {
    return
  }
}

const clock = (t: number) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
const safe = (text: unknown) => String(text).replace(/[^\w .:+·-]/g, '')

/** Plain text for the clipboard. It holds times and counts, nothing about the player. */
export function reportText(report: Report) {
  const rows = report.stretches.map(
    (s) =>
      `${clock(s.t)} s${s.phase} lv${s.level} ${s.fps}fps p95 ${s.slow} max ${s.worst} | ` +
      PARTS.map((part, i) => part + ' ' + (s.parts[i] ?? 0)).join(' ') +
      ` browser ${s.rest} | foes ${s.foes} shots ${s.shots} drops ${s.drops} calls ${s.calls} x${s.sharp}`,
  )
  return [
    `Zero Point performance · map ${report.stage}${report.endless ? ' endless' : ''}`,
    ...rows,
    'Longest: ' + report.hitches.map((h) => `${clock(h.t)} ${h.ms}ms ${h.part} ${h.note}`.trim()).join(', '),
  ].join('\n')
}

/** The last run as a curve, with one line per sector and the longest hitches named. */
export function reportMarkup(report: Report) {
  const { stretches } = report
  const from = stretches[0]!.t,
    width = Math.max(1, stretches.at(-1)!.t - from)
  const x = (t: number) => (6 + ((t - from) / width) * 308).toFixed(1),
    y = (fps: number) => (84 - (Math.min(62, fps) / 62) * 76).toFixed(1)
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
    `<table class="gauge-table"><thead><tr><th scope="col">Milliseconds per picture</th>` +
    sectors.map((s) => `<th scope="col">Sector ${s.phase}</th>`).join('') +
    `</tr></thead><tbody>` +
    row(
      'Pictures per second',
      sectors.map((s) => s.fps),
    ) +
    row(
      'Slowest one in twenty',
      sectors.map((s) => s.slow),
    ) +
    ['Fight', 'Bodies and effects', 'World', 'Panels', 'Drawing']
      .map((name, i) =>
        row(
          name,
          sectors.map((s) => s.parts[i]!),
        ),
      )
      .join('') +
    row(
      'The browser itself',
      sectors.map((s) => s.rest),
    ) +
    `</tbody></table>` +
    (report.hitches.length
      ? `<p class="settings-help">Longest stops: ${[...report.hitches]
          .sort((a, b) => b.ms - a.ms)
          .slice(0, 5)
          .map((h) => `${clock(h.t)} · ${Math.round(h.ms)} ms${h.note ? ' (' + safe(h.note) + ')' : ''}`)
          .join(', ')}.</p>`
      : '')
  )
}
