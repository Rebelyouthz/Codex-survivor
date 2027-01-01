import { activeGamepad } from './pad.ts'
import { glyph } from './icons.ts'
import type { InputFrame } from './combat.ts'
import { StickView, type Dial } from './stickView.ts'
import { RISE, roam, Thumb, type Box, type Flick, type Vector } from './thumb.ts'

type Action = 'releaseAim' | 'dash' | 'special' | 'reload' | 'swap' | 'rite' | 'relic' | 'call'
type StickSide = 'move' | 'aim'
type AimMode = 'mouse' | 'stick'
type DashIntent = { direction: Vector; power: number }
type PointerAction = { action: Action; dash?: DashIntent; special?: Vector }
type TouchButton = { element: HTMLButtonElement; hold?: 'block' | 'interact' }
type InputSettings = {
  moveDeadzone: number
  aimDeadzone: number
  invertAimX: boolean
  invertAimY: boolean
  swipes: boolean
  buttonSpecial?: boolean
}

/** What the buttons under the thumbs can do just now. */
export type TouchHud = {
  near: boolean
  /** The colour of the chest within reach. Then the hand wears it, and says that it opens something. */
  lid?: string
  weapon: string
  tier: number
  swap: boolean
  special: string
  guard: boolean
  /** Learned at all, and whether it can be done now. */
  dash: boolean
  dashReady: boolean
  flight?: string
  /** There is something to load, and whether now is the moment. */
  reload: boolean
  reloadReady: boolean
}

type Stick = {
  view: StickView
  thumb: Thumb
  pointerId: number | null
  vector: Vector
  /** When it came down, and whether it has steered since: a tap is neither long nor moved. */
  since: number
  moved: boolean
  /** How long it has been let alone, seconds. */
  idle: number
}

const neutral = { x: 0, y: 0 }
const actionKeys: Partial<Record<string, Action>> = {
  Space: 'dash',
  KeyF: 'special',
  KeyR: 'reload',
  Digit1: 'swap',
  Tab: 'swap',
  KeyC: 'rite',
  Digit2: 'rite',
  KeyV: 'relic',
  Digit3: 'relic',
  KeyX: 'call',
  Digit4: 'call',
}
const heldKeys = new Set([
  'KeyX',
  'Digit4',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowLeft',
  'ArrowDown',
  'ArrowRight',
  'KeyE',
  'KeyQ',
  'ShiftLeft',
  'ShiftRight',
])

export function stickVector(x: number, y: number, deadzone: number): Vector {
  const length = Math.hypot(x, y)
  if (length <= deadzone) return { x: 0, y: 0 }
  const scale = (Math.min(length, 1) - deadzone) / (1 - deadzone) / length
  return { x: x * scale, y: y * scale }
}

function createStick(side: StickSide): Stick {
  return {
    view: new StickView(side),
    thumb: new Thumb(),
    pointerId: null,
    vector: neutral,
    since: 0,
    moved: false,
    idle: 0,
  }
}
/** A thumb that rests this short on the glass, milliseconds, has tapped it. */
const TAP = 190
/** Seconds a stick waits where it was left before it goes back to its corner. */
const LINGER = 1.8

function isUiTarget(target: EventTarget | null): boolean {
  return (
    target instanceof Element &&
    Boolean(target.closest('button, a[href], input, select, textarea, [contenteditable], [role="button"]'))
  )
}

function isEditingTarget(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest('input, select, textarea, [contenteditable]'))
}

function capturePointer(element: HTMLElement, pointerId: number): void {
  try {
    element.setPointerCapture?.(pointerId)
  } catch (error) {
    // The global listeners also track a pointer whose capture has already ended.
    if (!(error instanceof DOMException) || error.name !== 'NotFoundError') throw error
  }
}

function releasePointer(element: HTMLElement, pointerId: number): void {
  if (element.hasPointerCapture?.(pointerId)) element.releasePointerCapture(pointerId)
}

