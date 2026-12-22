import { test } from 'node:test'
import assert from 'node:assert/strict'
import { connectProfile, type SaveTrouble } from '../src/session.ts'
import { Progression } from '../src/progression.ts'

/** One browser profile whose storage several tabs share. */
function browser() {
  const items = new Map<string, string>()
  const disk = { full: false }
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem(key: string, value: string) {
        if (disk.full) throw new Error('QuotaExceededError')
        items.set(key, value)
      },
    },
  })
  return { items, disk }
}
async function tab() {
  const trouble: SaveTrouble[] = []
  const storage = await connectProfile((kind) => trouble.push(kind))
  return { trouble, storage, profile: new Progression(storage.snapshot, storage.save) }
}

test('an old tab cannot bring back a profile another tab has reset', async () => {
  browser()
  const first = await tab()
  first.profile.remember('wake')
  const a = await tab(),
    b = await tab()
  await a.storage.writeReset()
  a.profile.reset()
  b.profile.remember('stone')
  assert.deepEqual(b.trouble, ['stale'])
  assert.deepEqual((await tab()).profile.state.memories, [])
})

test('progress made in one tab survives a save from another', async () => {
  browser()
  const a = await tab(),
    b = await tab()
  a.profile.remember('wake')
  assert.equal(b.storage.behind(), true)
  b.profile.remember('stone')
  assert.deepEqual((await tab()).profile.state.memories, ['wake'])
  a.profile.remember('capsule')
  assert.deepEqual((await tab()).profile.state.memories, ['wake', 'capsule'])
  assert.deepEqual(a.trouble, [])
})

test('full storage reports the problem, never blocks the story, and a retry keeps everything', async () => {
  const { disk } = browser()
  const a = await tab()
  disk.full = true
  assert.equal(a.profile.remember('wake'), true)
  assert.equal(a.profile.remember('stone'), true)
  assert.deepEqual(a.trouble, ['unsaved', 'unsaved'])
  disk.full = false
  a.storage.retry()
  assert.deepEqual((await tab()).profile.state.memories, ['wake', 'stone'])
})

test('a save from before revisions loads and gains one', async () => {
  const { items } = browser()
  const old = structuredClone(new Progression().state) as unknown as { memories: string[] }
  old.memories = ['wake']
  items.set('noll.profile', JSON.stringify(old))
  const a = await tab()
  assert.deepEqual(a.profile.state.memories, ['wake'])
  a.profile.remember('stone')
  assert.deepEqual((await tab()).profile.state.memories, ['wake', 'stone'])
  assert.deepEqual(a.trouble, [])
})
