import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { GameInput, stickVector, isSwipe } from '../src/input.ts';

test('stick deadzone removes drift and caps diagonal magnitude', () => {
  assert.deepEqual(stickVector(0.1, 0.1, 0.2), { x: 0, y: 0 });
  const diagonal = stickVector(1, 1, 0.2);
  assert.ok(Math.abs(Math.hypot(diagonal.x, diagonal.y) - 1) < 0.000001);
  assert.ok(Math.abs(stickVector(0.6, 0, 0.2).x - 0.5) < 0.000001);
});

test('a fast excursion from the neutral zone is a swipe', () => {
  assert.equal(isSwipe(0.1, 0.92, 75), true);
  assert.equal(isSwipe(0.1, 0.65, 75), false);
  assert.equal(isSwipe(0.5, 0.95, 75), false);
  assert.equal(isSwipe(0.1, 0.92, 250), false);
});

class FakeElement extends EventTarget {
  children: FakeElement[] = [];
  dataset: Record<string, string> = {};
  clientWidth = 100;
  parentElement: FakeElement | null = null;
  hidden = false;
  classes = new Set<string>();
  classList = {
    add: (name: string) => { this.classes.add(name); },
    remove: (name: string) => { this.classes.delete(name); },
    toggle: (name: string, active: boolean) => { if (active) this.classes.add(name); else this.classes.delete(name); },
  };
  style = { setProperty() {} };
  append(...children: FakeElement[]) { for (const child of children) { this.children.push(child); child.parentElement = this; } }
  closest() { return null; }
  setAttribute() {}
  remove() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter((child) => child !== this); }
}

const windowEvents = new EventTarget();
const documentEvents = Object.assign(new EventTarget(), { createElement: () => new FakeElement() });
let pads: unknown[] = [];
let maxTouches = 0;
Object.defineProperties(globalThis, {
  window: { value: windowEvents },
  document: { value: documentEvents },
  Element: { value: FakeElement },
  navigator: { value: { getGamepads: () => pads, get maxTouchPoints() { return maxTouches; } } },
});

function fire(target: EventTarget, name: string, properties: Record<string, unknown> = {}) {
  const event = Object.assign(new Event(name, { cancelable: true }), properties);
  target.dispatchEvent(event);
}

test('keyboard and pointer actions are held or edge-triggered and clear on disable', () => {
  const shell = new FakeElement();
  const surface = new FakeElement();
  shell.append(surface);
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 8, y: 1 }));
  input.setEnabled(true);
  fire(windowEvents, 'keydown', { code: 'KeyW' });
  fire(windowEvents, 'keydown', { code: 'Space' });
  fire(windowEvents, 'keydown', { code: 'KeyE' });
  fire(surface, 'pointerdown', { pointerType: 'mouse', button: 0 });
  const frame = input.sample();
  assert.equal(frame.moveY, -1);
  assert.equal(frame.aimX, 8);
  assert.equal(frame.dash, true);
  assert.equal(frame.attack, true);
  assert.equal(frame.interact, true);
  assert.equal(input.sample().dash, false);
  assert.equal(input.sample().interact, true);
  input.setEnabled(false);
  input.setEnabled(true);
  assert.equal(input.sample().interact, false);
  assert.equal(input.sample().attack, false);
  assert.equal(input.sample().moveY, 0);
  input.dispose();
  assert.equal(shell.children.length, 1);
});

test('dual touch pointers stay independent and a fast swipe is consumed exactly once', () => {
  const shell = new FakeElement();
  const surface = new FakeElement();
  shell.append(surface);
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 8, y: 1 }));
  input.setEnabled(true);
  const [move, , aim] = shell.children[1].children;
  const touch = (element: FakeElement, type: string, pointerId: number, x: number, y: number) => fire(type === 'pointerdown' ? element : windowEvents, type, { pointerType: 'touch', pointerId, clientX: x, clientY: y });
  touch(move, 'pointerdown', 1, 0, 0);
  touch(aim, 'pointerdown', 2, 0, 0);
  touch(move, 'pointermove', 1, 50, 0);
  touch(aim, 'pointermove', 2, 0, -50);
  const frame = input.sample();
  assert.equal(frame.moveX, 1);
  assert.equal(frame.aimY, -1);
  assert.equal(frame.attack, true);
  assert.equal(frame.special, true);
  assert.equal(frame.dash, true);
  assert.equal(frame.dashX, 1);
  assert.ok(frame.dashPower! >= 1);
  touch(move, 'pointermove', 1, 50, 1);
  assert.equal(input.sample().dash, false);
  touch(aim, 'pointercancel', 2, 0, 0);
  assert.equal(input.sample().attack, false);
  assert.ok(input.sample().moveX > 0);
  input.dispose();
});

