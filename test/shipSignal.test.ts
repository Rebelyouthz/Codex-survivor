import { test, type TestContext } from 'node:test'
import { strict as assert } from 'node:assert'
import { GameSound } from '../src/sound.ts'
import { allClear, distress, keyInterval, keySeconds, toggleReceiver, type ShipKey } from '../src/shipSignal.ts'

function rig(t: TestContext, reply = false) {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const original = Object.getOwnPropertyDescriptor(globalThis, 'document')
  const page = Object.assign(new EventTarget(), { hidden: false })
  Object.defineProperty(globalThis, 'document', { value: page, configurable: true })
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'document', original)
    else Reflect.deleteProperty(globalThis, 'document')
  })
  const signal = reply ? allClear : distress
  const bulbs = signal.map(() => ({ classList: new class extends Set<string> { remove(s: string) { this.delete(s) } } }))
  const label = { textContent: 'Play' }
  const sent: [ShipKey, number][] = []
  const button = {
    dataset: { receiver: reply ? 'reply' : 'call' }, isConnected: true, blocked: false, pressed: '',
    closest: () => button.blocked ? {} : null,
    querySelectorAll: () => bulbs,
    querySelector: () => label,
    setAttribute(name: string, value: string) { if (name === 'aria-pressed') this.pressed = value },
  }
  const toggle = () => toggleReceiver(button as unknown as HTMLButtonElement, (k, dur) => sent.push([k, dur]))
  const lit = () => bulbs.filter(b => b.classList.has('lit')).length
  return { page, button, toggle, lit, label, sent }
}

test('Nine sends one SOS and an answer with a longer pause between ship and shore', t => {
  assert.deepEqual(distress.map(k => keySeconds[k]), [.094,.094,.094,.282,.282,.282,.094,.094,.094])
  assert.deepEqual(allClear.map(k => keySeconds[k]), [.11,.11,.11,.27,.27])
  assert.equal(keyInterval('long'), 376)
  assert.equal(keyInterval('short'), 188)
  const { toggle, button, lit, label, sent } = rig(t, true)
  toggle()
  for (const [i, interval] of [260,260,630,460,650].entries()) {
    t.mock.timers.tick(interval - 1)
    assert.equal(button.pressed, 'true')
    assert.equal(lit(), i + 1)
    assert.deepEqual(sent[i], [allClear[i], keySeconds[allClear[i]]])
    t.mock.timers.tick(1)
  }
  assert.equal(button.pressed, 'false')
  assert.equal(lit(), 0)
  assert.equal(label.textContent, 'Play')
  assert.equal(sent.length, 5)
})

test('Stop, replacing the visit, covering the Cabin and hiding the tab cancel future taps', t => {
  const { toggle, page, sent, lit, button } = rig(t)
  for (const interrupt of [
    toggle,
    () => { button.isConnected = false },
    () => { button.blocked = true },
    () => { page.hidden = true; page.dispatchEvent(new Event('visibilitychange')) },
  ]) {
    const n = sent.length
    toggle()
    t.mock.timers.tick(188)
    assert.equal(lit(), 2)
    interrupt()
    t.mock.timers.tick(2000)
    assert.equal(lit(), 0)
    assert.equal(sent.length, n + 2)
    page.hidden = false
    button.isConnected = true
    button.blocked = false
  }
  toggle()
  for (const key of distress) t.mock.timers.tick(keyInterval(key))
  assert.deepEqual(sent.slice(-9).map(([k]) => k), [...distress])
  t.mock.timers.tick(650)
  assert.equal(lit(), 0)
})

test('The cabin reply and the last crossing share two distinct taps on the effects bus', () => {
  const audio = new GameSound()
  const taps: number[][] = [], noise: number[] = []
  Object.assign(audio, {
    tone(_id: string, from: number, to: number, seconds: number) { taps.push([from, to, seconds]) },
    noise(_id: string, hz: number) { noise.push(hz) },
  })
  for (const key of allClear) audio.shipKey(key)
  audio.balance({ effects: 0, music: 1, voices: 1 })
  audio.shipKey('deck')
  audio.balance({ effects: 1, music: 0, voices: 0 })
  audio.enabled = false
  audio.shipKey('shore')
  assert.deepEqual(taps, allClear.map(k => k === 'deck' ? [217,73,.11] : [364,176,.27]))
  assert.deepEqual(noise, [2450,2450,2450,980,980])
})
