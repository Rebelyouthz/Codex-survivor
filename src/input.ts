import { activeGamepad } from './pad.ts'
import { glyph } from './icons.ts'
import type { InputFrame } from './combat.ts'

type Vector = { x: number; y: number }
type Action = 'releaseAim' | 'dash' | 'special' | 'reload' | 'swap' | 'rite' | 'relic' | 'call'
type StickSide = 'move' | 'aim'
type AimMode = 'mouse' | 'stick'
type Swipe = { center: Vector; radius: number; armed: boolean; started: number }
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

type Stick = {
  element: HTMLDivElement
  knob: HTMLElement
  gate: HTMLElement
  pointerId: number | null
  origin: Vector
  vector: Vector
  swipe: Swipe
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

// CSS reference length. At the screen edge leave a small margin so the
// outside thumb can cross the gate without leaving the touch surface.
const margin = (96 * 1.5) / 2.54
function limitGate(radius: number, room: number) {
  return Math.max(radius + 4, Math.min(radius + margin, room - 6))
}
function newSwipe(): Swipe {
  return { center: neutral, radius: 0, armed: true, started: 0 }
}
export function swipeProgress(center: Vector, radius: number, x: number, y: number, width: number, height: number) {
  const dx = x - center.x,
    dy = y - center.y
  const gateX = limitGate(radius, dx < 0 ? center.x : width - center.x)
  const gateY = limitGate(radius, dy < 0 ? center.y : height - center.y)
  return Math.max(Math.abs(dx) / gateX, Math.abs(dy) / gateY)
}

function createStick(side: StickSide): Stick {
  const element = document.createElement('div')
  element.className = 'touch-stick'
  element.dataset.stick = side
  element.setAttribute('role', 'group')
  element.setAttribute('aria-label', side === 'move' ? 'Movement and dash' : 'Aim and fire')
  const knob = document.createElement('span')
  knob.className = 'touch-knob'
  const guide = document.createElement('i')
  guide.className = 'swipe-gate'
  element.append(knob, guide)
  return { element, knob, gate: guide, pointerId: null, origin: neutral, vector: neutral, swipe: newSwipe() }
}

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
    document.addEventListener('visibilitychange', this.onVisibility, options)
    surface.addEventListener('pointerdown', this.pointerDown, options)
    surface.addEventListener('contextmenu', this.onContextMenu, options)
    this.mountTouchControls()
    this.setEnabled(false)
  }

  setEnabled(enabled: boolean): void {
    if (this.enabled !== enabled) this.clear()
    this.enabled = enabled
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
    this.moveStick.swipe = newSwipe()
    this.aimStick.swipe = newSwipe()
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
      this.keys.add(event.code)
    }
  }

  private keyUp = (event: KeyboardEvent): void => {
    this.keys.delete(event.code)
  }

  private pointerDown = (event: PointerEvent): void => {
    if (!this.active || event.pointerType === 'touch' || (event.button !== 0 && event.button !== 2)) return
    this.mouse = { x: event.clientX, y: event.clientY }
    this.aimMode = 'mouse'
    this.mouseButtons |= event.button === 0 ? 1 : 2
  }

  private pointerMove = (event: PointerEvent): void => {
    if (!this.active) return
    if (this.moveStick.pointerId === event.pointerId) {
      if (event.cancelable) event.preventDefault()
      this.moveTouchStick(this.moveStick, 'dash', event)
      return
    }
    if (this.aimStick.pointerId === event.pointerId) {
      if (event.cancelable) event.preventDefault()
      this.moveTouchStick(this.aimStick, 'special', event)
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
      if (event.type === 'pointerup' && this.active) this.actions.add('releaseAim')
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
  private onVisibility = (): void => {
    this.clear()
    this.updateTouchControls()
  }

  private buttons = new Map<string, HTMLButtonElement>()
  button(action: string) {
    return this.buttons.get(action)!
  }
  updateHud(
    near: boolean,
    weapon: string,
    tier: number,
    swap: boolean,
    dash: number,
    ready: number,
    label: string,
    guard = false,
  ) {
    const buttons = this.buttons
    const special = buttons.get('special')!
    if (special.dataset.weapon !== weapon) {
      // The badge is the special itself; the chip in its corner names the weapon it comes from.
      special.innerHTML = weapon === 'none' ? '' : '<span class="weapon-chip">' + glyph(weapon) + '</span>'
      special.dataset.weapon = weapon
    }
    // Asked many times a second. Only a change may touch the page: each write makes it style everything again.
    mark(special, 'aria-label', label)
    mark(special, 'data-tier', String(tier))
    mark(special, 'data-ready', tier ? 'yes' : 'no')
    mark(buttons.get('interact')!, 'data-ready', near ? 'yes' : 'no')
    mark(buttons.get('swap')!, 'data-ready', swap ? 'yes' : 'no')
    const block = buttons.get('block')!
    // Block only appears once Raise Guard is learned in the Defence branch.
    if (block.hidden === guard) block.hidden = !guard
    mark(block, 'data-ready', weapon === 'none' ? 'no' : 'yes')
    // The ring has a notch every fifteen degrees, and nobody sees it turn faster than fifteen times a second.
    const dashTurn = Math.round(dash * 24) * 15,
      readyTurn = Math.round(ready * 24) * 15
    if ((dashTurn === this.dashTurn && readyTurn === this.readyTurn) || performance.now() - this.turned < 66) return
    this.turned = performance.now()
    if (dashTurn !== this.dashTurn)
      this.moveStick.element.style.setProperty('--ready', (this.dashTurn = dashTurn) + 'deg')
    if (readyTurn !== this.readyTurn)
      this.aimStick.element.style.setProperty('--ready', (this.readyTurn = readyTurn) + 'deg')
  }
  private dashTurn = -1
  private turned = 0
  private readyTurn = -1

  private mountTouchControls(): void {
    this.touchControls.className = 'touch-controls'
    const actions = document.createElement('div')
    actions.className = 'touch-actions'
    // Dash has no button: flick the move stick past its rim.
    const labels = [
      ['special', 'Special'],
      ['block', 'Block'],
      ['interact', 'Interact'],
      ['swap', 'Swap weapon'],
      ['rite', 'Rite'],
      ['relic', 'Relic power'],
      ['call', 'Call on your companion'],
    ] as const
    for (const [action, label] of labels) {
      const button = document.createElement('button')
      button.type = 'button'
      button.dataset.action = action
      button.setAttribute('aria-label', label)
      if (action === 'block' || action === 'rite' || action === 'relic' || action === 'call') button.hidden = true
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
      actions.append(button)
    }
    this.bindStick(this.moveStick)
    this.bindStick(this.aimStick)
    this.touchControls.addEventListener('contextmenu', this.onContextMenu, { signal: this.listeners.signal })
    this.touchControls.append(this.moveStick.element, actions, this.aimStick.element)
    this.surface.parentElement?.append(this.touchControls)
  }

  private bindStick(stick: Stick): void {
    const signal = this.listeners.signal
    stick.element.addEventListener(
      'pointerdown',
      (event) => {
        if (!this.active || stick.pointerId !== null || event.pointerType === 'mouse') return
        event.preventDefault()
        stick.pointerId = event.pointerId
        stick.origin = { x: event.clientX, y: event.clientY }
        const box = stick.element.getBoundingClientRect?.()
        stick.swipe = {
          center: box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : stick.origin,
          radius: (box?.width ?? stick.element.clientWidth) / 2,
          armed: true,
          started: event.timeStamp,
        }
        const { center, radius } = stick.swipe
        const rect = stick.element.style
        for (const [side, room] of [
          ['left', center.x],
          ['right', window.innerWidth - center.x],
          ['top', center.y],
          ['bottom', window.innerHeight - center.y],
        ] as const)
          rect.setProperty('--gate-' + side, radius - limitGate(radius, room) - stick.element.clientLeft + 'px')
        capturePointer(stick.element, event.pointerId)
        stick.element.classList.add('is-held')
      },
      { signal },
    )
    stick.element.addEventListener(
      'lostpointercapture',
      (event) => {
        if (stick.pointerId !== event.pointerId) return
        this.pointerActions.delete(event.pointerId)
        this.releaseStick(stick)
      },
      { signal },
    )
  }

  private moveTouchStick(stick: Stick, action: 'dash' | 'special', event: PointerEvent): void {
    const radius = Math.max(28, stick.element.clientWidth * 0.39)
    const x = (event.clientX - stick.origin.x) / radius
    const y = (event.clientY - stick.origin.y) / radius
    const aim = action === 'special'
    const visual = stickVector(x, y, aim ? this.settings.aimDeadzone : this.settings.moveDeadzone)
    const invertX = aim && this.settings.invertAimX ? -1 : 1
    const invertY = aim && this.settings.invertAimY ? -1 : 1
    stick.vector = { x: visual.x * invertX, y: visual.y * invertY }
    // Straight on the knob: a variable on the ring would restyle everything inside it, sixty times a second.
    stick.knob.style.transform = `translate(${(visual.x * radius).toFixed(1)}px,${(visual.y * radius).toFixed(1)}px)`
    const swipe = stick.swipe
    const travel = swipeProgress(
      swipe.center,
      swipe.radius,
      event.clientX,
      event.clientY,
      window.innerWidth || Infinity,
      window.innerHeight || Infinity,
    )
    const enabled = this.settings.swipes && (!aim || !this.settings.buttonSpecial)
    const gate = enabled ? Math.min(0.6, Math.max(0, (Math.min(1, travel) - 0.38) * 0.94)).toFixed(2) : '0'
    if (stick.gate.style.opacity !== gate) stick.gate.style.opacity = gate
    if (!enabled) return
    if (
      Math.max(Math.abs(event.clientX - swipe.center.x), Math.abs(event.clientY - swipe.center.y)) <
      swipe.radius * 0.85
    ) {
      swipe.armed = true
      swipe.started = event.timeStamp
    }
    if (!swipe.armed || travel < 1) return
    swipe.armed = false
    const length = Math.hypot(x, y)
    if (!length) return
    const direction = { x: (x * invertX) / length, y: (y * invertY) / length }
    const pending: PointerAction = { action }
    if (aim) pending.special = direction
    else {
      const speed = 1 - Math.min(1, Math.max(0, event.timeStamp - swipe.started) / 240)
      pending.dash = { direction, power: 0.88 + 0.19 * speed + 0.2 * Math.min(1, travel - 1) }
    }
    this.pointerActions.set(event.pointerId, pending)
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
    stick.swipe = newSwipe()
    stick.element.classList.remove('is-held')
    stick.knob.style.transform = 'none'
    stick.gate.style.opacity = '0'
    if (id !== null) releasePointer(stick.element, id)
  }
}

/** Set an attribute only when it says something new. */
function mark(node: HTMLElement, name: string, value: string) {
  if (node.getAttribute(name) !== value) node.setAttribute(name, value)
}
