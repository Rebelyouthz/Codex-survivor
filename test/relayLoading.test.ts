import { test } from 'node:test'
import assert from 'node:assert/strict'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { CombatSim } from '../src/combat.ts'
import { RingBody } from '../src/ringBody.ts'

test('the first relay keeps its stones but no boss transfer, then the same renderer requests both halves once', t => {
  const options = { route: true, ringbreaker: true, expedition: true, profileLevel: 1, stage: 1, seed: 420 }
  const first = new CombatSim({ ...options, preparationBlocked: true })
  const body = new RingBody()
  const requests: string[] = []
  // Hold both parts in flight so repeated render syncs cannot hide duplicate requests.
  const pending = new Promise<never>(() => {})
  const fetchPart = (url: string) => {
    requests.push(url)
    return pending
  }
  t.mock.method(globalThis, 'fetch', fetchPart)
  t.mock.method(GLTFLoader.prototype, 'loadAsync', fetchPart)
  for (const [key, value] of Object.entries({ window: {}, matchMedia: () => ({ matches: true }) })) {
    const saved = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { value, configurable: true })
    t.after(() => {
      if (saved) Object.defineProperty(globalThis, key, saved)
      else Reflect.deleteProperty(globalThis, key)
    })
  }
  const relay = first.objectives[3]
  first.objectives.slice(0, 3).forEach(o => { o.complete = true })
  first.kills = first.passageGoal(relay)
  Object.assign(first.player, { x: relay.x, y: relay.y })
  body.load(first)
  first.ringBodyReady = body.ready
  first['guardPassage']()
  body.load(first)
  assert.ok(first.atReturnRelay)
  assert.equal(first.guardian?.mode, 'sleep')
  assert.equal(first.guardian?.stones.length, 6)
  assert.deepEqual(requests, [])

  const next = new CombatSim({ ...options, preparationBlocked: false })
  body.load(next)
  body.load(next)
  assert.deepEqual(requests, ['./media/ringbreaker.rig', './media/ringbreaker.small.glb'])

  // Standalone rehearsals have no campaign object or external asset directory.
  Object.assign(window, { zeroMedia: { 'ringbreaker.rig': 'embedded motion', 'ringbreaker.glb': 'embedded body' } })
  new RingBody().load()
  assert.deepEqual(requests.slice(2), ['embedded motion', 'embedded body'])
})
