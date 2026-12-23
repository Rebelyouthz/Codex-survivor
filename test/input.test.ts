import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { GameInput, stickVector, swipeProgress } from '../src/input.ts'

test('stick deadzone removes drift and caps diagonal magnitude', () => {
  assert.deepEqual(stickVector(0.1, 0.1, 0.2), { x: 0, y: 0 })
  const diagonal = stickVector(1, 1, 0.2)
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.y) - 1) < 0.000001)
  assert.ok(Math.abs(stickVector(0.6, 0, 0.2).x - 0.5) < 0.000001)
})

test('the square gate ignores fast diagonal travel inside the corners and stays reachable at screen edges', () => {
  const gate = (x: number, y: number) => swipeProgress({ x: 300, y: 200 }, 50, 300 + x, 200 + y, 800, 400)
  assert.ok(gate(100, 100) < 1)
  assert.ok(gate(107, 0) >= 1)
  assert.ok(gate(0, -107) >= 1)
  assert.ok(swipeProgress({ x: 67, y: 133 }, 50, 5, 133, 393, 800) >= 1)
  assert.ok(swipeProgress({ x: 67, y: 133 }, 50, 18, 133, 393, 800) < 1)
})

class FakeElement extends EventTarget {
  children: FakeElement[] = []
  dataset: Record<string, string> = {}
  clientWidth = 100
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
  style = { setProperty() {} }
  append(...children: FakeElement[]) {
    for (const child of children) {
      this.children.push(child)
      child.parentElement = this
    }
  }
  closest() {
    return null
  }
  setAttribute() {}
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

const windowEvents = new EventTarget()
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

test('dual touch pointers stay independent and a fast swipe is consumed exactly once', () => {
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 8, y: 1 }))
  input.setEnabled(true)
  const [move, , aim] = shell.children[1].children
  const touch = (element: FakeElement, type: string, pointerId: number, x: number, y: number) =>
    fire(type === 'pointerdown' ? element : windowEvents, type, {
      pointerType: 'touch',
      pointerId,
      clientX: x,
      clientY: y,
    })
  touch(move, 'pointerdown', 1, 0, 0)
  touch(aim, 'pointerdown', 2, 0, 0)
  touch(move, 'pointermove', 1, 50, 0)
  touch(aim, 'pointermove', 2, 0, -50)
  const regular = input.sample()
  assert.equal(regular.moveX, 1)
  assert.equal(regular.attack, true)
  assert.equal(regular.dash, false)
  assert.equal(regular.special, false)
  touch(move, 'pointermove', 1, 70, 0)
  assert.equal(input.sample().dash, false)
  touch(move, 'pointermove', 1, 96, 96)
  touch(aim, 'pointermove', 2, 96, 96)
  const corner = input.sample()
  assert.ok(!corner.dash && !corner.special)
  touch(move, 'pointermove', 1, 122, 0)
  touch(aim, 'pointermove', 2, 0, -121)
  const frame = input.sample()
  assert.equal(frame.moveX, 1)
  assert.equal(frame.aimY, -1)
  assert.equal(frame.attack, true)
  assert.equal(frame.special, true)
  assert.equal(frame.dash, true)
  assert.equal(frame.dashX, 1)
  assert.ok(frame.dashPower! >= 1)
  touch(move, 'pointermove', 1, 82, 1)
  assert.equal(input.sample().dash, false)
  touch(aim, 'pointercancel', 2, 0, 0)
  assert.equal(input.sample().attack, false)
  assert.ok(input.sample().moveX > 0)
  input.dispose()
})

