import { strict as assert } from 'node:assert'
import { registerHooks } from 'node:module'
import { test } from 'node:test'
import type { CombatSim } from '../src/combat.ts'
import { RingDuel, beats } from '../src/ringbreaker.ts'

// The cue imports its stylesheet in Vite. Exercise the same event handlers in Node.
const css = registerHooks({
  load: (url, context, next) => url.endsWith('/ring.css')
    ? { format: 'module', source: '', shortCircuit: true }
    : next(url, context),
})
const { FinishCue } = await import('../src/finishCue.ts')
css.deregister()

class Element {
  children: Element[] = []
  hidden = false
  dataset: Record<string, string> = {}
  textContent = ''
  classes = new Set<string>()
  classList = { toggle: (k: string, on: boolean) => on ? this.classes.add(k) : this.classes.delete(k) }
  style = new Map<string, string>()
  onpointerdown!: (e: { button: number; pointerType: string; isPrimary: boolean }) => void
  onclick!: (e: { detail: number }) => void
  append(...elements: Element[]) { this.children.push(...elements) }
  constructor() {
    Object.assign(this.style, { setProperty: this.style.set.bind(this.style) })
  }
}

test('a second thumb tears the maw free, but its release cannot fire the next shot', () => {
  const body = new Element()
  Object.assign(globalThis, {
    document: { body, createElement: () => new Element() },
    window: { PointerEvent: true },
    matchMedia: () => ({ matches: true }),
  })
  const cue = new FinishCue()
  const [button] = body.children
  const [dial, title] = button.children
  const grip = { active: true, phase: 'cling', waiting: true, remaining: .75 }
  const guardian = new RingDuel()
  const sim = { phase: 1, guardian, burrow: { grip } } as unknown as CombatSim
  const press = () => button.onpointerdown({ button: 0, pointerType: 'touch', isPrimary: false })
  cue.sync(sim, true, false)
  assert.equal(title.textContent, 'Tear it off')
  assert.equal(title.dataset.phase, '01 / 02')
  assert.equal(dial.textContent, 'TAP')
  assert.equal(dial.style.get('--time'), '270deg')
  press()
  assert.ok(cue.takePress())
  assert.ok(!cue.takePress())
  Object.assign(grip, { phase: 'tear', waiting: false })
  cue.sync(sim, true, false)
  assert.ok(button.hidden && body.classes.has('last-strike'))
  press()
  assert.ok(!cue.takePress())
  Object.assign(grip, { phase: 'aim', waiting: true, remaining: .24 })
  cue.sync(sim, true, true)
  assert.ok(!button.hidden && button.classes.has('urgent'))
  assert.equal(dial.textContent, 'R3')
  assert.equal(title.textContent, 'Shoot the maw')
  assert.equal(title.dataset.phase, '02 / 02')
  button.onclick({ detail: 1 })
  assert.ok(!cue.takePress())
  press()
  cue.sync(sim, false, false)
  assert.ok(button.hidden && !body.classes.has('last-strike'))
  cue.sync(sim, true, false)
  assert.ok(!cue.takePress(), 'paused input was discarded')
  press()
  assert.ok(cue.takePress())
  Object.assign(grip, { phase: 'shot', waiting: false })
  cue.sync(sim, true, false)
  assert.ok(button.hidden)

  grip.active = false
  guardian.mode = 'finish'
  guardian.age = 24
  cue.sync(sim, true, false)
  assert.equal(title.textContent, beats[0].title)
  assert.equal(title.dataset.phase, '01 / 04')
  assert.equal(button.dataset.maw, undefined)
  assert.ok(!button.classes.has('urgent'))
  assert.ok(cue.takePress(true), 'a fresh F keydown on the visible cue counts immediately')
  assert.ok(!cue.takePress())
  guardian.moving = true
  cue.sync(sim, true, true)
  assert.ok(!cue.takePress(true), 'a press during the cut is discarded')
  guardian.moving = false
  cue.sync(sim, true, true)
  assert.ok(!cue.takePress())
  press()
  assert.ok(cue.takePress(true), 'simultaneous R3 and touch count once')
  assert.ok(!cue.takePress())
})
