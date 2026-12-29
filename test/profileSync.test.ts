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

test('version one camp migrates once, locked gear and pet survive stale writes and two reloads', async () => {
  const { items } = browser()
  items.set(
    'noll.profile',
    JSON.stringify({
      version: 1,
      buildings: {
        hearth: 4,
        forge: 4,
        shop: 4,
        home: 4,
        hatchery: 4,
        questboard: 4,
        ripperdoc: 4,
        observatory: 4,
        stash: 4,
      },
      inventory: { items: ['a', 'b', 'c', 'd'].map((id) => ({ id, kind: 'wrap', rarity: 'Epic' })) },
      pets: [{ id: 'grim', stage: 'adult', species: 'grim', rarity: 'Mythical' }],
      hero: { skills: ['keen'] },
    }),
  )
  const a = await tab(),
    b = await tab()
  assert.ok(a.profile.protectItem('a', true))
  const migrated = a.profile.state
  assert.ok(migrated.veteranControls)
  assert.equal(migrated.version, 2)
  b.profile.remember('stone')
  assert.deepEqual(b.trouble, ['stale'])
  const second = (await tab()).profile
  assert.equal(second.salvageItem('a'), false)
  assert.equal(second.mergeItems('b', 'a', 'c'), false)
  assert.equal(second.mergeItems('a', 'b', 'c'), false)
  const plan = second.previewMerges()
  assert.equal(plan.length, 1)
  assert.equal(second.state.inventory.items.length, 4)
  assert.deepEqual(second.mergeAll(), plan)
  const third = (await tab()).profile
  assert.deepEqual(third.state.buildings, migrated.buildings)
  assert.equal(third.state.inventory.items.length, 2)
  assert.equal(third.state.inventory.items.find((i) => i.id === 'a')?.protected, true)
  assert.equal(third.state.pets[0]?.rarity, 'Mythical')
  assert.deepEqual(third.mergeAll(), [])
  assert.ok(third.protectItem('a', false))
  assert.ok(third.salvageItem('a'))
})

test('a stale reset cannot replace a newer save, even after retry or two reloads', async () => {
  const { items } = browser()
  const a = await tab(), b = await tab()
  b.profile.remember('wake')
  const good = items.get('noll.profile')
  await assert.rejects(a.storage.writeReset())
  assert.equal(a.storage.status, 'stale')
  await a.storage.retry()
  assert.equal(items.get('noll.profile'), good)
  for (let i = 0; i < 2; i++) assert.deepEqual((await tab()).profile.state.memories, ['wake'])
})

test('reset commits one revision, rejects duplicate input and clears queued retry', async () => {
  const { items } = browser()
  const { storage, profile } = await tab()
  profile.remember('wake')
  const first = storage.writeReset()
  await assert.rejects(storage.writeReset())
  await first
  await storage.retry()
  const fresh = JSON.parse(items.get('noll.profile')!)
  assert.equal(fresh.revision, 2)
  assert.deepEqual(Object.keys(fresh).sort(), ['revision', 'writer'])
  assert.deepEqual((await tab()).profile.state.memories, [])
})

test('failure leaves the existing profile intact, and a silent non-write cannot acknowledge a reset', async () => {
  const { disk, items } = browser()
  const a = await tab()
  a.profile.remember('wake')
  const good = items.get('noll.profile')
  disk.full = true
  await assert.rejects(a.storage.writeReset())
  assert.equal(a.storage.status, 'unsaved')
  disk.full = false
  localStorage.setItem = () => {}
  await assert.rejects(a.storage.writeReset())
  assert.equal(items.get('noll.profile'), good)
})

