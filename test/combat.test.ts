import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type InputFrame, type WeaponId } from '../src/combat.ts'

const idle: InputFrame = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }

function advance(sim: CombatSim, ticks: number, input: InputFrame = idle) {
  for (let i = 0; i < ticks; i += 1) sim.step(input)
}

test('fixed-tick movement is reproducible and remains inside the arena', () => {
  const first = new CombatSim({ seed: 5 })
  const second = new CombatSim({ seed: 5 })
  const input = { ...idle, moveX: 8, moveY: 8 }
  advance(first, 240, input)
  advance(second, 240, input)
  assert.deepEqual(first.player, second.player)
  assert.deepEqual(first.enemies, second.enemies)
  assert.equal(first.elapsed, 4)
  assert.ok(Math.hypot(first.player.x, first.player.y) <= first.arenaRadius)
})

test('dash uses movement direction and requires a fresh press', () => {
  const sim = new CombatSim()
  sim.step({ ...idle, moveX: -1, dash: true })
  assert.ok(sim.player.x < -0.2)
  assert.ok(sim.player.invulnerable > 0)
  assert.ok(sim.events.some((event) => event.type === 'dash'))
  advance(sim, 100, { ...idle, dash: true })
  assert.equal(sim.player.dashCooldown, 0)
  assert.ok(!sim.events.some((event) => event.type === 'dash'))
})

test('firearms apply their magazine counts and schedule a reload', () => {
  const magazines: Partial<Record<WeaponId, number>> = { pistol: 12, shotgun: 5, machineGun: 36, rocket: 2 }
  for (const [weapon, magazine] of Object.entries(magazines)) {
    const sim = new CombatSim({ primary: weapon as WeaponId })
    assert.equal(sim.player.magazine, magazine)
    sim.step({ ...idle, attack: true })
    assert.equal(sim.player.magazine, magazine - 1)
    assert.ok(sim.events.some((event) => event.type === 'attack' && event.weapon === weapon))
    sim.step({ ...idle, reload: true })
    assert.ok(sim.player.reloadTimer > 0)
    advance(sim, 180)
    assert.equal(sim.player.magazine, magazine)
    assert.ok(sim.player.reserve > 0)
  }
})

test('katana hits produce scores and defeated enemies reuse a dedicated pool', () => {
  const sim = new CombatSim({ damageMultiplier: 12, maxHealth: 500 })
  const pool = sim.enemies
  let attacked = false
  let killed = false
  for (let i = 0; i < 480; i += 1) {
    const enemy = pool.find((entry) => entry.active)
    const aimX = enemy ? enemy.x - sim.player.x : 1
    const aimY = enemy ? enemy.y - sim.player.y : 0
    sim.step({ ...idle, aimX, aimY, attack: true })
    attacked ||= sim.events.some((event) => event.type === 'hit')
    killed ||= sim.events.some((event) => event.type === 'kill')
    const card = sim.cardChoices[0]
    if (card) sim.chooseCard(card.id)
  }
  assert.ok(attacked)
  assert.ok(killed)
  assert.ok(sim.score > 0)
  assert.equal(sim.enemies, pool)
})

test('a level pauses the simulation and lets the player choose one of three cards', () => {
  const sim = new CombatSim()
  sim.xp = sim.xpRequired
  sim.step(idle)
  assert.equal(sim.status, 'cards')
  assert.equal(sim.cardChoices.length, 3)
  assert.equal(new Set(sim.cardChoices.map((card) => card.id)).size, 3)
  const time = sim.elapsed
  advance(sim, 90)
  assert.equal(sim.elapsed, time)
  const choice = sim.cardChoices[0]
  assert.ok(choice)
  assert.equal(sim.chooseCard('missing'), false)
  assert.equal(sim.chooseCard(choice.id), true)
  assert.equal(sim.status, 'active')
  assert.equal(sim.chooseCard(choice.id), false)
})

test('objectives charge nearby and pay their award once', () => {
  const sim = new CombatSim()
  const objective = sim.objectives.find((entry) => entry.kind === 'rune')
  assert.ok(objective)
  assert.equal(sim.interact(), false)
  sim.player.x = objective.x
  sim.player.y = objective.y
  for (let i = 0; i < 200; i += 1) {
    sim.interact()
    sim.step(idle)
  }
  assert.equal(objective.complete, true)
  const loot = { ...sim.securedLoot }
  assert.equal(sim.interact(), false)
  assert.deepEqual(sim.securedLoot, loot)
})

test('endless checkpoints fire once at the configured active times', () => {
  const sim = new CombatSim({ endless: true, maxHealth: 1e6, autoPowers: { aura: 0 } })
  const checkpoints: number[] = []
  for (let i = 0; i < 240 * 60; i += 1) {
    sim.step(idle)
    for (const event of sim.events) {
      if (event.type === 'checkpoint') checkpoints.push(event.power)
    }
  }
  assert.deepEqual(checkpoints, [1, 2, 4])
})