test('a completed special swipe preserves its direction independently of regular aim', () => {
  const shell = new FakeElement();
  const surface = new FakeElement();
  shell.append(surface);
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 1, y: 0 }));
  input.setEnabled(true);
  fire(surface, 'pointerdown', { pointerType: 'mouse', button: 0 });
  fire(windowEvents, 'pointerup', { pointerType: 'mouse', buttons: 0 });
  input.sample();
  const [, , aim] = shell.children[1].children;
  fire(aim, 'pointerdown', { pointerType: 'touch', pointerId: 7, clientX: 0, clientY: 0 });
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 7, clientX: 0, clientY: -50 });
  fire(windowEvents, 'pointerup', { pointerType: 'touch', pointerId: 7, clientX: 0, clientY: -50 });
  const frame = input.sample();
  assert.equal(frame.special, true);
  assert.equal(frame.specialX, 0);
  assert.equal(frame.specialY, -1);
  assert.equal(frame.aimX, 1);
  assert.equal(frame.aimY, 0);
  assert.equal(input.sample().specialY, undefined);
  input.dispose();
});

test('a held gamepad stick after returning from a modal does not cause a dash', () => {
  const input = new GameInput(new FakeElement() as unknown as HTMLElement, () => ({ x: 8, y: 1 }));
  const pad = { buttons: Array.from({ length: 8 }, () => ({ pressed: false })), axes: [1, 0, 0, 0], connected: true, index: 0 };
  pads = [pad];
  input.setEnabled(true);
  assert.equal(input.sample().moveX, 1);
  assert.equal(input.sample().dash, false);
  pad.axes[0] = 0;
  input.sample();
  pad.axes[0] = 1;
  assert.equal(input.sample().dash, true);
  assert.equal(input.sample().dash, false);
  input.dispose();
  pads = [];
});

test('touch-capable devices display the sticks only during active input', () => {
  const shell = new FakeElement();
  const surface = new FakeElement();
  shell.append(surface);
  maxTouches = 5;
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: 1, y: 0 }));
  const controls = shell.children[1];
  assert.equal(controls.hidden, true);
  input.setEnabled(true);
  assert.equal(controls.hidden, false);
  assert.equal(controls.classes.has('has-touch'), true);
  input.setEnabled(false);
  assert.equal(controls.hidden, true);
  input.dispose();
  maxTouches = 0;
});

test('a late touch enables controls and global moves drive only the captured stick', () => {
  const shell = new FakeElement();
  const surface = new FakeElement();
  shell.append(surface);
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: -1, y: 0 }));
  const controls = shell.children[1];
  const [move, , aim] = controls.children;
  input.setEnabled(true);
  assert.equal(controls.hidden, true);
  fire(windowEvents, 'pointerdown', { pointerType: 'touch' });
  assert.equal(controls.hidden, false);
  fire(move, 'pointerdown', { pointerType: 'touch', pointerId: 1, clientX: 0, clientY: 0 });
  fire(aim, 'pointerdown', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 0 });
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 1, clientX: -50, clientY: 0 });
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 20 });
  const frame = input.sample();
  assert.equal(frame.moveX, -1);
  assert.ok(frame.aimY > 0);
  assert.equal(frame.attack, true);
  assert.equal(input.sample().attack, true);
  fire(windowEvents, 'pointerup', { pointerType: 'touch', pointerId: 2 });
  assert.equal(input.sample().attack, false);
  assert.equal(input.sample().moveX, -1);
  input.dispose();
});

test('a touch aiming pointer at neutral owns aim and suppresses mouse fire on a hybrid', () => {
  const shell = new FakeElement();
  const surface = new FakeElement();
  shell.append(surface);
  const input = new GameInput(surface as unknown as HTMLElement, () => ({ x: -1, y: 0 }));
  const [, , aim] = shell.children[1].children;
  input.setEnabled(true);
  fire(surface, 'pointerdown', { pointerType: 'mouse', button: 0 });
  assert.equal(input.sample().attack, true);
  fire(aim, 'pointerdown', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 0 });
  assert.equal(input.sample().attack, false);
  fire(windowEvents, 'pointermove', { pointerType: 'touch', pointerId: 2, clientX: 0, clientY: 20 });
  assert.equal(input.sample().attack, true);
  assert.ok(input.sample().aimY > 0);
  input.dispose();
});