export class GameInput {
  private readonly listeners = new AbortController()
  private readonly keys = new Set<string>()
  private readonly actions = new Set<Action>()
  private readonly moveStick = createStick('move')
  private readonly aimStick = createStick('aim')
  private readonly touchControls = document.createElement('div')
  private readonly touchButtons = new Map<number, TouchButton>()
  private readonly pointerActions = new Map<number, PointerAction>()
  private readonly surface: HTMLElement
  private readonly aimAt: (clientX: number, clientY: number) => Vector
  private enabled = false
  private requested = false
  private covered = false
  private hasTouch = false
  private mouse: Vector | null = null
  private mouseButtons = 0
  private holdAimUntil = 0
  private lastAim: Vector = { x: 0, y: -1 }
  private aimMode: AimMode = 'mouse'
  private padButtons: boolean[] | null = null
  private padIndex: number | null = null
  private readonly padBlockedButtons = new Set<number>()
  private padWasAiming = false
  private padAimBlocked = false
  private settings: InputSettings = {
    moveDeadzone: 0.17,
    aimDeadzone: 0.2,
    invertAimX: false,
    invertAimY: false,
    swipes: true,
  }

  constructor(surface: HTMLElement, aimAt: (clientX: number, clientY: number) => Vector) {
    this.surface = surface
    this.aimAt = aimAt
    const signal = this.listeners.signal
    const options = { signal }
    const coarsePointer = window.matchMedia?.('(any-pointer: coarse)')
    this.hasTouch = navigator.maxTouchPoints > 0 || coarsePointer?.matches === true
    coarsePointer?.addEventListener('change', this.onPointerCapability, options)
    window.addEventListener('keydown', this.keyDown, options)
    window.addEventListener('keyup', this.keyUp, options)
    window.addEventListener('pointerdown', this.observePointer, { signal, capture: true })
    window.addEventListener('pointermove', this.pointerMove, { ...options, passive: false })
    window.addEventListener('pointerup', this.pointerEnd, { signal, capture: true })
    window.addEventListener('pointercancel', this.pointerEnd, { signal, capture: true })
    window.addEventListener('blur', this.onBlur, options)
    window.addEventListener('resize', this.onResize, options)
    document.addEventListener('visibilitychange', this.onVisibility, options)
    surface.addEventListener('pointerdown', this.pointerDown, options)
    surface.addEventListener('lostpointercapture', this.lostCapture, options)
    surface.addEventListener('contextmenu', this.onContextMenu, options)
    this.mountTouchControls()
    this.setEnabled(false)
  }

  // A radio story may open and close while the new scene is still loading.
  // Its controls and the arrival cover must release the field independently.
  setEnabled(enabled: boolean): void {
    this.requested = enabled
    this.syncEnabled()
  }

  setCovered(covered: boolean): void {
    this.covered = covered
    this.syncEnabled()
  }

  private syncEnabled(): void {
    const enabled = this.requested && !this.covered
    if (this.enabled !== enabled) {
      this.clear()
      this.enabled = enabled
      // Capture held buttons as the modal closes. A new R3 press before
      // the first simulation frame belongs to the visible finisher.
      if (this.active) this.readPad()
    }
    this.updateTouchControls()
  }

  private get active(): boolean {
    return this.enabled && !document.hidden
  }

  requestReload(): void {
    if (this.active) this.actions.add('reload')
  }

  configure(settings: Partial<InputSettings>): void {
    this.settings = { ...this.settings, ...settings }
    this.settings.moveDeadzone = Math.max(0, Math.min(0.9, this.settings.moveDeadzone))
    this.settings.aimDeadzone = Math.max(0, Math.min(0.9, this.settings.aimDeadzone))
  }

  clear(): void {
    this.holdAimUntil = 0
    this.keys.clear()
    this.actions.clear()
    this.mouseButtons = 0
    this.padButtons = null
    this.padWasAiming = false
    this.padIndex = null
    this.padBlockedButtons.clear()
    this.padAimBlocked = false
    this.pointerActions.clear()
    for (const id of this.touchButtons.keys()) this.releaseTouchButton(id)
    this.releaseStick(this.moveStick)
    this.releaseStick(this.aimStick)
  }

  dispose(): void {
    this.clear()
    this.listeners.abort()
    this.touchControls.remove()
  }

