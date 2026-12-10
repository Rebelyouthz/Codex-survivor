import type { InputFrame } from './combat.ts';

type Vector = { x: number; y: number };
type Action = 'dash' | 'special' | 'reload' | 'swap';
type StickSide = 'move' | 'aim';
type AimMode = 'mouse' | 'stick';
type Swipe = { from: number; started: number; armed: boolean };
type DashIntent = { direction: Vector; power: number };
type InputSettings = {
  moveDeadzone: number;
  aimDeadzone: number;
  invertAimX: boolean;
  invertAimY: boolean;
  swipes: boolean;
};

type Stick = {
  element: HTMLDivElement;
  pointerId: number | null;
  origin: Vector;
  vector: Vector;
  swipe: Swipe;
};

const neutral = { x: 0, y: 0 };
const actionKeys: Partial<Record<string, Action>> = {
  Space: 'dash', KeyF: 'special', KeyR: 'reload', Digit1: 'swap', Tab: 'swap',
};
const heldKeys = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight',
  'KeyE', 'KeyQ', 'ShiftLeft', 'ShiftRight',
]);

export function stickVector(x: number, y: number, deadzone: number): Vector {
  const length = Math.hypot(x, y);
  if (length <= deadzone) return { x: 0, y: 0 };
  const scale = (Math.min(length, 1) - deadzone) / (1 - deadzone) / length;
  return { x: x * scale, y: y * scale };
}

export function isSwipe(from: number, to: number, elapsed: number): boolean {
  return from <= 0.26 && to >= 0.86 && elapsed >= 0 && elapsed <= 145;
}

function newSwipe(): Swipe {
  return { from: 0, started: 0, armed: true };
}

function advanceSwipe(state: Swipe, distance: number, now: number): boolean {
  if (distance <= 0.26) {
    state.from = distance;
    state.started = 0;
    state.armed = true;
    return false;
  }
  if (!state.armed) return false;
  if (!state.started) state.started = now;
  if (now - state.started > 145) {
    state.armed = false;
    return false;
  }
  if (!isSwipe(state.from, distance, now - state.started)) return false;
  state.armed = false;
  return true;
}

function createStick(side: StickSide): Stick {
  const element = document.createElement('div');
  element.className = 'touch-stick';
  element.dataset.stick = side;
  element.setAttribute('role', 'group');
  element.setAttribute('aria-label', side === 'move' ? 'Rörelse och dash' : 'Sikta och skjut');
  const knob = document.createElement('span');
  knob.className = 'touch-knob';
  element.append(knob);
  return { element, pointerId: null, origin: neutral, vector: neutral, swipe: newSwipe() };
}

function isUiTarget(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest('button, a[href], input, select, textarea, [contenteditable], [role="button"]'));
}

function isEditingTarget(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest('input, select, textarea, [contenteditable]'));
}

function capturePointer(element: HTMLElement, pointerId: number): void {
  try {
    element.setPointerCapture?.(pointerId);
  } catch (error) {
    // The global listeners also track a pointer whose capture has already ended.
    if (!(error instanceof DOMException) || error.name !== 'NotFoundError') throw error;
  }
}

export class GameInput {
  private readonly listeners = new AbortController();
  private readonly keys = new Set<string>();
  private readonly actions = new Set<Action>();
  private readonly moveStick = createStick('move');
  private readonly aimStick = createStick('aim');
  private readonly touchControls = document.createElement('div');
  private readonly touchHeld = new Map<number, 'block' | 'interact'>();
  private readonly surface: HTMLElement;
  private readonly aimAt: (clientX: number, clientY: number) => Vector;
  private enabled = false;
  private hasTouch = false;
  private mouse: Vector | null = null;
  private mouseButtons = 0;
  private lastAim: Vector = { x: 0, y: -1 };
  private aimMode: AimMode = 'mouse';
  private dashIntent: DashIntent | null = null;
  private specialIntent: Vector | null = null;
  private padButtons: boolean[] | null = null;
  private padIndex: number | null = null;
  private padMoveSwipe = newSwipe();
  private padAimSwipe = newSwipe();
  private settings: InputSettings = { moveDeadzone: 0.17, aimDeadzone: 0.2, invertAimX: false, invertAimY: false, swipes: true };

