import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Group, type Mesh } from 'three'
import { addSockets, Inspection } from '../src/inspect.ts'
import { mountKnocks } from '../src/mount.ts'
import { redKnot } from '../src/redKnot.ts'

function sword() {
  const prop = new Group()
  prop.rotation.x = Math.PI / 2
  prop.add(redKnot())
  addSockets(prop, 'katana', 1)
  return prop
}

test('Grip Wrap fits the oval between Red Knot’s brass caps in one draw', () => {
  const prop = sword()
  prop.updateMatrixWorld(true)
  const socket = prop.getObjectByName('fitting-wrap')!
  const { min, max } = new Box3().setFromObject(socket, true)
  assert.ok(Math.abs(min.z + .207) < 1e-6 && Math.abs(max.z - .083) < 1e-6)
  assert.ok(max.x > .043 && max.x < .051 && min.x > -.051)
  assert.ok(max.y > .033 && max.y < .041 && min.y > -.041)
  assert.equal(socket.children.length, 1)
  const geo = (socket.children[0] as Mesh).geometry
  assert.ok(geo.index && geo.index.count / 3 <= 2400)
  assert.ok(geo.getAttribute('normal').array.every(Number.isFinite))
  for (const id of ['sun', 'storm'] as const) {
    const other = new Group()
    addSockets(other, id, 1)
    assert.equal(other.getObjectByName('fitting-wrap')!.children.length, 6)
  }
})

test('the bench feeds and peels silk in isolation, with five audible turns and one final seat', () => {
  const prop = sword()
  const original = (prop.getObjectByName('fitting-wrap')!.children[0] as Mesh).geometry
  const view = new Inspection()
  const canvas = { getContext: () => null, parentElement: { querySelectorAll: () => [] },
    clientWidth: 700, clientHeight: 200 } as unknown as HTMLCanvasElement
  const show = (wrap: boolean, trial?: string) =>
    view.set(canvas, prop, { id: 'sword', kind: 'katana', rarity: 'Common', level: 1, tier: 1,
      mods: wrap ? { wrap: 'silk' } : {} }, undefined, trial)
  const step = (t: number, reduced = false) => view.animate(view['start'] + t * 1000, 1 / 60, reduced)
  const grip = () => view['pivot'].getObjectByName('fitting-wrap')!
  const reel = () => grip().getObjectByName('Silk reel')!
  const laid = () => (grip().children[0] as Mesh).geometry.drawRange.count
  const sounds: string[] = []
  view.knock = (_, note) => sounds.push(note[2])
  show(false)
  show(true, 'wrap')
  step(.5)
  assert.ok(reel().visible)
  assert.equal(laid(), 0)
  const trial = (grip().children[0] as Mesh).geometry
  assert.notEqual(trial, original)
  assert.equal(trial.index, original.index)
  assert.equal(trial.getAttribute('position'), original.getAttribute('position'))
  const held = grip().position.clone()
  const roll = reel().position.clone()
  show(true)
  step(0)
  assert.ok(held.distanceTo(grip().position) < 1e-6 && roll.distanceTo(reel().position) < 1e-6)
  let last = 0
  for (let frame = 1; frame < 90; frame++) {
    step(frame / 60)
    assert.ok(laid() >= last)
    if (reel().visible) {
      // The short landscape panel must keep the moving tool above the caption.
      view['pivot'].updateMatrixWorld(true)
      const { min, max } = new Box3().setFromObject(reel(), true)
      const scale = view.pixelsPerMetre(canvas.clientWidth, canvas.clientHeight)
      assert.ok(max.y * scale <= 100 && min.y * scale >= -64)
    }
    last = laid()
    if (frame === 39) assert.ok(last > 0 && last < original.index!.count)
  }
  assert.equal(last, original.index!.count)
  assert.equal(reel().visible, false)
  assert.equal(original.drawRange.count, Infinity)
  assert.deepEqual(sounds, mountKnocks('wrap').map(k => k[2]))
  show(false)
  step(.15)
  assert.ok(reel().visible && laid() > 0 && laid() < last)
  step(.4)
  assert.equal(grip().visible, false)
  sounds.length = 0
  show(true, 'wrap')
  step(.1, true)
  assert.equal(laid(), last)
  assert.equal(reel().visible, false)
  show(true)
  step(.1, true)
  assert.deepEqual(sounds, ['set'])
})