test('campaign spawns a boss in its final phase and supports victory', () => {
  const sim = new CombatSim({ duration: 6, maxHealth: 500, primary: 'pistol', damageMultiplier: 100 })
  let bossSeen = false
  for (let i = 0; i < 20 * 60 && sim.status !== 'victory'; i += 1) {
    const boss = sim.enemies.find((entry) => entry.active && entry.kind === 'boss')
    bossSeen ||= Boolean(boss)
    sim.step({
      ...idle,
      aimX: boss ? boss.x - sim.player.x : 1,
      aimY: boss ? boss.y - sim.player.y : 0,
      attack: Boolean(boss),
    })
    const card = sim.cardChoices[0]
    if (card) sim.chooseCard(card.id)
  }
  assert.equal(sim.phase, 3)
  assert.equal(bossSeen, true)
  assert.equal(sim.status, 'victory')
})

test('directional specials use the swipe direction independently of aim', () => {
  const sim = new CombatSim({ primary: 'pistol' })
  sim.step({ ...idle, special: true, specialX: 0, specialY: -1 })
  const effect = sim.events.find((event) => event.type === 'special')
  assert.ok(effect)
  assert.equal(effect.dx, 0)
  assert.equal(effect.dy, -1)
  assert.equal(sim.player.aimX, 1)
  assert.equal(sim.player.aimY, 0)
  assert.ok(sim.projectiles.some((projectile) => projectile.active && projectile.vy < 0))
})

test('an active expedition pet follows and applies electrical support', () => {
  assert.equal(new CombatSim().pet, null)
  const sim = new CombatSim({ pet: true })
  const pet = sim.pet
  assert.ok(pet)
  const startingX = pet.x
  let helped = false
  for (let i = 0; i < 170; i += 1) {
    sim.step(i < 100 ? idle : { ...idle, moveX: 1 })
    helped ||= sim.events.some((event) => event.type === 'hit' && event.element === 'electric')
  }
  assert.ok(pet.x > startingX)
  assert.ok(helped)
})

test('collecting additional copies merges a card in place into an evolution', () => {
  const sim = new CombatSim()
  for (let count = 0; count < 60 && (sim.cardLevels.edge ?? 0) < 3; count += 1) {
    sim.xp = sim.xpRequired
    sim.step(idle)
    const choice = sim.cardChoices.find((card) => card.id === 'edge') ?? sim.cardChoices[0]
    assert.ok(choice)
    if (choice.id === 'edge') assert.equal(choice.nextLevel, (sim.cardLevels.edge ?? 0) + 1)
    assert.equal(sim.chooseCard(choice.id), true)
  }
  assert.equal(sim.cardLevels.edge, 3)
})

test('campaign opens its boss window at 80 percent and stops exactly at the deadline', () => {
  const sim = new CombatSim({ duration: 10, maxHealth: 500, autoPowers: { aura: 0 } })
  advance(sim, 479)
  assert.ok(!sim.enemies.some((enemy) => enemy.active && enemy.kind === 'boss'))
  sim.step(idle)
  assert.ok(sim.enemies.some((enemy) => enemy.active && enemy.kind === 'boss'))
  advance(sim, 120)
  assert.equal(sim.elapsed, 10)
  assert.equal(sim.status, 'dead')
  assert.equal(sim.endReason, 'timeout')
  sim.step(idle)
  assert.equal(sim.elapsed, 10)
})

test('charging a rune opens the first gate before its normal pacing deadline', () => {
  const sim = new CombatSim({ duration: 20, maxHealth: 500 })
  const rune = sim.objectives.find((objective) => objective.kind === 'rune')
  assert.ok(rune)
  sim.player.x = rune.x
  sim.player.y = rune.y
  advance(sim, 5 * 60, { ...idle, interact: true })
  assert.equal(rune.complete, true)
  assert.equal(sim.phase, 2)
})

test('automatic survivor powers deal damage without a manual attack', () => {
  const sim = new CombatSim({
    maxHealth: 500,
    damageMultiplier: 0.6,
    autoPowers: { aura: 1, meteor: 1, waterfall: 1, lightning: 1 },
  })
  const landed = new Set<string>()
  let damage = false
  let manualAttack = false
  for (let tick = 0; tick < 360; tick += 1) {
    sim.step(idle)
    for (const event of sim.events) {
      if (event.type === 'power' && event.powerPhase === 'impact' && event.powerId) landed.add(event.powerId)
      damage ||= event.type === 'hit' && Boolean(event.powerId)
      manualAttack ||= event.type === 'attack'
    }
    const card = sim.cardChoices[0]
    if (card) sim.chooseCard(card.id)
  }
  assert.deepEqual(landed, new Set(['aura', 'meteor', 'waterfall', 'lightning']))
  assert.ok(damage)
  assert.equal(manualAttack, false)
})