  constructor(surface: HTMLElement, aimAt: (clientX: number, clientY: number) => Vector) {
    this.surface = surface;
    this.aimAt = aimAt;
    const signal = this.listeners.signal;
    const options = { signal };
    const coarsePointer = window.matchMedia?.('(any-pointer: coarse)');
    this.hasTouch = navigator.maxTouchPoints > 0 || coarsePointer?.matches === true;
    coarsePointer?.addEventListener('change', this.onPointerCapability, options);
    window.addEventListener('keydown', this.keyDown, options);
    window.addEventListener('keyup', this.keyUp, options);
    window.addEventListener('pointerdown', this.observePointer, { signal, capture: true });
    window.addEventListener('pointermove', this.pointerMove, options);
    window.addEventListener('pointerup', this.pointerUp, options);
    window.addEventListener('pointercancel', this.pointerUp, options);
    window.addEventListener('blur', this.onBlur, options);
    document.addEventListener('visibilitychange', this.onVisibility, options);
    surface.addEventListener('pointerdown', this.pointerDown, options);
    surface.addEventListener('contextmenu', this.onContextMenu, options);
    this.mountTouchControls();
    this.setEnabled(false);
  }

  setEnabled(enabled: boolean): void {
    if (this.enabled !== enabled) this.clear();
    this.enabled = enabled;
    this.updateTouchControls();
  }

  configure(settings: Partial<InputSettings>): void {
    this.settings = { ...this.settings, ...settings };
    this.settings.moveDeadzone = Math.max(0, Math.min(0.9, this.settings.moveDeadzone));
    this.settings.aimDeadzone = Math.max(0, Math.min(0.9, this.settings.aimDeadzone));
    this.padMoveSwipe = newSwipe();
    this.padAimSwipe = newSwipe();
    this.moveStick.swipe = newSwipe();
    this.aimStick.swipe = newSwipe();
  }

  clear(): void {
    this.keys.clear();
    this.actions.clear();
    this.mouseButtons = 0;
    this.dashIntent = null;
    this.specialIntent = null;
    this.padButtons = null;
    this.padIndex = null;
    this.padMoveSwipe = newSwipe();
    this.padAimSwipe = newSwipe();
    this.touchHeld.clear();
    this.releaseStick(this.moveStick);
    this.releaseStick(this.aimStick);
  }

  dispose(): void {
    this.clear();
    this.listeners.abort();
    this.touchControls.remove();
  }

  sample(): InputFrame & { interact: boolean } {
    if (!this.enabled) return { moveX: 0, moveY: 0, aimX: this.lastAim.x, aimY: this.lastAim.y, attack: false, interact: false };
    const pad = this.readPad();
    const keyboard = stickVector(
      Number(this.keys.has('KeyD') || this.keys.has('ArrowRight')) - Number(this.keys.has('KeyA') || this.keys.has('ArrowLeft')),
      Number(this.keys.has('KeyS') || this.keys.has('ArrowDown')) - Number(this.keys.has('KeyW') || this.keys.has('ArrowUp')),
      0,
    );
    const movement = this.moveStick.pointerId !== null ? this.moveStick.vector : keyboard.x || keyboard.y ? keyboard : pad.move;
    const touchAiming = this.aimStick.pointerId !== null;
    const touchFiring = touchAiming && (this.aimStick.vector.x !== 0 || this.aimStick.vector.y !== 0);
    if (touchAiming) {
      if (touchFiring) this.lastAim = this.aimStick.vector;
      this.aimMode = 'stick';
    } else if (pad.aim.x || pad.aim.y) {
      this.lastAim = pad.aim;
      this.aimMode = 'stick';
    } else if (this.mouse && this.aimMode === 'mouse') {
      const aim = this.aimAt(this.mouse.x, this.mouse.y);
      if (Number.isFinite(aim.x) && Number.isFinite(aim.y) && Math.hypot(aim.x, aim.y) > 0.001) this.lastAim = aim;
    }
    let touchBlock = false;
    let touchInteract = false;
    for (const action of this.touchHeld.values()) {
      if (action === 'block') touchBlock = true;
      if (action === 'interact') touchInteract = true;
    }
    const frame = {
      moveX: movement.x,
      moveY: movement.y,
      aimX: this.lastAim.x,
      aimY: this.lastAim.y,
      attack: touchAiming ? touchFiring : Boolean(this.mouseButtons & 1) || pad.attack,
      block: Boolean(this.mouseButtons & 2) || this.keys.has('KeyQ') || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight') || pad.block || touchBlock,
      interact: this.keys.has('KeyE') || pad.interact || touchInteract,
      dash: this.actions.has('dash'),
      dashX: this.dashIntent?.direction.x,
      dashY: this.dashIntent?.direction.y,
      dashPower: this.dashIntent?.power,
      special: this.actions.has('special'),
      specialX: this.specialIntent?.x,
      specialY: this.specialIntent?.y,
      reload: this.actions.has('reload'),
      swap: this.actions.has('swap'),
    };
    this.actions.clear();
    this.dashIntent = null;
    this.specialIntent = null;
    return frame;
  }

