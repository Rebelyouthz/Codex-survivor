import { benchBackdrop } from './benchBackdrop.ts'
import type { Actors } from './actors.ts'
import type { CircuitRanks } from './clinic.ts'
import type { HeldWeapon, Inspection } from './inspect.ts'
import type { Knock } from './mount.ts'
import type { Outfit } from './outfit.ts'
import type { Showpiece, Shot } from './showpiece.ts'

/**
 * The fitting room is the camp itself. The panel leaves a window open, and through it stands the real thing beside
 * the fire: the weapon with its parts, or Liv in what she would be wearing. The hand on the window turns it.
 */
type Props = {
  showpiece: Showpiece
  piece: Inspection
  body: Inspection
  actors: Actors
  panel: HTMLElement
  /** Back into what she really wears. */
  undress: () => void
  still: () => boolean
  /** The capsule stands between the lens and the fire. */
  aside: (away: boolean) => void
  jolt: (force: number) => void
  sound: (key: string, knock: Knock) => void
}
const SPOT = { x: 0, z: 3.3 }
/** The weapon is seen from a little to the side, so the fire lights it but does not stand behind it. */
const ASIDE = -0.42
/** The metal of a part that hits its place. */
const SPARK = '#ffd48a'

export class FittingRoom {
  private readonly bench = benchBackdrop()
  private readonly props: Props
  private mode: '' | 'piece' | 'body' = ''
  private canvas?: HTMLCanvasElement
  private focus = 0
  private weapon?: HeldWeapon
  private tint = SPARK
  private readonly at = { x: SPOT.x, y: 1.3, z: SPOT.z }
  private readonly clear: [number, number] = [1, 1]
  private readonly shots: Record<'piece' | 'body', Shot>

  constructor(props: Props) {
    this.props = props
    props.piece.stage.add(this.bench.mat)
    const shot = (from: number, lens: number, pitch: number, frame: Shot['frame']): Shot => ({
      at: this.at,
      from,
      pitch,
      lens,
      frame,
      clear: this.clear,
    })
    this.shots = {
      piece: shot(ASIDE, 28, 0.1, (width, height) => {
        const { extent, width: long, zoom, near } = props.piece
        return this.window(width, height, zoom * near, (w, h) => Math.min((w * 0.43) / long, (h * 0.255) / extent))
      }),
      body: shot(0, 30, 0.09, (width, height) =>
        this.window(width, height, props.body.zoom, (w, h) => {
          const full = Math.min(h * .43, w * .78)
          const portrait = Math.min(h * .62, w / (this.weapon?.span ?? 1.23))
          return full + (portrait - full) * this.focus
        }),
      ),
    }
    props.piece.knock = (key, knock, at) => {
      const [, force] = knock
      props.sound(key, knock)
      // Thread and cord throw nothing. What is driven home does.
      if (props.still() || force < 0.12) return
      const home = force >= 0.6
      props.showpiece.spark(at, home ? this.tint : SPARK, 0.2 + force * 0.5)
      if (home) props.showpiece.spark(at, SPARK, force * 0.55)
      if (home) props.jolt(0.1 * force)
    }
  }

  /** Where the window is this moment, and how many pixels a metre gets in it. */
  private window(width: number, height: number, zoom: number, fit: (width: number, height: number) => number) {
    const box = this.canvas?.isConnected ? this.canvas.getBoundingClientRect() : this.last
    this.last = box
    if (this.mode === 'piece') this.bench.frame(box.left, box.top, box.width, box.height, width, height)
    const scale = Math.max(20, fit(box.width, box.height)) * zoom
    this.clear[0] = (box.width * 0.62) / scale
    this.clear[1] = (box.height * 0.72) / scale
    return { scale, x: (box.left + box.width / 2) / width, y: (box.top + box.height / 2) / height }
  }
  private last = { left: 0, top: 0, width: 300, height: 300 }

  /** The weapon that was just set stands by the fire. */
  piece(canvas: HTMLCanvasElement, tint: string) {
    const { actors, piece } = this.props
    actors.previewWeapon()
    this.weapon = undefined
    this.focus = 0
    this.at.x = SPOT.x
    this.at.z = SPOT.z
    this.tint = tint
    this.at.y = 1.34
    piece.stage.position.set(this.at.x, this.at.y, this.at.z)
    piece.stage.rotation.y = ASIDE
    actors.stand.x = SPOT.x - 1.5
    actors.stand.y = SPOT.z - 1.7
    actors.stand.yaw = Math.atan2(1.5, 1.7)
    actors.stand.armed = false
    this.enter('piece', canvas)
  }
  body(canvas: HTMLCanvasElement, worn: Outfit, ranks: CircuitRanks, held?: HeldWeapon) {
    const { actors, body } = this.props
    body.live = true
    body.watch(canvas, held)
    actors.previewWeapon(held ?? null)
    this.weapon = held
    actors.dress(worn, ranks)
    actors.stand.x = SPOT.x
    actors.stand.y = SPOT.z
    actors.stand.armed = true
    this.enter('body', canvas)
  }
  private enter(mode: 'piece' | 'body', canvas: HTMLCanvasElement) {
    const { showpiece, panel, piece, still, undress } = this.props
    if (this.mode === 'body' && mode !== 'body') undress()
    if (mode === 'body') piece.clear()
    this.mode = mode
    this.canvas = canvas
    panel.classList.add('live')
    document.body.classList.add('fitting')
    this.props.aside(true)
    showpiece.hold(this.shots[mode], still())
  }

  /** Once a frame, before the camera is placed. */
  step(now: number, dt: number) {
    if (!this.mode) return
    const { actors, piece, body, panel } = this.props
    if (!this.canvas!.isConnected || panel.hidden) return this.leave()
    const { stand } = actors
    if (this.mode === 'piece') return piece.animate(now, dt, this.props.still())
    const walks = this.canvas!.dataset.walk === 'yes' ? 1 : 0
    stand.stride += (walks - stand.stride) * Math.min(1, dt * 8)
    const ease = this.props.still() ? 1 : 1 - Math.exp(-dt * 11)
    this.focus += (Number(!!this.weapon) - this.focus) * ease
    const blade = this.weapon?.id === 'katana'
    const yaw = body.angle - .2 + (blade ? .37 : -.03) * this.focus
    stand.yaw = yaw
    // Keep the focus halfway between Liv and the prop, including while
    // turning the model. The same controls still zoom on an outfit or face.
    const side = this.weapon?.side ?? 0
    this.at.x = SPOT.x + (side * Math.cos(yaw) + .27 * Math.sin(yaw)) * this.focus
    this.at.z = SPOT.z + (.27 * Math.cos(yaw) - side * Math.sin(yaw)) * this.focus
    this.at.y = 1 + .31 * this.focus + .62 * (1 - this.focus) * Math.max(0, 1 - 1 / body.zoom)
  }
  leave() {
    const { showpiece, actors, piece, body, panel, undress } = this.props
    if (this.mode === 'body') undress()
    actors.previewWeapon()
    this.weapon = undefined
    this.focus = 0
    this.mode = ''
    this.canvas = undefined
    piece.clear()
    body.clear()
    actors.stand.stride = 0
    actors.stand.armed = false
    panel.classList.remove('live')
    document.body.classList.remove('fitting')
    this.props.aside(false)
    showpiece.release()
  }
}
