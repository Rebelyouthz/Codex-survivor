import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { GameInput, stickVector, type TouchHud } from '../src/input.ts'
import { newDial } from '../src/stickView.ts'
import { RISE } from '../src/thumb.ts'

test('stick deadzone removes drift and caps diagonal magnitude', () => {
  assert.deepEqual(stickVector(0.1, 0.1, 0.2), { x: 0, y: 0 })
  const diagonal = stickVector(1, 1, 0.2)
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.y) - 1) < 0.000001)
  assert.ok(Math.abs(stickVector(0.6, 0, 0.2).x - 0.5) < 0.000001)
})

class FakeElement extends EventTarget {
  children: FakeElement[] = []
  dataset: Record<string, string> = {}
  clientWidth = 100
  /** Where it stands on the page, and what its own shift adds. */
  at = { x: 0, y: 0, w: 0 }
  parentElement: FakeElement | null = null
  hidden = false
  classes = new Set<string>()
  captured = new Set<number>()
  classList = {
    add: (name: string) => {
      this.classes.add(name)
    },
    remove: (name: string) => {
      this.classes.delete(name)
    },
    toggle: (name: string, active: boolean) => {
      if (active) this.classes.add(name)
      else this.classes.delete(name)
    },
  }
  style: Record<string, unknown> = { setProperty() {}, transform: '' }
  textContent = ''
  innerHTML = ''
  className = ''
  attributes: Record<string, string> = {}
  getAttribute(name: string) {
    return this.attributes[name] ?? null
  }
  contains(other: FakeElement): boolean {
    return other === this || this.children.some((child) => child.contains(other))
  }
  getBoundingClientRect(): { left: number; right: number; top: number; bottom: number; width: number } {
    let { x, y } = this.at
    for (let node: FakeElement | null = this; node; node = node.parentElement) {
      const shift = /translate3d\((-?[\d.]+)px,(-?[\d.]+)px/.exec(String(node.style.transform))
      if (shift) {
        x += Number(shift[1])
        y += Number(shift[2])
      }
    }
    const { w } = this.at
    return { left: x - w / 2, right: x + w / 2, top: y - w / 2, bottom: y + w / 2, width: w }
  }
  append(...children: FakeElement[]) {
    for (const child of children) {
      this.children.push(child)
      child.parentElement = this
    }
  }
  closest() {
    return null
  }
  setAttribute(name: string, value: string) {
    this.attributes[name] = value
  }
  setPointerCapture(id: number) {
    this.captured.add(id)
  }
  hasPointerCapture(id: number) {
    return this.captured.has(id)
  }
  releasePointerCapture(id: number) {
    this.captured.delete(id)
  }
  remove() {
    if (this.parentElement) this.parentElement.children = this.parentElement.children.filter((child) => child !== this)
  }
}

const windowEvents = Object.assign(new EventTarget(), { innerWidth: 844, innerHeight: 390 })
const documentEvents = Object.assign(new EventTarget(), { createElement: () => new FakeElement(), hidden: false })
let pads: unknown[] = []
let maxTouches = 0
Object.defineProperties(globalThis, {
  window: { value: windowEvents },
  document: { value: documentEvents },
  Element: { value: FakeElement },
  navigator: {
    value: {
      getGamepads: () => pads,
      get maxTouchPoints() {
        return maxTouches
      },
    },
  },
})

/** A phone on its side with both clusters where the page would put them. */
function glass(touched = true) {
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 8, y: 1 }))
  const controls = shell.children[1]!
  const [move, aim] = controls.children as [FakeElement, FakeElement]
  const corners = [
    [move, 66, 320],
    [aim, 778, 320],
  ] as const
  for (const [cluster, x, y] of corners) {
    cluster.at = { x, y, w: 0 }
    cluster.children[1]!.children.forEach((button, i) => {
      const turn = -i * 0.6
      button.at = { x: x + (cluster === move ? 1 : -1) * 90 * Math.cos(turn), y: y + 90 * Math.sin(turn), w: 48 }
    })
  }
  const button = (name: string) =>
    [...move.children[1]!.children, ...aim.children[1]!.children].find((b) => b.dataset.action === name)!
  let clock = 1000
  const touch = (type: string, pointerId: number, clientX: number, clientY: number, wait = 16) => {
    clock += wait
    const event = Object.assign(new Event(type, { cancelable: true }), {
      pointerType: 'touch',
      pointerId,
      clientX,
      clientY,
    })
    Object.defineProperty(event, 'timeStamp', { value: clock })
    ;(type === 'pointerdown' ? surface : windowEvents).dispatchEvent(event)
  }
  /** Draw some pictures, so that the sticks can come after. */
  const pass = (seconds: number) => {
    for (let t = 0; t < seconds; t += 1 / 60) input.present(1 / 60, newDial(), newDial())
    clock += seconds * 1000
  }
  const place = (cluster: FakeElement) => {
    const { left, top } = cluster.getBoundingClientRect()
    return { x: left, y: top }
  }
  input.setEnabled(true)
  if (touched) fire(windowEvents, 'pointerdown', { pointerType: 'touch' })
  return { shell, surface, input, controls, move, aim, button, touch, pass, place }
}