  get campCallHeld() {
    return (
      this.keys.has('KeyX') ||
      this.keys.has('Digit4') ||
      !!this.padButtons?.[10] ||
      !!this.buttons.get('call')?.classList.contains('is-held')
    )
  }
  sample(): InputFrame & { interact: boolean } {
    if (!this.active)
      return { moveX: 0, moveY: 0, aimX: this.lastAim.x, aimY: this.lastAim.y, attack: false, interact: false }
    const pad = this.readPad()
    const keyboard = stickVector(
      Number(this.keys.has('KeyD') || this.keys.has('ArrowRight')) -
        Number(this.keys.has('KeyA') || this.keys.has('ArrowLeft')),
      Number(this.keys.has('KeyS') || this.keys.has('ArrowDown')) -
        Number(this.keys.has('KeyW') || this.keys.has('ArrowUp')),
      0,
    )
    const movement =
      this.moveStick.pointerId !== null ? this.moveStick.vector : keyboard.x || keyboard.y ? keyboard : pad.move
    const touchAiming = this.aimStick.pointerId !== null
    const touchFiring = touchAiming && (this.aimStick.vector.x !== 0 || this.aimStick.vector.y !== 0)
    if (touchAiming) {
      if (touchFiring) this.lastAim = this.aimStick.vector
      this.aimMode = 'stick'
    } else if (pad.aim.x || pad.aim.y) {
      this.lastAim = pad.aim
      this.aimMode = 'stick'
    } else if (this.mouse && this.aimMode === 'mouse') {
      const aim = this.aimAt(this.mouse.x, this.mouse.y)
      if (Number.isFinite(aim.x) && Number.isFinite(aim.y) && Math.hypot(aim.x, aim.y) > 0.001) this.lastAim = aim
    }
    let touchBlock = false
    let touchInteract = false
    for (const { hold } of this.touchButtons.values()) {
      if (hold === 'block') touchBlock = true
      if (hold === 'interact') touchInteract = true
    }
    let dashIntent: DashIntent | undefined
    let specialIntent: Vector | undefined
    for (const { action, dash, special } of this.pointerActions.values()) {
      this.actions.add(action)
      if (dash) dashIntent = dash
      if (special) specialIntent = special
    }
    // Give the thumb time to move from the aim stick to a special or
    // block. Otherwise face the travel direction when exploring one-handed.
    if (touchAiming) this.holdAimUntil = performance.now() + 260
    else if (
      this.moveStick.pointerId !== null &&
      !touchBlock &&
      !this.actions.has('special') &&
      !pad.attack &&
      performance.now() >= this.holdAimUntil &&
      Math.hypot(movement.x, movement.y) > 0.1
    ) {
      this.lastAim = movement
    }
    const frame = {
      moveX: movement.x,
      moveY: movement.y,
      aimX: this.lastAim.x,
      aimY: this.lastAim.y,
      attack: touchAiming ? touchFiring : Boolean(this.mouseButtons & 1) || pad.attack,
      block:
        Boolean(this.mouseButtons & 2) ||
        this.keys.has('KeyQ') ||
        this.keys.has('ShiftLeft') ||
        this.keys.has('ShiftRight') ||
        pad.block ||
        touchBlock,
      interact: this.keys.has('KeyE') || pad.interact || touchInteract,
      dash: this.actions.has('dash'),
      dashX: dashIntent?.direction.x,
      dashY: dashIntent?.direction.y,
      dashPower: dashIntent?.power,
      special: this.actions.has('special'),
      specialX: specialIntent?.x,
      specialY: specialIntent?.y,
      reload: this.actions.has('reload'),
      releaseAim: this.actions.has('releaseAim'),
      swap: this.actions.has('swap'),
      rite: this.actions.has('rite'),
      relic: this.actions.has('relic'),
      call: this.actions.has('call'),
    }
    this.actions.clear()
    this.pointerActions.clear()
    return frame
  }

