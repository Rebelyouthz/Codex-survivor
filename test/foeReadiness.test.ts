import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, DEPTH_SECONDS } from '../src/combat.ts'
import { BREEDS, SPECIES, type Breed } from '../src/bestiary.ts'
import { isWeaver } from '../src/weaverDamage.ts'
import { rites } from '../src/wardenFinale.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }

test('a late download cannot enter the pool invisibly, use a generation, or change a living body', () => {
  const ready = new Set<Breed>()
  const sim = new CombatSim({ seed: 148, creatureReady: id => ready.has(id), hunterReady: () => false })
  const before = sim['randomState']
  for (const kind of ['grunt', 'shooter', 'wing', 'seer', 'boss'] as const) {
    for (let i = 0; i < 80; i++) assert.equal(sim['spawnEnemy'](kind, 5), false)
  }
  assert.equal(sim['spawnEnemy']('grunt', 4, undefined, 'bones'), false)
  assert.equal(sim['randomState'], before)
  assert.equal(sim['enemyFree'].length, sim.enemies.length)
  assert.equal(sim.enemyCount, 0)
  ready.add('hollow')
  assert.ok(sim['spawnEnemy']('grunt', 4, 0))
  const runner = sim['activeEnemies'][0]!
  assert.equal(runner.generation, 1)
  assert.equal(runner.guise, 'hollow')
  assert.ok(runner.swarm)
  ready.add('goblin')
  for (let i = 0; i < 8; i++) sim.step(idle)
  assert.equal(runner.guise, 'hollow')
  sim['kill'](runner, 'pistol', 'physical', 1, 0, 'core')
  assert.equal(sim.events.find(e => e.type === 'kill')?.guise, 'hollow')
  assert.ok(sim['spawnEnemy']('grunt', 4, 0))
  assert.equal(sim['activeEnemies'].at(-1)?.guise, 'goblin')
})

test('only embedded spiders are available to ram and brute when the network is down', () => {
  const sim = new CombatSim({ route: true, profileLevel: 8, creatureReady: () => false, hunterReady: () => false })
  sim.tick = 100 * 60
  for (let i = 0; i < 12; i++) assert.ok(sim['spawnEnemy'](i % 2 ? 'brute' : 'ram', 5))
  assert.ok(sim['activeEnemies'].every(isWeaver))
  assert.ok(sim['callChampion'](true))
  assert.ok(isWeaver(sim.champions[0]!))
  assert.ok(sim['activeEnemies'].every(isWeaver))
})

test('a missing debut cannot block another ready species or advance the king’s turn', () => {
  const ready = new Set<Breed>(['bones'])
  const sim = new CombatSim({ route: true, creatureReady: id => ready.has(id) })
  sim.tick = 60 * Math.max(100, SPECIES.king.from)
  const kingDue = sim['nextKing']
  assert.ok(sim['unleash']())
  assert.ok(sim['activeEnemies'].every(e => e.breed === 'bones'))
  assert.equal(sim['nextKing'], kingDue)
  assert.equal(sim['met'], 1 << BREEDS.indexOf('bones'))
  ready.add('king')
  assert.ok(sim['unleash']())
  assert.equal(sim['activeEnemies'].at(-1)?.breed, 'king')
  assert.ok(sim['nextKing'] > sim.elapsed)
})

test('a marked trial starts only with its own live target, even offline or at capacity', () => {
  for (const full of [false, true]) {
    const sim = new CombatSim({ route: true, expedition: true, profileLevel: 4, seed: 2, creatureReady: () => false })
    const altar = sim.altars[0]!
    altar.trial = 'marked'
    if (full) {
      for (const _ of sim.enemies) assert.ok(sim['spawnEnemy']('ram', 5))
      sim['beginTrial'](altar)
      assert.equal(sim.trial, undefined)
      assert.equal(sim['markedFoe'], undefined)
      assert.equal(altar.state, 'waiting')
      sim['releaseEnemy'](sim['activeEnemies'][0]!)
      sim.tick = altar.readyAt
    }
    sim['beginTrial'](altar)
    const target = sim['markedFoe']!
    assert.ok(target?.active && isWeaver(target))
    assert.equal(sim.trial?.progress, 0)
    sim['kill'](target, 'katana', 'physical', 1, 0, 'core')
    assert.equal(sim.trial?.progress, 1)
  }
})