function fire(target: EventTarget, name: string, properties: Record<string, unknown> = {}) {
  const event = Object.assign(new Event(name, { cancelable: true }), properties)
  target.dispatchEvent(event)
}

test('keyboard and pointer actions are held or edge-triggered and clear on disable', () => {
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 8, y: 1 }))
  input.setEnabled(true)
  fire(windowEvents, 'keydown', { code: 'KeyW' })
  fire(windowEvents, 'keydown', { code: 'Space' })
  fire(windowEvents, 'keydown', { code: 'KeyE' })
  fire(surface, 'pointerdown', { pointerType: 'mouse', button: 0 })
  const frame = input.sample()
  assert.equal(frame.moveY, -1)
  assert.equal(frame.aimX, 8)
  assert.equal(frame.dash, true)
  assert.equal(frame.attack, true)
  assert.equal(frame.interact, true)
  assert.equal(input.sample().dash, false)
  assert.equal(input.sample().interact, true)
  input.setEnabled(false)
  input.setEnabled(true)
  assert.equal(input.sample().interact, false)
  assert.equal(input.sample().attack, false)
  assert.equal(input.sample().moveY, 0)
  input.dispose()
  assert.equal(shell.children.length, 1)
})

test('both thumbs steer at once, and a swipe past the rim is one dash and no more', (context) => {
  const { input, touch } = glass()
  context.after(() => input.dispose())
  touch('pointerdown', 1, 70, 310)
  touch('pointerdown', 2, 770, 300)
  touch('pointermove', 1, 115, 310)
  touch('pointermove', 2, 770, 255)
  const regular = input.sample()
  assert.equal(regular.moveX, 1)
  assert.equal(regular.attack, true)
  assert.equal(regular.dash, false)
  assert.equal(regular.special, false)
  touch('pointermove', 1, 165, 310)
  touch('pointermove', 2, 770, 205)
  const frame = input.sample()
  assert.equal(frame.moveX, 1)
  assert.equal(frame.aimY, -1)
  assert.equal(frame.attack, true)
  assert.equal(frame.special, true)
  assert.equal(frame.dash, true)
  assert.ok(frame.dashX! > 0.99 && Math.abs(frame.dashY!) < 0.1)
  assert.ok(frame.dashPower! >= 1)
  touch('pointermove', 1, 175, 311)
  assert.equal(input.sample().dash, false, 'the same swipe goes on')
  touch('pointercancel', 2, 0, 0)
  assert.equal(input.sample().attack, false)
  assert.ok(input.sample().moveX > 0)
})

