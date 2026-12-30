import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PerspectiveCamera, Scene, Texture, TextureLoader, type WebGLRenderer } from 'three'
import { unpackScene } from '../src/graphics.ts'
import { Actors } from '../src/actors.ts'
import { CombatSim } from '../src/combat.ts'
import { isWeaver } from '../src/weaverDamage.ts'

test('the first field or saved lesson shares both rigs and waits for the full skins or their baked fallback', async (t) => {
  const scene = new Scene()
  const actors = new Actors(scene)
  t.after(() => actors.dispose())
  actors.clear()
  actors.sync(new CombatSim({ pursuit: true, seed: 91 }), 1 / 60)
  assert.equal(scene.getObjectByName('Weavers'), undefined)
  assert.equal(scene.getObjectByName('Gravebinders'), undefined)
  const actions: (() => void)[] = []
  const names: string[] = []
  const full = new Texture()
  const restores: (() => void)[] = []
  const restore = () => { for (const reset of restores.splice(0)) reset() }
  t.after(restore)
  for (const [key, value] of Object.entries({ window: {}, Image: class {}, document: {} })) {
    const saved = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    restores.push(() => {
      if (saved) Object.defineProperty(globalThis, key, saved)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  let signal!: () => void
  const requested = new Promise<void>(resolve => { signal = resolve })
  t.mock.method(TextureLoader.prototype, 'load', (url: string, done: (map: Texture) => void,
    _: unknown, fail: () => void) => {
    names.push(url)
    actions.push(url.endsWith('gravebinder.webp') ? fail : () => done(full))
    if (actions.length === 2) signal()
    return full
  })
  let ready = false
  const loaded = Promise.all([actors.prepareWeavers(), actors.prepareWeavers()]).then(() => { ready = true })
  await requested
  assert.deepEqual(names, ['./media/barrow-weaver.webp', './media/gravebinder.webp'])
  actions[0]()
  await Promise.resolve()
  assert.equal(ready, false, 'one skin cannot release both opponents')
  actions[1]()
  await loaded
  await actors.prepareWeavers()
  assert.equal(names.length, 2)
  const group = actors['weavers']
  assert.equal(group.batch.mesh.material.map, full)
  assert.equal(group.batch.mesh.material.vertexColors, false)
  assert.equal(group.heavies.mesh.material.map, null)
  assert.ok(group.heavies.mesh.material.vertexColors)
  for (const m of [group.batch.mesh, group.heavies.mesh]) {
    assert.equal(scene.getObjectsByProperty('name',m.name).length, 1)
    assert.ok(m.geometry.getAttribute('position').count > 1000)
    assert.equal(m.geometry.getAttribute('skinWeight').count, m.geometry.getAttribute('position').count)
  }
  restore()
  const shown = new Set<string>()
  const rigs = [group.batch.mesh, group.heavies.mesh]
  const renderer = {
    shadowMap: { autoUpdate: false, needsUpdate: false },
    setScissorTest() {}, setScissor() {},
    render() {
      for (const mesh of rigs) if (mesh.visible && mesh.count && mesh.layers.mask) shown.add(mesh.name)
    },
  } as unknown as WebGLRenderer
  const uploads = unpackScene(renderer, scene, new PerspectiveCamera())
  let done = false
  do {
    actors.stageWeaversForUpload(true)
    try { done = !!uploads.next().done }
    finally { actors.stageWeaversForUpload(false) }
    assert.ok(rigs.every(mesh => !mesh.visible && mesh.count === 0))
  } while (!done)
  assert.deepEqual([...shown].sort(), ['Gravebinders', 'Weavers'])
  const drill = CombatSim.guardLesson({ type: 'charge', hunter: false })
  assert.ok(isWeaver(drill.enemies.find(e => e.active)!))
  actors.sync(drill, 1 / 60)
  actors.stageWeaversForUpload(true)
  actors.stageWeaversForUpload(false)
  assert.equal(group.batch.mesh.count, 1, 'a live charge is untouched by upload staging')
})

test('disposing while the combat chunk is in flight leaves no detached brood', async () => {
  const actors = new Actors(new Scene())
  const pending = actors.prepareWeavers()
  actors.dispose()
  await pending
  assert.equal(actors['brood'], undefined)
})
