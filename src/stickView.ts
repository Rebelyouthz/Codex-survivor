import type { Disc, Vector } from './thumb.ts'

/** What a ring around a stick tells: how full it is, and what is left to wait for, seconds. */
export type Dial = {
  share: number
  left: number
  /** Marks in the ring, one for each round when they are few. */
  marks: number
  /** Nothing to tell, full or filling, near empty, or a reload and how it stands. */
  state: 'off' | 'on' | 'low' | 'draw' | 'gold' | 'late' | 'miss' | 'lock'
  /** The golden part of a reload, as shares of the ring. */
  from: number
  to: number
}
export const newDial = (): Dial => ({ share: 1, left: 0, marks: 24, state: 'on', from: 0, to: 0 })

/** The ring is written in steps this fine and no oftener than this, for each write paints it anew. */
const STEPS = 72,
  PAUSE = 32
const calm = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')

const part = (kind: string, name: string) => {
  const node = document.createElement(kind)
  node.className = name
  return node
}

/**
 * One stick with the buttons that belong to it. They hang in one cluster, and the cluster moves as a whole, so that
 * the buttons are always the same way from the thumb. Everything that moves with the thumb is a transform or an
 * opacity. Only the ring is painted, and only while something in it changes.
 */
export class StickView {
  readonly cluster = part('div', 'touch-cluster') as HTMLDivElement
  readonly actions = part('div', 'touch-actions') as HTMLDivElement
  readonly stick = part('div', 'touch-stick') as HTMLDivElement
  private readonly ring = part('i', 'stick-ring')
  private readonly needle = part('i', 'stick-needle')
  private readonly flare = part('i', 'stick-flare')
  private readonly knob = part('span', 'touch-knob')
  private readonly time = part('b', 'stick-time')
  /** Where the page put the middle, and where it stands now. */
  readonly rest: Vector = { x: 0, y: 0 }
  readonly stand: Vector = { x: 0, y: 0 }
  size = 96
  discs: Disc[] = []
  private turn = -1
  private marks = -1
  private band = ''
  private state = ''
  private told = ''
  private written = 0
  private shown = ''

  constructor(side: 'move' | 'aim') {
    this.cluster.dataset.stick = this.stick.dataset.stick = side
    this.stick.setAttribute('role', 'group')
    this.stick.setAttribute('aria-label', side === 'move' ? 'Movement and dash' : 'Aim and fire')
    this.stick.append(this.ring, this.needle, this.flare, this.knob, this.time)
    this.cluster.append(this.stick, this.actions)
  }

  /** Read from the page where everything is. Asked when a thumb lands, never while it moves. */
  measure() {
    const at = this.cluster.getBoundingClientRect()
    const dx = this.stand.x - this.rest.x,
      dy = this.stand.y - this.rest.y
    this.rest.x = at.left - dx
    this.rest.y = at.top - dy
    this.stand.x = at.left
    this.stand.y = at.top
    this.size = this.stick.clientWidth
    this.discs = this.size ? [{ x: 0, y: 0, r: this.size / 2 }] : []
    for (const button of this.actions.children) {
      const box = button.getBoundingClientRect()
      if (!box.width) continue
      this.discs.push({
        x: (box.left + box.right) / 2 - at.left,
        y: (box.top + box.bottom) / 2 - at.top,
        r: box.width / 2,
      })
    }
  }

  /** Back to where the page puts it. */
  settle() {
    this.stand.x = this.rest.x
    this.stand.y = this.rest.y
    this.shown = this.cluster.style.transform = ''
  }

  /** Move towards a place on the glass, seconds. */
  glide(to: Vector, dt: number, weight = 0.035) {
    const dx = to.x - this.stand.x,
      dy = to.y - this.stand.y
    if (Math.abs(dx) + Math.abs(dy) < 0.05) return
    const k = 1 - Math.exp(-dt / weight)
    this.stand.x += dx * k
    this.stand.y += dy * k
    const shift = `translate3d(${(this.stand.x - this.rest.x).toFixed(1)}px,${(this.stand.y - this.rest.y).toFixed(1)}px,0)`
    if (shift !== this.shown) this.shown = this.cluster.style.transform = shift
  }