test('a thumb that steers never dashes, however far it goes', (context) => {
  const { input, touch, pass } = glass()
  context.after(() => input.dispose())
  touch('pointerdown', 1, 60, 320)
  for (let x = 60; x <= 330; x += 3) {
    touch('pointermove', 1, x, 320)
    pass(1 / 60)
    assert.equal(input.sample().dash, false, 'at ' + x)
  }
  assert.equal(input.sample().moveX, 1)
  // The stick came along, so turning round takes no more than turning round.
  for (let x = 330; x >= 235; x -= 6) touch('pointermove', 1, x, 320)
  const back = input.sample()
  assert.ok(back.moveX < -0.5)
  assert.equal(back.dash, false)
})

test('she can dash again and again without leaving the glass, and turn the dash with the swipe', (context) => {
  const { input, touch, pass } = glass()
  context.after(() => input.dispose())
  touch('pointerdown', 1, 60, 320)
  for (const x of [90, 120, 150]) touch('pointermove', 1, x, 320)
  assert.equal(input.sample().dash, true)
  pass(0.5)
  for (const x of [175, 200, 225]) touch('pointermove', 1, x, 320)
  assert.equal(input.sample().dash, true, 'the stick has caught up, and the next swipe counts')
  pass(0.5)
  for (const y of [290, 260, 230, 200]) touch('pointermove', 1, 225, y)
  const up = input.sample()
  assert.equal(up.dash, true)
  assert.ok(up.dashY! < -0.85, 'up, though the thumb stood far to the right: ' + up.dashY)
})

test('the stick and its badges come to the thumb, stay on the screen and go home', (context) => {
  const { input, touch, pass, place, move, aim, button } = glass()
  context.after(() => input.dispose())
  const relic = button('relic').getBoundingClientRect().left
  touch('pointerdown', 1, 130, 280)
  pass(0.4)
  assert.ok(Math.abs(place(move).x - 130) < 1 && Math.abs(place(move).y - 280) < 1)
  assert.ok(Math.abs(button('relic').getBoundingClientRect().left - relic - 64) < 1, 'the badges come along')
  assert.equal(input.sample().moveX, 0, 'putting a thumb down is not steering')
  assert.deepEqual(place(aim), { x: 778, y: 320 })
  touch('pointerup', 1, 130, 280)
  pass(1)
  assert.ok(place(move).x > 128, 'it waits while the thumb looks for a badge')
  pass(2.5)
  assert.ok(Math.abs(place(move).x - 66) < 1 && Math.abs(place(move).y - 320) < 1)
  touch('pointerdown', 1, 90, 225)
  pass(0.4)
  assert.ok(place(move).y >= 320 - RISE - 1)
  // Above the corner the glass belongs to nobody, and between the hands too.
  touch('pointerdown', 2, 760, 40)
  touch('pointerdown', 3, 420, 330)
  touch('pointermove', 2, 760, 5)
  touch('pointermove', 3, 470, 330)
  const frame = input.sample()
  assert.ok(!frame.attack && !frame.moveX && !frame.moveY)
})

test('two hands close together never lay their badges over each other', (context) => {
  const { input, touch, pass, move, aim } = glass()
  context.after(() => input.dispose())
  touch('pointerdown', 1, 340, 300)
  touch('pointerdown', 2, 500, 300)
  pass(0.6)
  const discs = (cluster: FakeElement) => {
    const at = cluster.getBoundingClientRect()
    return [
      { x: at.left, y: at.top, r: 50 },
      ...cluster.children[1]!.children.map((b) => {
        const box = b.getBoundingClientRect()
        return { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2, r: box.width / 2 }
      }),
    ]
  }
  for (const a of discs(move))
    for (const b of discs(aim)) assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= a.r + b.r, 'a badge lies on another')
})