  private readPad(): { move: Vector; aim: Vector; attack: boolean; block: boolean; interact: boolean } {
    const pad = activeGamepad()
    if (!pad) {
      this.padButtons = null
      this.padWasAiming = false
      this.padIndex = null
      return { move: neutral, aim: neutral, attack: false, block: false, interact: false }
    }
    if (this.padIndex !== pad.index) {
      this.padButtons = null
      this.padWasAiming = false
      this.padIndex = pad.index
      this.padBlockedButtons.clear()
      this.padAimBlocked = false
    }
    const buttons = pad.buttons.map((button) => button.pressed)
    if (this.padButtons) {
      const pressed = (index: number) => buttons[index] && !this.padButtons?.[index]
      if (pressed(4)) this.actions.add('dash')
      if (pressed(2)) this.actions.add('reload')
      if (pressed(3)) this.actions.add('swap')
      if (pressed(5)) this.actions.add('special')
      // A click on the right stick or a press up on the cross; the left stick or down for the relic.
      if (pressed(11) || pressed(12)) this.actions.add('rite')
      if (pressed(10) || pressed(13)) this.actions.add('relic')
      if (pressed(14) || pressed(15)) this.actions.add('call')
    } else {
      for (const index of [0, 6, 7]) if (buttons[index]) this.padBlockedButtons.add(index)
    }
    const moveX = pad.axes[0] ?? 0
    const moveY = pad.axes[1] ?? 0
    const aimX = (pad.axes[2] ?? 0) * (this.settings.invertAimX ? -1 : 1)
    const aimY = (pad.axes[3] ?? 0) * (this.settings.invertAimY ? -1 : 1)
    const aimIsNeutral = Math.hypot(aimX, aimY) <= 0.26
    if (!this.padButtons) this.padAimBlocked = !aimIsNeutral
    if (aimIsNeutral) this.padAimBlocked = false
    this.padButtons = buttons
    const move = stickVector(moveX, moveY, this.settings.moveDeadzone)
    const aim = stickVector(aimX, aimY, this.settings.aimDeadzone)
    const held = (index: number): boolean => {
      if (!buttons[index]) this.padBlockedButtons.delete(index)
      return Boolean(buttons[index]) && !this.padBlockedButtons.has(index)
    }
    const aimed = !this.padAimBlocked && Math.hypot(aim.x, aim.y) > 0.22
    if (this.padWasAiming && !aimed) this.actions.add('releaseAim')
    this.padWasAiming = aimed
    return {
      move,
      aim,
      attack: held(6) || aimed,
      block: held(7),
      interact: held(0),
    }
  }

