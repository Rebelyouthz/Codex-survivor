import assert from 'node:assert/strict'
import test from 'node:test'
import { CombatSim, type CombatEvent, type CombatOptions, type Enemy } from '../src/combat.ts'
import { BUILDINGS, Progression, normalizeSave } from '../src/progression.ts'
import { CACHE_TICKS, COUPLING_COST, FIND_GRADES, SCARAB, TRAP, cacheGrade, furnish, type Trap } from '../src/spoils.ts'
import {
  bloomGeometry,
  caseGeometry,
  chestGeometry,
  coinGeometry,
  couplingGeometry,
  lidGeometry,
  scarabGeometry,
  SpoilsView,
  stoneGeometry,
  teethGeometry,
  wingGeometry,
} from '../src/spoilsView.ts'

type SaveState = ReturnType<typeof normalizeSave>
const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
/** A route with nobody on it. The scarab is kept away unless a test asks for it. */
function field(options: CombatOptions = {}) {
  const sim = new CombatSim({ expedition: true, route: true, profileLevel: 8, seed: 11, ...options })
  sim['nextScarab'] = 1e9
  sim['spawnTimer'] = 1e9
  sim['nextBeast'] = 1e9
  sim.step(idle)
  for (const e of [...sim['activeEnemies']]) sim['releaseEnemy'](e)
  return sim
}
const calm = (sim: CombatSim, ticks: number, seen: CombatEvent[] = []) => {
  for (let i = 0; i < ticks; i++) {
    sim['spawnTimer'] = 1e9
    sim.step(idle)
    for (const e of sim.events) seen.push({ ...e })
  }
  return seen
}
function foe(sim: CombatSim, x: number, y: number, health = 60): Enemy {
  sim['spawnEnemy']('grunt', 6)
  const e = sim['activeEnemies'].at(-1)!
  return Object.assign(e, { x, y, z: 0, health, maxHealth: health, attackTimer: 99, speed: 0 })
}
const own = (sim: CombatSim, kind: Trap['kind']) => sim.traps.filter((t) => t.phase === sim.phase && t.kind === kind)

test('each sector gets the same traps from the same seed, clear of quests and of each other', () => {
  for (let seed = 1; seed < 30; seed++)
    for (const phase of [1, 2, 3]) {
      const keep = [
        { x: 9, y: 4, clear: 3.6 },
        { x: -12, y: -7, clear: 3.6 },
      ]
      const a = furnish(seed, 1, phase, 28, keep),
        b = furnish(seed, 1, phase, 28, keep)
      assert.deepEqual(a, b)
      assert.deepEqual(
        a.traps.map((t) => t.kind),
        ['bloom', 'bloom', 'teeth', 'stone', 'bloom', 'teeth'],
      )
      const [first, second] = a.traps as [Trap, Trap]
      assert.ok(Math.hypot(first.x - second.x, first.y - second.y) < TRAP.bloom.reach, 'the pair can chain')
      for (const at of [...a.traps, a.cache]) {
        assert.ok(Math.hypot(at.x, at.y) < 28)
        assert.ok(Math.hypot(at.x, at.y) > 4, 'nothing where Liv arrives')
        for (const k of keep) assert.ok(Math.hypot(at.x - k.x, at.y - k.y) > 2.5)
      }
    }
})

test('the layout listens to where the scenery stands', () => {
  // Only the eastern half is free.
  const laid = furnish(5, 1, 1, 28, [], (x) => x > 0)
  const free = [...laid.traps, laid.cache].filter((t) => t.x > 0)
  assert.ok(free.length === 7, free.length + ' of 7 stand on free ground')
})

test('traps never move a roll of the fight', () => {
  const run = (lay: boolean) => {
    const sim = new CombatSim({ expedition: true, route: true, profileLevel: 8, seed: 21 })
    sim['nextScarab'] = 1e9
    if (lay) sim.furnish(1, (x) => x < 0)
    for (let i = 0; i < 60; i++) sim.step(idle)
    return sim['activeEnemies'].map((e) => [e.kind, e.x.toFixed(4), e.y.toFixed(4)])
  }
  assert.deepEqual(run(true), run(false))
})

test('a struck bloom swells, bursts, lights the next one and spares Liv', () => {
  const sim = field()
  const [one, two] = own(sim, 'bloom') as [Trap, Trap]
  sim.player.x = one.x
  sim.player.y = one.y
  const health = sim.player.health
  const near = foe(sim, one.x + 1, one.y),
    beyond = foe(sim, two.x + (two.x - one.x) * 0.8, two.y + (two.y - one.y) * 0.8)
  assert.ok(Math.hypot(beyond.x - one.x, beyond.y - one.y) > TRAP.bloom.reach + beyond.radius)
  sim['spring'](one)
  sim['spring'](one)
  assert.ok(near.active, 'the fuse gives time to step back')
  const seen = calm(sim, TRAP.bloom.fuse * 2 + 6)
  assert.equal(seen.filter((e) => e.type === 'explosion' && e.source === 'bloom').length, 2)
  assert.equal(near.active || beyond.active, false)
  assert.ok(sim.trapKills >= 2)
  assert.equal(sim.player.health, health)
  sim['spring'](one)
  assert.equal(one.litAt, 0, 'it has to grow back first')
})