test('a tap on the aiming stick loads, and lifting after aiming only lets go', (context) => {
  const { input, touch } = glass()
  context.after(() => input.dispose())
  touch('pointerdown', 2, 770, 300)
  touch('pointerup', 2, 771, 300, 80)
  let frame = input.sample()
  assert.equal(frame.reload, true)
  assert.equal(frame.releaseAim, false)
  touch('pointerdown', 2, 770, 300)
  touch('pointermove', 2, 730, 300)
  touch('pointerup', 2, 730, 300, 40)
  frame = input.sample()
  assert.equal(frame.reload, false)
  assert.equal(frame.releaseAim, true)
  touch('pointerdown', 2, 770, 300)
  touch('pointerup', 2, 770, 300, 600)
  assert.equal(input.sample().reload, false, 'a thumb that rested there was no tap')
})

test('the badges for dash and reload do what the swipe and the tap do', (context) => {
  const { input, button } = glass()
  context.after(() => input.dispose())
  const hud: TouchHud = {
    near: false,
    weapon: 'pistol',
    tier: 0,
    swap: true,
    special: '',
    guard: false,
    dash: true,
    dashReady: true,
    reload: true,
    reloadReady: true,
  }
  input.updateHud({ ...hud, weapon: 'none', swap: false })
  assert.ok(button('swap').hidden && button('special').hidden)
  assert.equal(button('interact').hidden, false)
  input.updateHud(hud)
  assert.equal(button('swap').hidden, false)
  assert.equal(button('special').hidden, false)
  assert.equal(button('dash').hidden, false)
  assert.equal(button('block').hidden, true)
  fire(button('dash'), 'pointerdown', { pointerType: 'touch', pointerId: 5 })
  fire(button('reload'), 'pointerdown', { pointerType: 'touch', pointerId: 6 })
  const frame = input.sample()
  assert.equal(frame.dash, true)
  assert.equal(frame.dashX, undefined, 'the dash goes the way she walks')
  assert.equal(frame.reload, true)
  input.updateHud({ ...hud, dash: false, reload: false })
  assert.equal(button('dash').hidden && button('reload').hidden, true)
})

test('a completed special swipe preserves its direction independently of regular aim', (context) => {
  const { input, surface, touch } = glass()
  context.after(() => input.dispose())
  fire(surface, 'pointerdown', { pointerType: 'mouse', button: 0 })
  fire(windowEvents, 'pointerup', { pointerType: 'mouse', buttons: 0 })
  input.sample()
  touch('pointerdown', 7, 770, 300)
  touch('pointermove', 7, 770, 250)
  touch('pointermove', 7, 770, 200)
  touch('pointerup', 7, 770, 200)
  const frame = input.sample()
  assert.equal(frame.special, true)
  assert.equal(frame.specialX, 0)
  assert.equal(frame.specialY, -1)
  assert.equal(frame.aimX, 8)
  assert.equal(input.sample().specialY, undefined)
})

test('a held gamepad stick after returning from a modal does not cause a dash', () => {
  const input = new GameInput(new FakeElement() as unknown as HTMLElement, () => ({ x: 8, y: 1 }))
  const pad = {
    buttons: Array.from({ length: 8 }, () => ({ pressed: false })),
    axes: [1, 0, 0, 0],
    connected: true,
    index: 0,
  }
  pads = [pad]
  input.setEnabled(true)
  assert.equal(input.sample().moveX, 1)
  assert.equal(input.sample().dash, false)
  pad.axes[0] = 0
  input.sample()
  pad.axes[0] = 1
  assert.equal(input.sample().dash, false)
  pad.axes[2] = 1
  assert.equal(input.sample().special, false)
  pad.buttons[4].pressed = true
  const dash = input.sample()
  assert.equal(dash.dash, true)
  assert.equal(dash.block, false)
  pad.buttons[5].pressed = true
  assert.equal(input.sample().special, true)
  assert.equal(input.sample().special, false)
  pad.axes[2] = 0
  pad.buttons[7].pressed = true
  assert.equal(input.sample().block, true)
  assert.equal(input.sample().attack, false)
  pad.buttons[0].pressed = true
  assert.equal(input.sample().interact, true)
  assert.equal(input.sample().dash, false)
  input.dispose()
  pads = []
})