  private readPad(): { move: Vector; aim: Vector; attack: boolean; block: boolean; interact: boolean } {
    const pads = navigator.getGamepads?.();
    const pad = pads && Array.from(pads).find((candidate) => candidate?.connected);
    if (!pad) {
      this.padButtons = null;
      this.padIndex = null;
      return { move: neutral, aim: neutral, attack: false, block: false, interact: false };
    }
    if (this.padIndex !== pad.index) {
      this.padButtons = null;
      this.padIndex = pad.index;
      this.padMoveSwipe = newSwipe();
      this.padAimSwipe = newSwipe();
    }
    const buttons = pad.buttons.map((button) => button.pressed);
    if (this.padButtons) {
      const pressed = (index: number) => buttons[index] && !this.padButtons?.[index];
      if (pressed(0)) this.actions.add('dash');
      if (pressed(2)) this.actions.add('reload');
      if (pressed(3)) this.actions.add('swap');
      if (pressed(5)) this.actions.add('special');
    }
    const moveX = pad.axes[0] ?? 0;
    const moveY = pad.axes[1] ?? 0;
    const aimX = (pad.axes[2] ?? 0) * (this.settings.invertAimX ? -1 : 1);
    const aimY = (pad.axes[3] ?? 0) * (this.settings.invertAimY ? -1 : 1);
    const now = performance.now();
    if (this.padButtons) {
      this.detectSwipe(this.padMoveSwipe, moveX, moveY, 'dash', now);
      this.detectSwipe(this.padAimSwipe, aimX, aimY, 'special', now);
    } else {
      this.padMoveSwipe.armed = Math.hypot(moveX, moveY) <= 0.26;
      this.padAimSwipe.armed = Math.hypot(aimX, aimY) <= 0.26;
    }
    this.padButtons = buttons;
    const move = stickVector(moveX, moveY, this.settings.moveDeadzone);
    const aim = stickVector(aimX, aimY, this.settings.aimDeadzone);
    return { move, aim, attack: Boolean(buttons[7]) || Math.hypot(aim.x, aim.y) > 0.22, block: Boolean(buttons[4] || buttons[6]), interact: Boolean(buttons[1]) };
  }

  private keyDown = (event: KeyboardEvent): void => {
    if (!this.enabled || isEditingTarget(event.target) || event.ctrlKey || event.metaKey || event.altKey) return;
    if ((event.code === 'Space' || event.code === 'Tab') && isUiTarget(event.target)) return;
    const action = actionKeys[event.code];
    if (action) {
      event.preventDefault();
      if (!event.repeat) this.actions.add(action);
    }
    if (heldKeys.has(event.code)) {
      event.preventDefault();
      this.keys.add(event.code);
    }
  };

  private keyUp = (event: KeyboardEvent): void => { this.keys.delete(event.code); };

  private pointerDown = (event: PointerEvent): void => {
    if (!this.enabled || event.pointerType === 'touch' || (event.button !== 0 && event.button !== 2)) return;
    this.mouse = { x: event.clientX, y: event.clientY };
    this.aimMode = 'mouse';
    this.mouseButtons |= event.button === 0 ? 1 : 2;
  };

  private pointerMove = (event: PointerEvent): void => {
    if (!this.enabled) return;
    if (this.moveStick.pointerId === event.pointerId) {
      this.moveTouchStick(this.moveStick, 'dash', event);
      return;
    }
    if (this.aimStick.pointerId === event.pointerId) {
      this.moveTouchStick(this.aimStick, 'special', event);
      return;
    }
    if (event.pointerType === 'touch') return;
    if (event.target !== this.surface && this.mouseButtons === 0) return;
    this.mouse = { x: event.clientX, y: event.clientY };
    this.aimMode = 'mouse';
    this.mouseButtons &= event.buttons;
  };

  private pointerUp = (event: PointerEvent): void => {
    this.touchHeld.delete(event.pointerId);
    if (this.moveStick.pointerId === event.pointerId) this.releaseStick(this.moveStick);
    if (this.aimStick.pointerId === event.pointerId) this.releaseStick(this.aimStick);
    if (event.pointerType === 'touch') return;
    this.mouseButtons &= event.buttons;
  };