test('the third stage grows frost instead of fire', () => {
  for (const [stage, element] of [
    [1, 'fire'],
    [3, 'ice'],
  ] as const) {
    const sim = field({ stage })
    sim['spring'](own(sim, 'bloom')[0]!)
    const burst = calm(sim, TRAP.bloom.fuse + 3).find((e) => e.type === 'explosion')
    assert.equal(burst?.element, element)
  }
})

test('the storm stone leaps from foe to foe and then rests', () => {
  const sim = field()
  const [stone] = own(sim, 'stone') as [Trap]
  const line = [2, 5, 8, 11].map((d) => foe(sim, stone.x + d, stone.y, 4000))
  sim['spring'](stone)
  assert.ok(line.every((e) => e.health < 4000))
  const after = line.map((e) => e.health)
  sim['spring'](stone)
  assert.deepEqual(
    line.map((e) => e.health),
    after,
  )
})

test('the teeth take only what is thrown onto them', () => {
  const sim = field()
  const [bed] = own(sim, 'teeth') as [Trap]
  sim.player.x = bed.x + 9
  sim.player.y = bed.y
  const walker = foe(sim, bed.x, bed.y),
    thrown = foe(sim, bed.x - 0.5, bed.y)
  thrown.knockX = 9
  const seen = calm(sim, 3)
  assert.ok(walker.active)
  assert.equal(thrown.active, false)
  assert.ok(seen.some((e) => e.type === 'kill' && e.source === 'teeth'))
  const brute = foe(sim, bed.x, bed.y, 5000)
  brute.kind = 'brute'
  brute.knockX = 9
  calm(sim, 2)
  assert.ok(brute.active && brute.health < 5000, 'a big one is hurt, not taken whole')
})

test('a cache opens to her hand or to a blow, once, and always holds a coupling', () => {
  for (const strike of [true, false]) {
    const sim = field()
    const cache = sim.caches.find((c) => c.phase === sim.phase)!
    sim.player.x = cache.x + 0.8
    sim.player.y = cache.y
    if (strike) sim['strikeTraps'](sim.player.x, sim.player.y, 2)
    else {
      calm(sim, 60)
      assert.equal(cache.openedAt, -1, 'it waits for her hand')
      sim.step({ ...idle, interact: true })
    }
    const seen = calm(sim, CACHE_TICKS + 2)
    assert.ok(cache.openedAt >= 0)
    if (!strike) assert.equal(seen.filter((e) => e.source === 'cache').length, 1)
    sim['openCache'](cache)
    calm(sim, 240)
    assert.ok(sim.spoils.couplings >= 1 && sim.spoils.couplings <= 3)
    assert.ok(sim.spoils.coins >= 3)
  }
})

test('grades rise with depth and are never certain', () => {
  const share = (depth: number) => {
    let sum = 0
    for (let i = 0; i < 1000; i++) sum += cacheGrade(i / 1000, depth)
    return sum / 1000
  }
  assert.ok(share(4) > share(0) && share(0) > 0.6 && share(8) < 2.2)
  assert.equal(cacheGrade(0, 8), 0)
  assert.equal(cacheGrade(0.999, 0), 4)
})