test('touch-capable devices display the sticks only during active input', () => {
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  maxTouches = 5
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 1, y: 0 }))
  const controls = shell.children[1]
  assert.equal(controls.hidden, true)
  input.setEnabled(true)
  assert.equal(controls.hidden, false)
  assert.equal(controls.classes.has('has-touch'), true)
  input.setEnabled(false)
  assert.equal(controls.hidden, true)
  input.dispose()
  maxTouches = 0
})

test('a late touch brings the controls, and moves drive only the stick that holds them', (context) => {
  const { input, controls, touch } = glass(false)
  context.after(() => input.dispose())
  assert.equal(controls.hidden, true)
  fire(windowEvents, 'pointerdown', { pointerType: 'touch' })
  assert.equal(controls.hidden, false)
  touch('pointerdown', 1, 70, 300)
  touch('pointerdown', 2, 770, 300)
  touch('pointermove', 1, 20, 300)
  touch('pointermove', 2, 770, 325)
  const frame = input.sample()
  assert.equal(frame.moveX, -1)
  assert.ok(frame.aimY > 0)
  assert.equal(frame.attack, true)
  assert.equal(input.sample().attack, true)
  touch('pointerup', 2, 770, 325)
  assert.equal(input.sample().attack, false)
  assert.equal(input.sample().moveX, -1)
})

test('a touch aiming pointer at neutral owns aim and suppresses mouse fire on a hybrid', (context) => {
  const { input, surface, touch } = glass()
  context.after(() => input.dispose())
  fire(surface, 'pointerdown', { pointerType: 'mouse', button: 0 })
  assert.equal(input.sample().attack, true)
  touch('pointerdown', 2, 770, 300)
  assert.equal(input.sample().attack, false)
  touch('pointermove', 2, 770, 325)
  assert.equal(input.sample().attack, true)
  assert.ok(input.sample().aimY > 0)
})

test('opening a modal releases sticks and button captures before ignoring old moves', (context) => {
  const { input, surface, button, touch } = glass()
  context.after(() => input.dispose())
  const swap = button('swap'),
    block = button('block')
  touch('pointerdown', 1, 70, 300)
  touch('pointerdown', 2, 770, 300)
  fire(swap, 'pointerdown', { pointerType: 'touch', pointerId: 3 })
  fire(block, 'pointerdown', { pointerType: 'touch', pointerId: 4 })
  touch('pointermove', 2, 730, 300)
  input.setEnabled(false)
  for (const [element, id] of [
    [surface, 1],
    [surface, 2],
    [swap, 3],
    [block, 4],
  ] as const) {
    assert.equal(element.hasPointerCapture(id), false)
  }
  input.setEnabled(true)
  touch('pointermove', 1, 120, 300)
  touch('pointermove', 2, 770, 250)
  const resumed = input.sample()
  assert.equal(resumed.moveX, 0)
  assert.equal(resumed.attack, false)
  assert.equal(resumed.swap, false)
  assert.equal(resumed.special, false)
  assert.equal(resumed.block, false)
})

test('cancelled touch gestures and button taps do not leave buffered actions', (context) => {
  const { input, button, touch } = glass()
  context.after(() => input.dispose())
  const swap = button('swap')
  touch('pointerdown', 1, 60, 300)
  touch('pointerdown', 2, 770, 300)
  fire(swap, 'pointerdown', { pointerType: 'touch', pointerId: 3 })
  fire(button('interact'), 'pointerdown', { pointerType: 'touch', pointerId: 4 })
  touch('pointermove', 1, 160, 300)
  touch('pointermove', 2, 770, 200)
  touch('pointercancel', 1, 160, 300)
  fire(swap, 'lostpointercapture', { pointerType: 'touch', pointerId: 3 })
  fire(windowEvents, 'pointercancel', { pointerType: 'touch', pointerId: 4 })
  const frame = input.sample()
  assert.equal(frame.swap, false)
  assert.equal(frame.dash, false)
  assert.equal(frame.interact, false)
  assert.equal(frame.moveX, 0)
  assert.equal(frame.attack, true)
  assert.equal(frame.special, true)
})