  private observePointer = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' && !this.hasTouch) {
      this.hasTouch = true;
      this.updateTouchControls();
    }
  };

  private onPointerCapability = (event: MediaQueryListEvent): void => {
    if (event.matches && !this.hasTouch) {
      this.hasTouch = true;
      this.updateTouchControls();
    }
  };

  private updateTouchControls(): void {
    this.touchControls.hidden = !this.enabled || !this.hasTouch;
    this.touchControls.classList.toggle('is-active', this.enabled);
    this.touchControls.classList.toggle('has-touch', this.hasTouch);
  }

  private onContextMenu = (event: MouseEvent): void => { if (this.enabled) event.preventDefault(); };
  private onBlur = (): void => { this.clear(); };
  private onVisibility = (): void => { if (document.hidden) this.clear(); };

  private mountTouchControls(): void {
    this.touchControls.className = 'touch-controls';
    const actions = document.createElement('div');
    actions.className = 'touch-actions';
    const labels = [['dash', 'Dash'], ['special', 'Special'], ['block', 'Block'], ['interact', 'Använd'], ['reload', 'Ladda'], ['swap', 'Byt']] as const;
    for (const [action, label] of labels) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.action = action;
      button.textContent = label;
      const signal = this.listeners.signal;
      button.addEventListener('pointerdown', (event) => {
        if (!this.enabled) return;
        event.preventDefault();
        capturePointer(button, event.pointerId);
        if (action === 'block' || action === 'interact') this.touchHeld.set(event.pointerId, action);
        else this.actions.add(action);
      }, { signal });
      const release = (event: PointerEvent) => { this.touchHeld.delete(event.pointerId); };
      button.addEventListener('lostpointercapture', release, { signal });
      button.addEventListener('click', (event) => {
        if (!this.enabled || event.detail !== 0 || action === 'block' || action === 'interact') return;
        this.actions.add(action);
      }, { signal });
      actions.append(button);
    }
    this.bindStick(this.moveStick);
    this.bindStick(this.aimStick);
    this.touchControls.addEventListener('contextmenu', this.onContextMenu, { signal: this.listeners.signal });
    this.touchControls.append(this.moveStick.element, actions, this.aimStick.element);
    this.surface.parentElement?.append(this.touchControls);
  }

  private bindStick(stick: Stick): void {
    const signal = this.listeners.signal;
    stick.element.addEventListener('pointerdown', (event) => {
      if (!this.enabled || stick.pointerId !== null || event.pointerType === 'mouse') return;
      event.preventDefault();
      stick.pointerId = event.pointerId;
      stick.origin = { x: event.clientX, y: event.clientY };
      capturePointer(stick.element, event.pointerId);
      stick.element.classList.add('is-held');
    }, { signal });
    stick.element.addEventListener('lostpointercapture', (event) => {
      if (stick.pointerId === event.pointerId) this.releaseStick(stick);
    }, { signal });
  }

  private moveTouchStick(stick: Stick, action: 'dash' | 'special', event: PointerEvent): void {
    const radius = Math.max(28, stick.element.clientWidth * 0.39);
    const x = (event.clientX - stick.origin.x) / radius;
    const y = (event.clientY - stick.origin.y) / radius;
    const aim = action === 'special';
    const visual = stickVector(x, y, aim ? this.settings.aimDeadzone : this.settings.moveDeadzone);
    const invertX = aim && this.settings.invertAimX ? -1 : 1;
    const invertY = aim && this.settings.invertAimY ? -1 : 1;
    stick.vector = { x: visual.x * invertX, y: visual.y * invertY };
    stick.element.style.setProperty('--stick-x', `${visual.x * radius}px`);
    stick.element.style.setProperty('--stick-y', `${visual.y * radius}px`);
    this.detectSwipe(stick.swipe, x * invertX, y * invertY, action, event.timeStamp);
  }

  private detectSwipe(swipe: Swipe, x: number, y: number, action: Action, now: number): void {
    const distance = Math.hypot(x, y);
    if (!this.settings.swipes || !advanceSwipe(swipe, distance, now)) return;
    const direction = { x: x / distance, y: y / distance };
    if (action === 'dash') {
      const speed = 1 - (now - swipe.started) / 145;
      const reach = Math.min(1, (distance - 0.86) / 0.65);
      this.dashIntent = { direction, power: 0.76 + 0.22 * speed + 0.3 * reach };
    } else {
      this.specialIntent = direction;
    }
    this.actions.add(action);
  }

  private releaseStick(stick: Stick): void {
    const id = stick.pointerId;
    stick.pointerId = null;
    stick.vector = neutral;
    stick.swipe = newSwipe();
    stick.element.classList.remove('is-held');
    stick.element.style.setProperty('--stick-x', '0px');
    stick.element.style.setProperty('--stick-y', '0px');
    if (id !== null && stick.element.hasPointerCapture?.(id)) stick.element.releasePointerCapture(id);
  }
}