test('a failed expedition retry reuses one receipt and pays exactly once', async () => {
  const { disk } = browser()
  const a = await tab()
  disk.full = true
  const run = { id: 'test-visit-1', xp: 20, outcome: 'death' as const }
  assert.equal(a.profile.finishRun(run), true)
  assert.equal(await a.storage.flush(), false)
  assert.equal(a.profile.finishRun(run), false)
  disk.full = false
  assert.equal(await a.storage.retry(), true)
  const { profile } = await tab()
  assert.equal(profile.state.hero.xp, 20)
  assert.equal(profile.state.stats.deaths, 1)
  assert.equal(profile.state.echoes, 1)
  assert.equal(profile.finishRun(run), false)
})

test('verified reset also retires its own in-memory writer until the reload finishes', async () => {
  const { items } = browser()
  const a = await tab()
  a.profile.remember('wake')
  const old = a.profile.state
  await a.storage.writeReset()
  const reset = items.get('noll.profile')
  a.storage.save(old)
  assert.equal(await a.storage.flush(), false)
  assert.equal(a.storage.status, 'stale')
  assert.equal(await a.storage.retry(), false)
  await assert.rejects(a.storage.writeReset())
  assert.equal(items.get('noll.profile'), reset)
  const fresh = await tab()
  assert.deepEqual(fresh.profile.state.memories, [])
  fresh.profile.remember('capsule')
  assert.equal(await fresh.storage.flush(), true)
  assert.deepEqual((await tab()).profile.state.memories, ['capsule'])
})

test('reset failure leaves the writer live and keeps the newest unsaved progress available for retry', async () => {
  const { disk } = browser()
  const a = await tab()
  a.profile.remember('wake')
  disk.full = true
  a.profile.remember('stone')
  await assert.rejects(a.storage.writeReset())
  assert.equal(a.storage.status, 'unsaved')
  disk.full = false
  assert.equal(await a.storage.retry(), true)
  assert.deepEqual((await tab()).profile.state.memories, ['wake','stone'])
})

test('a same-frame save during reset does not throw or queue an old snapshot after the reset', async () => {
  const { items } = browser()
  const a = await tab()
  a.profile.remember('wake')
  const resetting = a.storage.writeReset()
  a.storage.save(a.profile.state)
  await resetting
  assert.equal(await a.storage.flush(), false)
  assert.equal(await a.storage.retry(), false)
  assert.deepEqual(Object.keys(JSON.parse(items.get('noll.profile')!)).sort(), ['revision', 'writer'])
})

test('a stale Sawtooth claim cannot restore a retired expedition after reset in another tab', async () => {
  browser()
  const a = await tab()
  const p = new Progression({ deeds:{ cuts:90 } }, a.storage.save)
  assert.ok(p.trackChallenge('red-saw'))
  assert.ok(await a.storage.flush())
  const b = await tab()
  assert.equal(b.profile.state.ledger.tracked, 'red-saw')
  await a.storage.writeReset()
  a.profile.reset()
  b.profile.claimChallenge('red-saw')
  assert.equal(await b.storage.flush(), false)
  const { profile } = await tab()
  assert.equal(profile.state.ledger.tracked, '')
  assert.ok(!profile.state.vault.some(c => c.id === 'sawthorn'))
  assert.ok(!profile.state.ledger.claimed.includes('red-saw'))
})

test('failed save and retry deliver one Sawthorn and clear its pin together', async () => {
  const { disk } = browser()
  const a = await tab()
  const p = new Progression({ deeds:{ cuts:90 } }, a.storage.save)
  assert.ok(p.trackChallenge('red-saw'))
  disk.full = true
  assert.ok(p.claimChallenge('red-saw'))
  assert.equal(await a.storage.flush(), false)
  assert.equal((await tab()).profile.state.ledger.tracked, 'red-saw')
  disk.full = false
  a.storage.retry()
  assert.ok(await a.storage.flush())
  const { profile } = await tab()
  assert.equal(profile.claimChallenge('red-saw'), false)
  assert.equal(profile.state.ledger.tracked, '')
  assert.equal(profile.state.vault.filter(c => c.id === 'sawthorn').length, 1)
})