test('visibility changes suppress background touches and rearm after a new press', (context) => {
  maxTouches = 5
  const { input, controls, touch } = glass()
  context.after(() => {
    maxTouches = 0
    documentEvents.hidden = false
    input.dispose()
  })
  touch('pointerdown', 1, 70, 300)
  touch('pointermove', 1, 115, 300)
  documentEvents.hidden = true
  fire(documentEvents, 'visibilitychange')
  assert.equal(controls.hidden, true)
  touch('pointerdown', 2, 770, 300)
  touch('pointermove', 2, 770, 260)
  assert.equal(input.sample().attack, false)
  documentEvents.hidden = false
  fire(documentEvents, 'visibilitychange')
  assert.equal(controls.hidden, false)
  touch('pointermove', 1, 20, 300)
  assert.equal(input.sample().attack, false)
  assert.equal(input.sample().dash, false)
  touch('pointerdown', 3, 770, 300)
  touch('pointermove', 3, 770, 260)
  assert.equal(input.sample().attack, true)
})

test('a fresh R3 or F after a card counts on the first frame, held inputs cannot pass two prompts', (context) => {
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false }))
  pads = [{ buttons, axes: [0, 0, 0, 0], connected: true, index: 0 }]
  const { input } = glass(false)
  context.after(() => {
    input.dispose()
    pads = []
  })
  input.sample()
  input.setEnabled(false)
  input.setEnabled(true)
  buttons[11].pressed = true
  assert.equal(input.sample().rite, true)
  assert.equal(input.sample().rite, false)
  input.setEnabled(false)
  fire(windowEvents, 'keydown', { code: 'KeyF' })
  input.setEnabled(true)
  fire(windowEvents, 'keydown', { code: 'KeyF', repeat: true })
  const held = input.sample()
  assert.equal(held.rite, false)
  assert.equal(held.special, false)
  buttons[11].pressed = false
  assert.equal(input.sample().rite, false)
  buttons[11].pressed = true
  assert.equal(input.sample().rite, true)
  buttons[11].pressed = false
  fire(windowEvents, 'keyup', { code: 'KeyF' })
  input.setEnabled(false)
  input.setEnabled(true)
  fire(windowEvents, 'keydown', { code: 'KeyF' })
  assert.equal(input.sample().special, true)
  fire(windowEvents, 'keydown', { code: 'KeyF', repeat: true })
  assert.equal(input.sample().special, false)
})

test('held gamepad fire requires neutral or release after a modal', (context) => {
  const buttons = Array.from({ length: 8 }, () => ({ pressed: false }))
  const pad = { buttons, axes: [0, 0, 0, 0], connected: true, index: 0 }
  pads = [pad]
  context.after(() => {
    pads = []
  })
  const input = new GameInput(new FakeElement() as unknown as HTMLElement, () => ({ x: 1, y: 0 }))
  context.after(() => input.dispose())
  input.setEnabled(true)
  input.sample()
  pad.axes[2] = 1
  buttons[6].pressed = true
  assert.equal(input.sample().attack, true)
  input.setEnabled(false)
  input.setEnabled(true)
  assert.equal(input.sample().attack, false)
  buttons[6].pressed = false
  assert.equal(input.sample().attack, false)
  pad.axes[2] = 0
  assert.equal(input.sample().attack, false)
  pad.axes[2] = 1
  assert.equal(input.sample().attack, true)
})