  /** The knob leans towards the thumb and the whole stick leans with it. `strain` is how near a swipe is. */
  steer(x: number, y: number, strain: number) {
    const reach = this.size * 0.36
    this.knob.style.transform = `translate3d(${(x * reach).toFixed(1)}px,${(y * reach).toFixed(1)}px,0)`
    this.stick.style.transform = calm?.matches
      ? ''
      : `perspective(420px) rotateX(${(-y * 11).toFixed(1)}deg) rotateY(${(x * 11).toFixed(1)}deg)`
    const light = strain > 0 ? (0.25 + 0.75 * strain).toFixed(2) : '0'
    if (light !== '0' || this.flare.style.opacity !== '0') {
      this.flare.style.opacity = light
      if (light !== '0') this.flare.style.transform = `rotate(${Math.atan2(x, -y).toFixed(2)}rad)`
    }
  }

  hold(held: boolean) {
    this.cluster.classList.toggle('is-held', held)
    if (held) return
    this.knob.style.transform = this.stick.style.transform = ''
    this.flare.style.opacity = '0'
  }

  /** A swipe went off: its light leaves the rim. */
  burst(x: number, y: number) {
    const turn = `rotate(${Math.atan2(x, -y).toFixed(2)}rad)`
    this.flare.animate?.(
      [
        { opacity: 1, transform: turn + ' scale(1)' },
        { opacity: 0, transform: turn + (calm?.matches ? ' scale(1)' : ' scale(1.5)') },
      ],
      { duration: 340, easing: 'cubic-bezier(.1,.7,.3,1)' },
    )
  }

  tell(dial: Dial, now: number) {
    if (dial.state !== this.state) {
      const back = this.turn >= 0 && this.turn < STEPS && dial.share >= 1 && dial.state === 'on'
      this.stick.dataset.dial = this.state = dial.state
      if (back) this.ready()
    }
    if (dial.marks !== this.marks) {
      this.marks = dial.marks
      this.ring.style.setProperty('--mark', (360 / dial.marks).toFixed(3) + 'deg')
    }
    const loading = dial.to > 0
    const band = loading ? dial.from.toFixed(3) + '/' + dial.to.toFixed(3) : ''
    if (band !== this.band) {
      this.band = band
      this.ring.style.setProperty('--from', (dial.from * 360).toFixed(1) + 'deg')
      this.ring.style.setProperty('--to', (dial.to * 360).toFixed(1) + 'deg')
      this.needle.style.opacity = loading ? '1' : '0'
    }
    // The needle of a reload is what the eye times the lift by, so it turns in every picture.
    if (loading) this.needle.style.transform = `rotate(${(dial.share * 360).toFixed(1)}deg)`
    const turn = Math.round(dial.share * STEPS)
    if (turn !== this.turn && (now - this.written >= PAUSE || turn === STEPS || !turn)) {
      if (turn === STEPS && this.turn >= 0 && dial.state === 'on') this.ready()
      this.turn = turn
      this.written = now
      this.ring.style.setProperty('--turn', (turn * 360) / STEPS + 'deg')
    }
    const told = dial.left > 0.04 ? dial.left.toFixed(1) : ''
    if (told !== this.told) {
      if (!told !== !this.told) this.time.style.opacity = told ? '1' : '0'
      // The last number stays while the plate fades.
      if (told) this.time.textContent = told
      this.told = told
    }
  }

  /** Full again: one breath of light around the rim. */
  private ready() {
    this.ring.animate?.([{ opacity: 1 }, { opacity: 0.35, offset: 0.25 }, { opacity: 1 }], 260)
  }
}