test('the first reward offers distinct automatic powers with visible rarity', () => {
  const sim = new CombatSim()
  sim.xp = sim.xpRequired
  sim.step(idle)
  assert.equal(sim.powerLevels.aura, 1)
  assert.ok(sim.cardChoices.every((card) => card.kind === 'power' && card.rarity !== undefined))
  const meteor = sim.cardChoices.find((card) => card.id === 'meteor')
  assert.ok(meteor)
  assert.equal(sim.chooseCard(meteor.id), true)
  assert.equal(sim.powerLevels.meteor, 1)
})

test('shock and electric-shot upgrades change manual projectile combat', () => {
  const sim = new CombatSim({ primary: 'pistol', maxHealth: 999, autoPowers: { aura: 0 }, damageMultiplier: 0.3 })
  for (let count = 0; count < 60 && !(sim.cardLevels['electric-shot'] && sim.cardLevels.shock); count += 1) {
    sim.xp = sim.xpRequired
    sim.step(idle)
    const desired = sim.cardChoices.find((card) => (
      (card.id === 'electric-shot' || card.id === 'shock') && !sim.cardLevels[card.id]
    ))
    const card = desired ?? sim.cardChoices.find((choice) => choice.kind === 'stat') ?? sim.cardChoices[0]
    assert.ok(card)
    sim.chooseCard(card.id)
  }
  assert.ok(sim.cardLevels['electric-shot'])
  assert.ok(sim.cardLevels.shock)

  const enemy = sim.enemies.find((entry) => entry.active)
  assert.ok(enemy)
  sim.step({ ...idle, aimX: enemy.x, aimY: enemy.y, attack: true })
  assert.ok(sim.projectiles.some((projectile) => projectile.active && projectile.element === 'electric'))
  let shock = false
  for (let tick = 0; tick < 90; tick += 1) {
    sim.step(idle)
    shock ||= sim.events.some((event) => event.powerId === 'shock')
  }
  assert.ok(shock)
})

test('a dry gun automatically switches to a loaded backup before using the katana', () => {
  const sim = new CombatSim({
    primary: 'rocket', secondary: 'katana', loadout: ['rocket', 'shotgun', 'pistol'],
    maxHealth: 1e6, damageMultiplier: 0, autoPowers: { aura: 0 },
  })
  const attack = { ...idle, attack: true }
  const attacks = new Set<WeaponId | 'enemy'>()
  for (let tick = 0; tick < 1900; tick += 1) {
    sim.step(attack)
    for (const event of sim.events) {
      if (event.type === 'attack') attacks.add(event.weapon)
    }
  }
  assert.deepEqual(sim.loadout, ['rocket', 'shotgun', 'pistol', 'katana'])
  assert.deepEqual([...attacks], ['rocket', 'shotgun'])
  assert.equal(sim.currentWeapon, 'shotgun')
})

test('projectiles stop at the nearest scenery segment impact', () => {
  const segments: number[][] = []
  const sim = new CombatSim({
    primary: 'pistol', autoPowers: { aura: 0 },
    traceScenery: (...segment: number[]) => {
      segments.push(segment)
      return 0.5
    },
  })
  sim.step({ ...idle, attack: true })
  assert.equal(segments.length, 1)
  assert.ok(segments[0][2] > segments[0][0])
  assert.ok(!sim.projectiles.some((projectile) => projectile.active))
})

test('only a penetrating hit carries an exit point beyond its entry', () => {
  function firstHit(ammo: 'standard' | 'armor') {
    const sim = new CombatSim({ primary: 'pistol', ammo, autoPowers: { aura: 0 } })
    sim.step(idle)
    const enemy = sim.enemies.find((entry) => entry.active)
    assert.ok(enemy)
    sim.step({ ...idle, aimX: enemy.x, aimY: enemy.y, attack: true })
    for (let tick = 0; tick < 30; tick += 1) {
      const hit = sim.events.find((event) => event.type === 'hit')
      if (hit) return { ...hit }
      sim.step(idle)
    }
    assert.fail('Expected a projectile hit')
  }

  const standard = firstHit('standard')
  assert.equal(standard.exitX, undefined)
  assert.equal(standard.exitY, undefined)
  const penetrating = firstHit('armor')
  assert.ok(penetrating.exitX !== undefined && penetrating.exitY !== undefined)
  assert.equal(penetrating.exitZ, penetrating.z)
  const exitAlongTravel = (penetrating.exitX - penetrating.x) * penetrating.dx
    + (penetrating.exitY - penetrating.y) * penetrating.dy
  assert.ok(exitAlongTravel > 0.4)
})