test('each badge hangs with the hand that reaches it, and what is not learned is not there', (context) => {
  const { input, move, aim, button } = glass()
  context.after(() => input.dispose())
  const names = (cluster: FakeElement) => cluster.children[1]!.children.map((b) => b.dataset.action).sort()
  assert.deepEqual(names(move), ['call', 'relic', 'swap'])
  assert.deepEqual(names(aim), ['block', 'dash', 'interact', 'reload', 'rite', 'special'])
  for (const action of ['rite', 'relic', 'call', 'dash', 'reload', 'block'])
    assert.equal(button(action).hidden, true, action)
})

test('a lone movement thumb turns Liv, then the right stick takes priority and retains aim on release', (context) => {
  const { input, touch } = glass()
  context.after(() => input.dispose())
  touch('pointerdown', 1, 60, 300)
  touch('pointermove', 1, 108, 300)
  assert.equal(input.sample().aimX, 1)
  touch('pointerdown', 2, 770, 300)
  touch('pointermove', 2, 770, 348)
  assert.equal(input.sample().aimY, 1)
  touch('pointerup', 2, 770, 348)
  assert.equal(input.sample().aimY, 1)
})

test('HUD reload queues only one game tick and respects modal input locks', () => {
  const shell = new FakeElement(),
    surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 1, y: 0 }))
  input.requestReload()
  input.setEnabled(true)
  assert.equal(input.sample().reload, false)
  input.requestReload()
  assert.equal(input.sample().reload, true)
  assert.equal(input.sample().reload, false)
  input.requestReload()
  input.setEnabled(false)
  input.setEnabled(true)
  assert.equal(input.sample().reload, false)
  input.dispose()
})

test('only lifting the right thumb emits a single reload timing gesture', (context) => {
  const { input, touch } = glass()
  context.after(() => input.dispose())
  for (const [x, type] of [
    [60, 'pointerup'],
    [770, 'pointercancel'],
    [770, 'pointerup'],
  ] as const) {
    touch('pointerdown', 8, x, 300)
    touch(type, 8, x, 300, 400)
    assert.equal(input.sample().releaseAim, x > 400 && type === 'pointerup')
    assert.equal(input.sample().releaseAim, false)
  }
})

test('closing a travel story cannot arm the world through its cover, or vice versa', (context) => {
  const { input, surface, touch, controls } = glass()
  const buttons = Array.from({ length: 16 }, () => ({ pressed: false }))
  const pad = { buttons, axes: [0, 0, 0, 0], connected: true, index: 0 }
  pads = [pad]
  context.after(() => { pads = []; input.dispose() })
  touch('pointerdown', 1, 770, 300)
  touch('pointermove', 1, 770, 260)
  assert.ok(input.sample().attack)
  input.setCovered(true)
  input.setEnabled(false)
  input.setEnabled(true)
  assert.equal(controls.hidden, true)
  fire(windowEvents, 'keydown', { code: 'KeyE' })
  fire(surface, 'pointerdown', { pointerType: 'mouse', button: 0 })
  buttons[0].pressed = buttons[6].pressed = buttons[11].pressed = true
  pad.axes[2] = 1
  assert.ok(!input.sample().attack && !input.sample().interact)

  input.setCovered(false)
  fire(windowEvents, 'keydown', { code: 'KeyE', repeat: true })
  touch('pointerup', 1, 770, 260)
  const opened = input.sample()
  assert.ok(!opened.attack && !opened.interact && !opened.reload && !opened.rite)
  buttons[0].pressed = buttons[6].pressed = buttons[11].pressed = false
  pad.axes[2] = 0
  input.sample()
  buttons[6].pressed = true
  assert.ok(input.sample().attack)

  input.setEnabled(false)
  input.setCovered(true)
  input.setCovered(false)
  assert.equal(controls.hidden, true)
  fire(windowEvents, 'keydown', { code: 'KeyE' })
  assert.ok(!input.sample().interact)
  input.setEnabled(true)
  fire(windowEvents, 'keyup', { code: 'KeyE' })
  fire(windowEvents, 'keydown', { code: 'KeyE' })
  assert.ok(input.sample().interact)
})