  private keyDown = (event: KeyboardEvent): void => {
    if (!this.active || isEditingTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return
    if ((event.code === 'Space' || event.code === 'Tab') && isUiTarget(event.target)) return
    const action = actionKeys[event.code]
    if (action) {
      event.preventDefault()
      if (!event.repeat) this.actions.add(action)
    }
    if (heldKeys.has(event.code)) {
      event.preventDefault()
      // A held key that began behind a cover is not a new press.
      if (!event.repeat) this.keys.add(event.code)
    }
  }

  private keyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code)
  }

  private pointerDown = (event: PointerEvent): void => {
    if (!this.active) return
    if (event.pointerType === 'touch') return this.touchDown(event)
    if (event.button !== 0 && event.button !== 2) return
    this.mouse = { x: event.clientX, y: event.clientY }
    this.aimMode = 'mouse'
    this.mouseButtons |= event.button === 0 ? 1 : 2
  }

  private pointerMove = (event: PointerEvent): void => {
    if (!this.active) return
    if (this.moveStick.pointerId === event.pointerId) {
      if (event.cancelable) event.preventDefault()
      this.moveThumb(this.moveStick, 'dash', event)
      return
    }
    if (this.aimStick.pointerId === event.pointerId) {
      if (event.cancelable) event.preventDefault()
      this.moveThumb(this.aimStick, 'special', event)
      return
    }
    if (event.pointerType === 'touch') return
    if (event.target !== this.surface && this.mouseButtons === 0) return
    this.mouse = { x: event.clientX, y: event.clientY }
    this.aimMode = 'mouse'
    this.mouseButtons &= event.buttons
  }

  private pointerEnd = (event: PointerEvent): void => {
    if (event.type === 'pointercancel') this.pointerActions.delete(event.pointerId)
    this.releaseTouchButton(event.pointerId)
    if (this.moveStick.pointerId === event.pointerId) this.releaseStick(this.moveStick)
    if (this.aimStick.pointerId === event.pointerId) {
      // A tap on the aiming stick asks for a reload, and while one runs it is the tap that times it.
      const tapped = !this.aimStick.moved && event.timeStamp - this.aimStick.since < TAP
      if (event.type === 'pointerup' && this.active) this.actions.add(tapped ? 'reload' : 'releaseAim')
      this.releaseStick(this.aimStick)
    }
    if (event.pointerType === 'touch') return
    this.mouseButtons &= event.buttons
  }

  private observePointer = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' && !this.hasTouch) {
      this.hasTouch = true
      this.updateTouchControls()
    }
  }

  private onPointerCapability = (event: MediaQueryListEvent): void => {
    if (event.matches && !this.hasTouch) {
      this.hasTouch = true
      this.updateTouchControls()
    }
  }

  private updateTouchControls(): void {
    this.touchControls.hidden = !this.active || !this.hasTouch
    this.touchControls.classList.toggle('is-active', this.active)
    this.touchControls.classList.toggle('has-touch', this.hasTouch)
    document.body?.classList.toggle('touch-play', this.hasTouch)
  }

  private onContextMenu = (event: MouseEvent): void => {
    if (this.active) event.preventDefault()
  }
  private onBlur = (): void => {
    this.clear()
  }
  private onResize = (): void => {
    this.measureHud()
    for (const stick of [this.moveStick, this.aimStick]) {
      stick.view.settle()
      stick.view.measure()
    }
  }
  private lostCapture = (event: PointerEvent): void => {
    for (const stick of [this.moveStick, this.aimStick]) {
      if (stick.pointerId !== event.pointerId) continue
      this.pointerActions.delete(event.pointerId)
      this.releaseStick(stick)
    }
  }
  private onVisibility = (): void => {
    this.clear()
    this.updateTouchControls()
  }

  private buttons = new Map<string, HTMLButtonElement>()
  button(action: string) {
    return this.buttons.get(action)!
  }
  updateHud(hud: TouchHud) {
    const { weapon, tier } = hud
    const special = this.button('special')
    if (special.dataset.weapon !== weapon) {
      // The badge is the special itself; the chip in its corner names the weapon it comes from.
      special.innerHTML = weapon === 'none' ? '' : '<span class="weapon-chip">' + glyph(weapon) + '</span>'
      special.dataset.weapon = weapon
    }
    // Asked many times a second. Only a change may touch the page: each write makes it style everything again.
    mark(special, 'aria-label', hud.special)
    mark(special, 'data-tier', String(tier))
    const show = (action: string, there: boolean, ready: boolean) => {
      const button = this.button(action)
      if (button.hidden === there) button.hidden = !there
      mark(button, 'data-ready', ready ? 'yes' : 'no')
    }
    show('special', weapon !== 'none', tier > 0)
    show('interact', true, hud.near)
    const hand = this.button('interact')
    if ((hand.dataset.lid ?? '') !== (hud.lid ?? '')) {
      if (hud.lid) hand.dataset.lid = hud.lid
      else delete hand.dataset.lid
      hand.style.setProperty('--flare', hud.lid ?? '')
    }
    show('swap', weapon !== 'none' && hud.swap, hud.swap)
    // Block only appears once Raise Guard is learned in the Defence branch, and Dash once it can be done.
    show('block', hud.guard, weapon !== 'none')
    show('dash', hud.dash, hud.dashReady)
    const dash = this.button('dash')
    if (hud.flight !== dash.dataset.flight) {
      if (hud.flight) dash.dataset.flight = hud.flight
      else delete dash.dataset.flight
      const cue = hud.flight === 'AIR' ? 'Flying' : hud.flight === 'FLY' ? 'Flight ready' : 'Flight in ' + hud.flight
      mark(dash, 'aria-label', hud.flight ? 'Dash · ' + cue : 'Dash')
    }
    show('reload', hud.reload, hud.reloadReady)
  }

  /** Once for each picture: the sticks come after the thumbs, and their rings tell what there is to wait for. */
  present(dt: number, dash: Dial, load: Dial): void {
    if (this.touchControls.hidden) return
    const now = performance.now()
    this.moveStick.view.tell(dash, now)
    this.aimStick.view.tell(load, now)
    this.glide(this.moveStick, this.aimStick, dt)
    this.glide(this.aimStick, this.moveStick, dt)
  }

  private glide(stick: Stick, other: Stick, dt: number) {
    const { thumb, view } = stick
    if (stick.pointerId === null) {
      // The thumb has left for one of the badges, and they stay where it left them. Later all of it goes home.
      const busy = [...this.touchButtons.values()].some(({ element }) => view.actions.contains(element))
      stick.idle = busy ? 0 : stick.idle + dt
      if (stick.idle > LINGER) view.glide(view.rest, dt, 0.16)
      return
    }
    stick.idle = 0
    thumb.follow(dt)
    this.steer(stick)
    const half = view.size / 2
    const box = this.box
    // It may lean a little further out than it rests, and in as far as the other hand leaves room.
    const moving = stick === this.moveStick
    box.left = moving ? view.rest.x - half - 8 : this.aimEdge
    box.right = moving ? this.moveEdge : view.rest.x + half + 8
    box.top = moving ? this.moveTop : this.aimTop
    box.bottom = view.rest.y + half + 8
    view.glide(roam(this.place, thumb.base, view.rest, view.discs, other.view.discs, other.view.stand, box), dt)
  }
  // Read only at touch-down or rotation. The visual clusters stop at the
  // edges of the HUD, while the actual thumb can keep steering and swiping.
  private moveEdge = Infinity
  private aimEdge = 8
  private moveTop = 104
  private aimTop = 104
  private measureHud() {
    this.moveEdge = window.innerWidth - 8
    this.aimEdge = 8
    this.moveTop = this.aimTop = 104
    if (window.innerHeight > 610 || window.innerWidth <= window.innerHeight) return
    const footer = document.querySelector?.('#hud[data-screen="run"] .hud-bottom')?.getBoundingClientRect()
    if (!footer?.width) return
    this.moveEdge = footer.left - 6
    this.aimEdge = footer.right + 4
    const bottom = (selector: string) => document.querySelector(selector)?.getBoundingClientRect().bottom ?? 0
    this.moveTop = Math.max(104, bottom('#echo-track') + 6, bottom('.hud-objective') + 6)
    this.aimTop = Math.max(104, bottom('.hud-score') + 22, bottom('#carry') + 6)
  }

  private readonly place: Vector = { x: 0, y: 0 }
  private readonly box: Box = { left: 0, right: 0, top: 104, bottom: 0 }

  private mountTouchControls(): void {
    this.touchControls.className = 'touch-controls'
    // Each button hangs in the cluster of the hand that reaches it.
    const labels = [
      ['special', 'Special', 'aim'],
      ['block', 'Block', 'aim'],
      ['interact', 'Interact', 'aim'],
      ['dash', 'Dash', 'aim'],
      ['reload', 'Reload', 'aim'],
      ['rite', 'Rite', 'aim'],
      ['swap', 'Swap weapon', 'move'],
      ['relic', 'Relic power', 'move'],
      ['call', 'Call on your companion', 'move'],
    ] as const
    for (const [action, label, side] of labels) {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.action = action
      button.setAttribute('aria-label', label)
      button.hidden = !['special', 'interact', 'swap'].includes(action)
      this.buttons.set(action, button)
      const signal = this.listeners.signal
      button.addEventListener(
        'pointerdown',
        (event) => {
          if (
            button.dataset.ready === 'no' ||
            button.dataset.ready === 'live' ||
            !this.active ||
            (event.pointerType === 'mouse' && event.button !== 0)
          )
            return
          event.preventDefault()
          const hold = action === 'block' || action === 'interact' ? action : undefined
          this.touchButtons.set(event.pointerId, { element: button, hold })
          button.classList.add('is-held')
          if (action !== 'block' && action !== 'interact') this.pointerActions.set(event.pointerId, { action })
          capturePointer(button, event.pointerId)
        },
        { signal },
      )
      button.addEventListener(
        'lostpointercapture',
        (event) => {
          if (this.touchButtons.get(event.pointerId)?.element !== button) return
          this.pointerActions.delete(event.pointerId)
          this.releaseTouchButton(event.pointerId)
        },
        { signal },
      )
      button.addEventListener(
        'click',
        (event) => {
          if (!this.active || event.detail !== 0 || action === 'block' || action === 'interact') return
          this.actions.add(action)
        },
        { signal },
      )
      const { view } = side === 'aim' ? this.aimStick : this.moveStick
      view.actions.append(button)
    }
    this.touchControls.addEventListener('contextmenu', this.onContextMenu, { signal: this.listeners.signal })
    this.touchControls.append(this.moveStick.view.cluster, this.aimStick.view.cluster)
    this.surface.parentElement?.append(this.touchControls)
  }

  /**
   * A thumb on the open glass. In the lower corner of its hand it takes hold of the stick, wherever in that corner
   * it lands. What stands on the page above the picture, buttons and all, is never asked.
   */
  private touchDown(event: PointerEvent): void {
    const { innerWidth: width, innerHeight: height } = window
    const { clientX: x, clientY: y } = event
    this.measureHud()
    this.moveStick.view.measure()
    this.aimStick.view.measure()
    // With one hand to play there is no aiming stick, and the other has the glass almost to itself.
    const alone = !this.aimStick.view.size
    const share = alone ? 0.66 : width > height ? 0.42 : 0.5
    const stick = x < width * share ? this.moveStick : x > width * (1 - share) && !alone ? this.aimStick : undefined
    if (!stick || stick.pointerId !== null) return
    const { view, thumb } = stick
    if (y < Math.max(this.box.top, view.rest.y - RISE - view.size)) return
    if (event.cancelable) event.preventDefault()
    stick.pointerId = event.pointerId
    stick.since = event.timeStamp
    stick.moved = false
    thumb.down(x, y, event.timeStamp, view.size / 2)
    capturePointer(this.surface, event.pointerId)
    view.hold(true)
  }

  private moveThumb(stick: Stick, action: 'dash' | 'special', event: PointerEvent): void {
    const { thumb, view } = stick
    const flick = thumb.move(
      event.clientX,
      event.clientY,
      event.timeStamp,
      window.innerWidth || Infinity,
      window.innerHeight || Infinity,
    )
    this.steer(stick)
    if (!flick || !this.swipes(action)) return
    const { direction } = flick
    view.burst(direction.x, direction.y)
    if (action === 'dash') navigator.vibrate?.(9)
    this.pointerActions.set(
      event.pointerId,
      action === 'dash'
        ? { action, dash: { direction, power: dashPower(flick) } }
        : { action, special: this.turned(direction) },
    )
  }
  private swipes(action: 'dash' | 'special') {
    return this.settings.swipes && (action === 'dash' || !this.settings.buttonSpecial)
  }
  private turned(v: Vector): Vector {
    return { x: v.x * (this.settings.invertAimX ? -1 : 1), y: v.y * (this.settings.invertAimY ? -1 : 1) }
  }

  /** Where the thumb stands in the stick is where she goes, and how the stick leans. */
  private steer(stick: Stick): void {
    const { thumb, view } = stick
    const aim = stick === this.aimStick
    const full = thumb.radius * 0.78
    const seen = stickVector(
      (thumb.at.x - thumb.base.x) / full,
      (thumb.at.y - thumb.base.y) / full,
      aim ? this.settings.aimDeadzone : this.settings.moveDeadzone,
    )
    if (seen.x || seen.y) stick.moved = true
    stick.vector = aim ? this.turned(seen) : seen
    view.steer(seen.x, seen.y, this.swipes(aim ? 'special' : 'dash') ? thumb.strain : 0)
  }

  private releaseTouchButton(pointerId: number): void {
    const binding = this.touchButtons.get(pointerId)
    if (!binding) return
    this.touchButtons.delete(pointerId)
    binding.element.classList.remove('is-held')
    releasePointer(binding.element, pointerId)
  }

  private releaseStick(stick: Stick): void {
    const id = stick.pointerId
    stick.pointerId = null
    stick.vector = neutral
    stick.view.hold(false)
    if (id !== null) releasePointer(this.surface, id)
  }
}

/** A hard swipe throws her further than a lazy one. */
function dashPower({ speed }: Flick) {
  return 0.88 + 0.32 * Math.min(1, Math.max(0, (speed - 0.35) / 1.6))
}

/** Set an attribute only when it says something new. */
function mark(node: HTMLElement, name: string, value: string) {
  if (node.getAttribute(name) !== value) node.setAttribute(name, value)
}