test('the golden scarab comes a few times, leaves when ignored and pays when caught', () => {
  const ignored = field()
  ignored['nextScarab'] = 0
  ignored.player.maxHealth = ignored.player.health = 1e6
  let seen = calm(ignored, 1)
  const first = ignored.scarab!
  assert.ok(first.gilded)
  assert.ok(seen.some((e) => e.gilded && e.type === 'warning' && e.power > 0))
  Object.assign(first, { health: 1e7, maxHealth: 1e7 })
  let closest = Infinity
  for (let i = 0; i < SCARAB.stay * 60; i++) {
    calm(ignored, 1, seen)
    if (first.gilded) closest = Math.min(closest, Math.hypot(first.x - ignored.player.x, first.y - ignored.player.y))
  }
  assert.ok(closest < 3.4, 'it dares to come close')
  seen = calm(ignored, 200)
  assert.ok(seen.some((e) => e.gilded && e.type === 'warning' && !e.power))
  assert.equal(ignored.scarabsCaught, 0)

  const caught = field()
  caught['nextScarab'] = 0
  calm(caught, 1)
  const prey = caught.scarab!
  caught['hit'](prey, 1e6, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  assert.equal(caught.scarabsCaught, 1)
  assert.equal(prey.active, false)
  const drops = caught['activePickups'].map((p) => p.kind)
  assert.ok(drops.includes('coupling') && drops.includes('coin'))
  assert.ok(caught['nextScarab'] > caught.tick + 60 * SCARAB.gap)
})

test('what Liv finds is hers whatever the outcome', () => {
  for (const outcome of ['death', 'victory'] as const) {
    const game = new Progression()
    const before = structuredClone(game.state)
    game.finishRun({
      stage: 1,
      outcome,
      xp: 0,
      spoils: { couplings: 3, coins: 17, finds: [{ kind: 'optic', rarity: 'Rare' }] },
    })
    assert.equal(game.state.workshop.couplings, before.workshop.couplings + 3)
    assert.ok(game.state.coins >= before.coins + 17)
    const added = game.state.inventory.items.filter((i) => !before.inventory.items.some((b) => b.id === i.id))
    assert.ok(added.some((i) => i.kind === 'optic' && i.rarity === 'Rare'))
  }
})

test('seating a part costs couplings by its rarity', () => {
  let last = 0
  for (const rarity of FIND_GRADES) {
    assert.ok(COUPLING_COST[rarity] >= last)
    last = COUPLING_COST[rarity]
  }
  const save = structuredClone(new Progression().state) as SaveState
  save.buildings.forge = BUILDINGS.forge.phases.length
  save.workshop.couplings = 2
  const part = { level: 1, mods: {} }
  save.inventory.items.push(
    { ...part, id: 'blade', kind: 'katana', rarity: 'Common' } as SaveState['inventory']['items'][number],
    { ...part, id: 'wrap-epic', kind: 'wrap', rarity: 'Epic' } as SaveState['inventory']['items'][number],
  )
  save.inventory.equipped.melee = 'blade'
  const poor = new Progression(save)
  const blade = 'blade'
  assert.equal(poor.attachMod(blade, 'wrap', 'wrap-epic'), false)
  const rich = structuredClone(save)
  rich.workshop.couplings = 4
  const game = new Progression(rich)
  assert.ok(game.attachMod(blade, 'wrap', 'wrap-epic'))
  assert.equal(game.state.workshop.couplings, 1)
})

test('a save from before the couplings starts with enough for its forge', () => {
  const save = structuredClone(new Progression().state) as SaveState
  delete (save.workshop as Partial<SaveState['workshop']>).couplings
  assert.equal(normalizeSave(save).workshop.couplings, 0)
  save.buildings.forge = BUILDINGS.forge.phases.length
  assert.equal(normalizeSave(save).workshop.couplings, 6)
})

test('the models are closed on themselves, small and lit where they should be', () => {
  for (const [name, make, most] of [
    ['bloom', bloomGeometry, 700],
    ['stone', stoneGeometry, 1100],
    ['teeth', teethGeometry, 1900],
    ['chest', chestGeometry, 400],
    ['lid', lidGeometry, 600],
    ['coupling', couplingGeometry, 400],
    ['case', caseGeometry, 200],
    ['coin', coinGeometry, 100],
    ['scarab', scarabGeometry, 1100],
    ['wing', wingGeometry, 100],
  ] as const) {
    const g = make()
    assert.ok(g.getAttribute('position').count / 3 <= most, name + ' has ' + g.getAttribute('position').count / 3)
    for (const key of ['position', 'normal', 'color', 'aLit'])
      assert.ok(
        [...g.getAttribute(key).array].every((v) => Number.isFinite(v)),
        name + ' ' + key,
      )
    assert.ok(
      [...g.getAttribute('aLit').array].some((v) => v > 0),
      name + ' glows',
    )
  }
})

test('one program and a fixed pool draw all of it', () => {
  const view = new SpoilsView()
  const sim = field()
  const discs: unknown[] = []
  const omens = { add: (...a: unknown[]) => discs.push(a) } as never
  sim.player.x = sim.player.y = 0
  sim['spring'](own(sim, 'bloom')[0]!)
  calm(sim, 4)
  view.begin(sim.elapsed)
  view.field(sim, omens)
  for (let i = 0; i < 200; i++)
    view.drop({ id: i, kind: 'coin', x: 0, y: 0, z: 0, landed: true, rx: 0, ry: 0, rz: 0 } as never, 1)
  view.finish()
  const meshes = view['batches'].map((b) => b.mesh)
  assert.equal(new Set(meshes.map((m) => m.material)).size, 1)
  for (const m of meshes) assert.ok(m.count <= m.instanceMatrix.count)
  assert.ok(discs.length >= 1, 'the lit bloom marks its reach')
  view.dispose()
})
