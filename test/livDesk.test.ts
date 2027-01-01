import test from 'node:test'
import assert from 'node:assert/strict'
import { BUILDINGS, IMPLANTS, Progression } from '../src/progression.ts'
import { maxRank, seals } from '../src/clinic.ts'
import { livRoutes } from '../src/livDesk.ts'
import { heroKit, sealPreview, standing } from '../src/heroKit.ts'

const inputs = {
  buildings: { home: 99, ripperdoc: 99, stash: 99 },
  hero: { implants: ['titan-frame'], attributes: { luck: 20 } },
  clinic: { ranks: { 'titan-frame': 9 }, wire: 6, cores: 4 },
}

test('Liv can visit exactly the finished buildings, even with points and supplies in reserve', () => {
  const unfinished = Object.fromEntries(['home', 'ripperdoc', 'stash'].map(id =>
    [id, BUILDINGS[id as keyof typeof BUILDINGS].phases.length - 1]))
  const locked = new Progression({ ...inputs, buildings: unfinished })
  assert.deepEqual(livRoutes(locked.state), [])
  assert.equal(locked.setSeal('dawn'), false)
  const cabin = new Progression({ ...inputs, buildings: { home: 99 } })
  assert.deepEqual(livRoutes(cabin.state).map(route => route.id), ['attributes', 'skills'])
  const game = new Progression(inputs)
  const routes = livRoutes(game.state)
  assert.deepEqual(routes.map(route => route.id), ['attributes', 'skills', 'equipment', 'implants'])
  const doctor = routes.find(route => route.id === 'implants')!
  assert.ok(doctor.ready)
  assert.equal(doctor.implant, 'titan-frame')
  assert.ok(game.refineImplant(doctor.implant!))
})

test('the doctor skips finished implants and recommends an affordable operation', () => {
  const trial = new Progression({
    ...inputs, resources: { ore: 5, scrap: 6 },
    clinic: { wire: 3, ranks: { 'titan-frame': maxRank } },
  })
  const doctor = livRoutes(trial.state).find(r => r.id === 'implants')!
  assert.equal(doctor.implant, 'hydraulic-legs')
  assert.ok(trial.installImplant(doctor.implant!))
  const full = new Progression({
    ...inputs, hero: { implants: Object.keys(IMPLANTS) },
    clinic: { wire: 100, cores: 100, seal: 'dawn', ranks: Object.fromEntries(Object.keys(IMPLANTS).map(k => [k, maxRank])) },
  })
  assert.equal(livRoutes(full.state).find(r => r.id === 'implants')?.ready, false)
})

test('Rare I energises exactly one socket. Ghost chips, invalid seals and unfinished clinics do not', () => {
  const game = new Progression({ ...inputs, clinic: { ranks: { 'titan-frame': 8 }, wire: 8 } })
  const before = game.state
  assert.equal(game.setSeal('eye'), false)
  assert.equal(game.state, before)
  assert.ok(game.refineImplant('titan-frame'))
  assert.ok(game.setSeal('eye'))
  const saved = new Progression(game.state)
  assert.equal(saved.state.clinic.seal, 'eye')
  assert.equal(saved.setSeal('eye'), false)
  assert.equal(saved.setSeal('forged' as 'eye'), false)
  const record = saved.state
  for (const patch of [
    { hero: { implants: [] } },
    { buildings: { home: 99 } },
    { clinic: { ...record.clinic, seal: '__proto__' } },
    { clinic: { ...record.clinic, ranks: { 'titan-frame': 8 } } },
  ]) assert.equal(new Progression({ ...record, ...patch }).state.clinic.seal, undefined)
  saved.reset()
  assert.deepEqual(saved.state.clinic, { wire: 0, cores: 0, ranks: {} })
})

test('each preview matches the actual combat loadout, including Luck at attribute cap and replacement costs', () => {
  const game = new Progression(inputs)
  const initial = standing(game)
  const rank = game.state.clinic.ranks['titan-frame']
  const readings = { heart: 'health', agility: 'speed', tempo: 'rate', luck: 'luck' } as const
  for (const seal of [...seals.map(s => s.id), undefined]) {
    const before = game.state
    const now = standing(game)
    const preview = sealPreview(game, seal)
    assert.equal(before, game.state)
    assert.ok(preview.length >= 2)
    assert.ok(game.setSeal(seal))
    const after = standing(game)
    for (const row of preview) {
      const field = readings[row.icon as keyof typeof readings]
      assert.equal(row.from, now[field])
      assert.equal(row.to, after[field])
    }
    const kit = heroKit(game)
    assert.equal(kit.outfit.luck, seal === 'eye' ? 3 : 0)
    assert.equal(kit.outfit.health, seal === 'basalt' ? 8 : seal === 'dawn' ? -4 : 0)
    if (seal === 'eye') assert.ok(Math.abs((after.luck - initial.luck) - .012) < 1e-8)
    if (seal === 'basalt') assert.ok(after.health > initial.health && after.speed < initial.speed)
    if (seal === 'dawn') assert.ok(after.health < initial.health && after.rate > initial.rate)
    assert.equal(game.state.clinic.ranks['titan-frame'], rank)
    assert.equal(game.state.clinic.wire, inputs.clinic.wire)
    assert.equal(game.state.clinic.cores, inputs.clinic.cores)
  }
  const clean = standing(game)
  for (const field of Object.values(readings)) assert.equal(clean[field], initial[field])
})