test('a completed special swipe preserves its direction independently of regular aim', () => {
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 1, y: 0 }))
  input.setEnabled(true)
  fire(surface, 'pointerdown', { pointerType: 'mouse', button: 0 })
  fire(windowEvents, 'pointerup', { pointerType: 'mouse', buttons: 0 })
  input.sample()
  const [, , aim] = shell.children[1].children
  fire(aim, 'pointerdown', { pointerType: 'touch', pointerId: 7, clientX: 0, clientY: 0 })
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 7, clientX: 0, clientY: -121 })
  fire(windowEvents, 'pointerup', { pointerType: 'touch', pointerId: 7, clientX: 0, clientY: -121 })
  const frame = input.sample()
  assert.equal(frame.special, true)
  assert.equal(frame.specialX, 0)
  assert.equal(frame.specialY, -1)
  assert.equal(frame.aimX, 1)
  assert.equal(frame.aimY, 0)
  assert.equal(input.sample().specialY, undefined)
  input.dispose()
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

test('a late touch enables controls and global moves drive only the captured stick', () => {
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: -1, y: 0 }))
  const controls = shell.children[1]
  const [move, , aim] = controls.children
  input.setEnabled(true)
  assert.equal(controls.hidden, true)
  fire(windowEvents, 'pointerdown', { pointerType: 'touch' })
  assert.equal(controls.hidden, false)
  fire(move, 'pointerdown', { pointerType: 'touch', pointerId: 1, clientX: 0, clientY: 0 })
  fire(aim, 'pointerdown', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 0 })
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 1, clientX: -50, clientY: 0 })
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 20 })
  const frame = input.sample()
  assert.equal(frame.moveX, -1)
  assert.ok(frame.aimY > 0)
  assert.equal(frame.attack, true)
  assert.equal(input.sample().attack, true)
  fire(windowEvents, 'pointerup', { pointerType: 'touch', pointerId: 2 })
  assert.equal(input.sample().attack, false)
  assert.equal(input.sample().moveX, -1)
  input.dispose()
})

test('a touch aiming pointer at neutral owns aim and suppresses mouse fire on a hybrid', () => {
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: -1, y: 0 }))
  const [, , aim] = shell.children[1].children
  input.setEnabled(true)
  fire(surface, 'pointerdown', { pointerType: 'mouse', button: 0 })
  assert.equal(input.sample().attack, true)
  fire(aim, 'pointerdown', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 0 })
  assert.equal(input.sample().attack, false)
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 20 })
  assert.equal(input.sample().attack, true)
  assert.ok(input.sample().aimY > 0)
  input.dispose()
})

test('opening a modal releases sticks and button captures before ignoring old moves', (context) => {
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 1, y: 0 }))
  context.after(() => input.dispose())
  input.setEnabled(true)
  const [move, buttons, aim] = shell.children[1].children
  const swap = buttons.children.find((button) => button.dataset.action === 'swap')!
  const block = buttons.children.find((button) => button.dataset.action === 'block')!
  fire(move, 'pointerdown', { pointerType: 'touch', pointerId: 1, clientX: 0, clientY: 0 })
  fire(aim, 'pointerdown', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 0 })
  fire(swap, 'pointerdown', { pointerType: 'touch', pointerId: 3 })
  fire(block, 'pointerdown', { pointerType: 'touch', pointerId: 4 })
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 2, clientX: -50, clientY: 0 })
  input.setEnabled(false)
  for (const [element, id] of [
    [move, 1],
    [aim, 2],
    [swap, 3],
    [block, 4],
  ] as const) {
    assert.equal(element.hasPointerCapture(id), false)
  }
  input.setEnabled(true)
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 1, clientX: 50, clientY: 0 })
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: -50 })
  const resumed = input.sample()
  assert.equal(resumed.moveX, 0)
  assert.equal(resumed.attack, false)
  assert.equal(resumed.swap, false)
  assert.equal(resumed.special, false)
  assert.equal(resumed.block, false)
})