test('a campaign duel blocked by loading never evicts an active fighter until the boss can enter', () => {
  let ready = false
  const sim = new CombatSim({ route: true, creatureReady: breed => ready && breed === 'king' })
  sim.phase = 3
  sim.kills = sim.bossGoal
  for (const o of sim.objectives) o.complete = true
  for (const _ of sim.enemies) assert.ok(sim['spawnEnemy']('ram', 5))
  for (let i = 0; i < 100; i++) sim['updatePacing']()
  assert.equal(sim.enemyCount, sim.enemies.length)
  assert.equal(sim.bossSpawned, false)
  assert.equal(sim.status, 'active')
  ready = true
  sim['updatePacing']()
  assert.equal(sim.enemyCount, 1)
  assert.equal(sim['activeEnemies'][0]?.guise, 'king')
  assert.equal(sim.kills, sim.bossGoal)
})

test('non-route trials continue playing during loading and get the correct warden on every map', () => {
  for (const [map, rite] of rites.entries()) {
    let ready = false
    const sim = new CombatSim({ stage: map + 1, trainingOpening: true, duration: 30,
      creatureReady: id => ready && id === rite.body })
    sim.tick = 24 * 60
    sim['spawnTimer'] = Infinity
    for (let i = 0; i < 120; i++) sim.step(idle)
    assert.equal(sim.tick, 26 * 60)
    assert.equal(sim.bossSpawned, false)
    assert.equal(sim.enemyCount, 0)
    assert.equal(sim.player.health, sim.player.maxHealth)
    assert.equal(sim.status, 'active')
    ready = true
    sim.step(idle)
    const warden = sim['activeEnemies'][0]!
    assert.ok(sim.bossSpawned)
    assert.equal(warden.guise, rite.body)
    assert.equal(warden.bulk, rite.height / SPECIES[rite.body].height)
  }
})

test('Endless keeps the depth warden due until its own model arrives', () => {
  let ready = false
  const sim = new CombatSim({ endless: true, creatureReady: id => ready && id === 'reptile' })
  sim.tick = DEPTH_SECONDS * 60
  sim['updatePacing']()
  sim.tick += 10 * 60
  sim['updatePacing']()
  assert.equal(sim['wardenDepth'], 1)
  assert.equal(sim.realm, 2)
  assert.ok(!sim['activeEnemies'].some(e => e.kind === 'boss'))
  ready = true
  sim['updatePacing']()
  assert.equal(sim['wardenDepth'], 2)
  assert.equal(sim['activeEnemies'].find(e => e.kind === 'boss')?.guise, 'reptile')
})

test('offline rooms keep their count and HP budget and never clear with a living foe', () => {
  for (const stage of [1, 2, 3, 4]) {
    const sim = new CombatSim({ stage, passage: 'trail', creatureReady: () => false, hunterReady: () => false })
    const room = sim.passage!
    let seen = 0
    for (let i = 0; i < 4500 && !room.clear; i++) {
      sim['runPassage'](room)
      const enemy = sim['activeEnemies'][0]
      if (!enemy) continue
      assert.equal(room.clear, false)
      assert.ok(isWeaver(enemy))
      assert.equal(enemy.maxHealth, room.units[seen++]!.hp)
      sim['releaseEnemy'](enemy)
    }
    assert.equal(seen, room.units.length)
    assert.ok(room.clear)
  }
})

test('no false sweep or scarab reward opportunity until their own meshes arrive', () => {
  let loaded = false
  const sim = new CombatSim({ route: true, profileLevel: 6, flightReady: () => loaded, creatureReady: () => false })
  sim.tick = 180 * 60
  sim['callScarab']()
  assert.equal(sim['scarabs'], 0)
  assert.equal(sim['hive'].open, false)
  assert.equal(sim['hatch']('gorefly', 2, 2), undefined)
  assert.equal(sim.enemyCount, 0)
  loaded = true
  assert.ok(sim['hive'].open)
  sim['callScarab']()
  assert.equal(sim['scarabs'], 1)
  assert.ok(sim['hatch']('spitter', 2, 2))
  assert.equal(sim.enemyCount, 2)
  assert.ok(sim['activeEnemies'].every(e => (e.bug || e.gilded) && !e.guise))
})

test('guard practice keeps its actual melee, spider and diving targets', () => {
  const foe = (move: Parameters<typeof CombatSim.guardLesson>[0]) => CombatSim.guardLesson(move)['activeEnemies'][0]!
  assert.equal(foe({ type: 'dive' }).guise, 'mothman')
  assert.ok(foe({ type: 'melee', kind: 'grunt' }).guise)
  assert.ok(isWeaver(foe({ type: 'melee', kind: 'brute' })))
})