test('cancelled touch gestures and button taps do not leave buffered actions', (context) => {
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 1, y: 0 }))
  context.after(() => input.dispose())
  input.setEnabled(true)
  const [move, buttons, aim] = shell.children[1].children
  const swap = buttons.children.find((button) => button.dataset.action === 'swap')!
  const interact = buttons.children.find((button) => button.dataset.action === 'interact')!
  fire(move, 'pointerdown', { pointerType: 'touch', pointerId: 1, clientX: 0, clientY: 0 })
  fire(aim, 'pointerdown', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 0 })
  fire(swap, 'pointerdown', { pointerType: 'touch', pointerId: 3 })
  fire(interact, 'pointerdown', { pointerType: 'touch', pointerId: 4 })
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 1, clientX: 82, clientY: 0 })
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: -121 })
  fire(windowEvents, 'pointercancel', { pointerType: 'touch', pointerId: 1 })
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
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  maxTouches = 5
  context.after(() => {
    maxTouches = 0
    documentEvents.hidden = false
  })
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 1, y: 0 }))
  context.after(() => input.dispose())
  input.setEnabled(true)
  const controls = shell.children[1]
  const [move, , aim] = controls.children
  fire(move, 'pointerdown', { pointerType: 'touch', pointerId: 1, clientX: 0, clientY: 0 })
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 1, clientX: 50, clientY: 0 })
  documentEvents.hidden = true
  fire(documentEvents, 'visibilitychange')
  assert.equal(controls.hidden, true)
  fire(aim, 'pointerdown', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 0 })
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: -50 })
  assert.equal(input.sample().attack, false)
  documentEvents.hidden = false
  fire(documentEvents, 'visibilitychange')
  assert.equal(controls.hidden, false)
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 1, clientX: -50, clientY: 0 })
  assert.equal(input.sample().attack, false)
  assert.equal(input.sample().dash, false)
  fire(aim, 'pointerdown', { pointerType: 'touch', pointerId: 3, clientX: 0, clientY: 0 })
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 3, clientX: 0, clientY: -50 })
  assert.equal(input.sample().attack, true)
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

test('thumb buttons leave dash to movement and reload to the weapon, and great powers wait to be earned', () => {
  const shell = new FakeElement(),
    surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 1, y: 0 }))
  assert.deepEqual(shell.children[1].children[1].children.map((b) => b.dataset.action).sort(), [
    'block',
    'call',
    'interact',
    'relic',
    'rite',
    'special',
    'swap',
  ])
  for (const action of ['rite', 'relic', 'call']) assert.equal(input.button(action).hidden, true, action)
  input.dispose()
})

test('a lone movement thumb turns Liv, then the right stick takes priority and retains aim on release', () => {
  const shell = new FakeElement()
  const surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 8, y: 1 }))
  input.setEnabled(true)
  const [move, , aim] = shell.children[1].children
  const touch = (element: FakeElement, type: string, pointerId: number, x: number, y: number) =>
    fire(type === 'pointerdown' ? element : windowEvents, type, {
      pointerType: 'touch',
      pointerId,
      clientX: x,
      clientY: y,
    })
  touch(move, 'pointerdown', 1, 0, 0)
  touch(move, 'pointermove', 1, 50, 0)
  assert.equal(input.sample().aimX, 1)
  touch(aim, 'pointerdown', 2, 0, 0)
  touch(aim, 'pointermove', 2, 0, 50)
  assert.equal(input.sample().aimY, 1)
  touch(aim, 'pointerup', 2, 0, 50)
  assert.equal(input.sample().aimY, 1)
  input.dispose()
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

test('only lifting the right thumb emits a single reload timing gesture', () => {
  const shell = new FakeElement(),
    surface = new FakeElement()
  shell.append(surface)
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 1, y: 0 }))
  input.setEnabled(true)
  const [move, , aim] = shell.children[1].children
  for (const [stick, type] of [
    [move, 'pointerup'],
    [aim, 'pointercancel'],
    [aim, 'pointerup'],
  ] as const) {
    const event = { pointerId: 8, pointerType: 'touch', clientX: 50, clientY: 100 }
    fire(stick, 'pointerdown', event)
    fire(windowEvents, type, event)
    assert.equal(input.sample().releaseAim, stick === aim && type === 'pointerup')
    assert.equal(input.sample().releaseAim, false)
  }
  input.dispose()
})
