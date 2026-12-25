import test from 'node:test'
import assert from 'node:assert/strict'
import { CLEAR_RADIUS, CombatSim, expeditionXp, type InputFrame, type WeaponId } from '../src/combat.ts'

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

test('walking ramps up smoothly, reverses on command and sheds momentum when released', () => {
  const sim = new CombatSim({ moveSpeed: 6 })
  const right = { ...idle, moveX: 1 }
  sim.step(right)
  const first = sim.player.x
  assert.ok(first > 0 && first < 0.1)
  sim.step(right)
  assert.ok(sim.player.x - first > first)
  advance(sim, 10, right)
  const turn = sim.player.x
  sim.step({ ...idle, moveX: -1 })
  assert.ok(sim.player.x < turn)
  advance(sim, 10, right)
  const release = sim.player.x
  advance(sim, 10)
  assert.ok(sim.player.x > release && sim.player.x - release < 0.1)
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
  const magazines: Partial<Record<WeaponId, number>> = {
    pistol: 12,
    smg: 24,
    shotgun: 5,
    machineGun: 36,
    rifle: 20,
    rocket: 2,
  }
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

test('a held attack fires on its ready tick without an extra frame of cooldown', () => {
  const sim = new CombatSim({ primary: 'pistol' })
  const attacks: number[] = []
  for (let tick = 0; tick <= 36; tick++) {
    sim.step({ ...idle, attack: true })
    if (sim.events.some((event) => event.type === 'attack')) attacks.push(tick)
  }
  assert.deepEqual(attacks, [0, 12, 24, 36])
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
  const sim = new CombatSim({ pet: { species: 'sparkwing', grade: 0, level: 1, traits: [] } })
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
    const desired = sim.cardChoices.find(
      (card) => (card.id === 'electric-shot' || card.id === 'shock') && !sim.cardLevels[card.id],
    )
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
    primary: 'rocket',
    secondary: 'katana',
    loadout: ['rocket', 'shotgun', 'pistol'],
    maxHealth: 1e6,
    damageMultiplier: 0,
    autoPowers: { aura: 0 },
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
    primary: 'pistol',
    autoPowers: { aura: 0 },
    traceScenery: (x0, y0, x1, y1, power) => {
      segments.push([x0, y0, x1, y1, power])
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
  const exitAlongTravel =
    (penetrating.exitX - penetrating.x) * penetrating.dx + (penetrating.exitY - penetrating.y) * penetrating.dy
  assert.ok(exitAlongTravel > 0.4)
})

test('the trial earns its first power through normal attacks and XP pickups', () => {
  const sim = new CombatSim({
    seed: 874,
    duration: 240,
    trainingOpening: true,
    primary: 'pistol',
    autoPowers: { aura: 0 },
  })
  assert.equal(sim.xp, 0)
  assert.equal(sim.xpRequired, 12)
  let kills = 0
  let collectedXp = 0
  for (let tick = 0; tick < 7 * 60 && sim.status === 'active'; tick += 1) {
    const target = sim.enemies.find((enemy) => enemy.active)
    const drop = sim.pickups.find((pickup) => pickup.active && pickup.kind === 'xp')
    const toward = drop ?? target
    const aimX = target ? target.x - sim.player.x : 1
    const aimY = target ? target.y - sim.player.y : 0
    sim.step({
      ...idle,
      moveX: toward ? toward.x - sim.player.x : 0,
      moveY: toward ? toward.y - sim.player.y : 0,
      aimX,
      aimY,
      attack: tick > 40 && Boolean(target),
    })
    for (const event of sim.events) {
      if (event.type === 'kill' && event.weapon === 'pistol') kills += 1
      if (event.type === 'pickup' && event.message === 'xp') collectedXp += event.power
    }
  }
  assert.equal(sim.status, 'cards')
  assert.ok(kills >= 2)
  assert.ok(collectedXp >= 12)
  assert.equal(sim.cardChoices.length, 3)
  assert.ok(sim.cardChoices.every((card) => card.kind === 'power'))
})

test('the trial opening separates enemy attacks and leaves room to recover after idle mistakes', () => {
  const sim = new CombatSim({ seed: 61, duration: 240, trainingOpening: true, autoPowers: { aura: 0 } })
  let firstHurt = Infinity
  let maximumThreats = 0
  let maximumWindups = 0
  for (let tick = 0; tick < 10 * 60; tick += 1) {
    sim.step(idle)
    const active = sim.enemies.filter((enemy) => enemy.active)
    assert.ok(active.every((enemy) => enemy.kind === 'grunt'))
    maximumThreats = Math.max(maximumThreats, active.length)
    maximumWindups = Math.max(maximumWindups, active.filter((enemy) => enemy.telegraph > 0).length)
    if (sim.events.some((event) => event.type === 'hurt')) firstHurt = Math.min(firstHurt, sim.elapsed)
  }
  assert.ok(firstHurt >= 1.3 && firstHurt < 4)
  assert.ok(maximumThreats >= 2 && maximumThreats <= 3)
  assert.equal(maximumWindups, 1)
  assert.ok(sim.player.health >= 45)

  const injuredHealth = sim.player.health
  let restorativeDropCollected = false
  for (let tick = 0; tick < 110 && sim.status === 'active'; tick += 1) {
    // The step into a cut can clear the field before the drop has landed; Liv then waits for it.
    const target = sim.enemies.find((enemy) => enemy.active)
    sim.step(target ? { ...idle, attack: true, aimX: target.x - sim.player.x, aimY: target.y - sim.player.y } : idle)
    restorativeDropCollected ||= sim.events.some(
      (event) => event.type === 'pickup' && event.message === 'health' && event.power > 12,
    )
  }
  assert.ok(restorativeDropCollected)
  assert.ok(sim.player.health > injuredHealth)
})

test('default runs and Endless retain the regular XP threshold and spawn sequence', () => {
  const campaign = new CombatSim({ seed: 61, duration: 240 })
  assert.equal(campaign.xpRequired, 24)
  const endless = new CombatSim({ seed: 61, endless: true, autoPowers: { aura: 0 } })
  const optedInEndless = new CombatSim({ seed: 61, endless: true, trainingOpening: true, autoPowers: { aura: 0 } })
  assert.equal(optedInEndless.xpRequired, 24)
  advance(endless, 8 * 60)
  advance(optedInEndless, 8 * 60)
  assert.deepEqual(endless.enemies, optedInEndless.enemies)
  assert.deepEqual(endless.player, optedInEndless.player)
})

test('expedition opens with just the blade, then the first level offers a manual, automatic and passive choice', () => {
  const sim = new CombatSim({ expedition: true })
  assert.equal(sim.duration, 900)
  assert.deepEqual(sim.loadout, ['katana'])
  assert.equal(sim.powerLevels.aura, 0)
  sim.step({ ...idle, swap: true, special: true })
  assert.equal(sim.currentWeapon, 'katana')
  assert.ok(!sim.events.some((e) => e.type === 'special'))
  sim.xp = sim.xpRequired
  const nearby = sim.enemies.find((e) => e.active)!
  nearby.x = 1
  nearby.y = 0
  sim.step(idle)
  assert.equal(sim.status, 'surge')
  assert.ok(sim.player.invulnerable > 0)
  assert.equal(sim.cardChoices.length, 0)
  advance(sim, 16)
  assert.ok(nearby.health < nearby.maxHealth)
  assert.ok(nearby.knockX > 0)
  assert.equal(sim.status, 'surge')
  advance(sim, 45)
  assert.deepEqual(
    sim.cardChoices.map((c) => c.kind),
    ['manual', 'power', 'stat'],
  )
  const chosen = sim.cardChoices[0].id
  assert.ok(sim.chooseCard(chosen))
  assert.equal(sim.currentWeapon, chosen)
  sim.step({ ...idle, swap: true })
  assert.equal(sim.currentWeapon, 'katana')
})

function levelUp(sim: CombatSim) {
  sim.xp = sim.xpRequired
  advance(sim, 55)
  assert.equal(sim.status, 'cards')
  assert.equal(sim.cardChoices.length, 3)
  assert.equal(new Set(sim.cardChoices.map((choice) => choice.id)).size, 3)
  return sim.cardChoices
}

test('new expeditions offer the next missing manual in order, even after a skipped offer', () => {
  const order = ['pistol', 'smg', 'shotgun', 'machineGun', 'rifle', 'rocket', 'prism', 'frost']
  for (const seed of [1, 119, 712345]) {
    const sim = new CombatSim({ expedition: true, seed })
    assert.equal(sim.xpRequired, expeditionXp(0))
    const [first, power] = levelUp(sim)
    assert.equal(first.id, 'pistol')
    assert.ok(sim.chooseCard(power.id))
    for (const id of order) {
      const [manual, automatic, passive] = levelUp(sim)
      assert.equal(manual.kind, 'manual')
      assert.equal(manual.id, id)
      assert.equal(manual.level, 0)
      assert.equal(automatic.kind, 'power')
      assert.ok(!['nova', 'rift'].includes(automatic.id))
      assert.ok(['stat', 'weapon'].includes(passive.kind))
      assert.ok(sim.chooseCard(id))
      assert.equal(sim.currentWeapon, id)
    }
    assert.deepEqual(sim.loadout, ['katana', ...order])
    const [upgrade] = levelUp(sim)
    assert.equal(upgrade.kind, 'manual')
    assert.equal(upgrade.nextLevel, 2)
    assert.ok(sim.chooseCard(upgrade.id))
    assert.equal(sim.loadout.length, 9)
  }
})

test('a forged favorite skips ahead once, then the regular order resumes and discoveries retain their bonus', () => {
  const sim = new CombatSim({
    expedition: true,
    favorite: 'smg',
    autoPowers: { aura: 8, meteor: 8, waterfall: 8, lightning: 8, quake: 8 },
    discoveries: [{ id: 'nova', rarity: 'Legendary' }],
  })
  const [favorite, discovery] = levelUp(sim)
  assert.equal(favorite.id, 'smg')
  assert.equal(discovery.id, 'nova')
  assert.equal(discovery.nextLevel, 3)
  assert.ok(sim.chooseCard(favorite.id))
  assert.equal(levelUp(sim)[0].id, 'pistol')
  assert.ok(sim.chooseCard('pistol'))
  assert.equal(levelUp(sim)[0].id, 'shotgun')
  assert.ok(sim.chooseCard('nova'))
  assert.equal(sim.powerLevels.nova, 3)
})

test('a declined favorite expires and full power ranks still leave three distinct cards', () => {
  const sim = new CombatSim({
    expedition: true,
    favorite: 'rifle',
    autoPowers: { aura: 8, meteor: 8, waterfall: 8, lightning: 8, quake: 8 },
  })
  for (let index = 0; index < 15; index++) {
    const [manual, bonus] = levelUp(sim)
    assert.equal(manual.id, index === 0 ? 'rifle' : 'pistol')
    assert.ok(bonus.kind === 'stat' || bonus.kind === 'weapon')
    assert.ok(sim.chooseCard(bonus.id))
  }
})

test('the two new manuals have distinct special effects that spend the earned charge', () => {
  for (const weapon of ['smg', 'rifle'] as const) {
    const sim = new CombatSim({ expedition: true, favorite: weapon })
    levelUp(sim)
    assert.ok(sim.chooseCard(weapon))
    sim.charge = 12
    sim.step({ ...idle, special: true })
    assert.equal(sim.charge, 0)
    const effect = sim.events.find((event) => event.type === 'special')
    assert.ok(effect?.message && effect.weapon === weapon)
    const shots = sim.projectiles.filter((p) => p.active && p.weapon === weapon)
    assert.ok(shots.length > 1)
    assert.ok(shots.every((p) => p.element === effect.element))
    assert.ok(shots.every((p) => (weapon === 'smg' ? p.element === 'electric' : p.hitsRemaining > 1)))
  }
})

test('expedition specials accumulate in three kill tiers and spend only on deliberate use', () => {
  const sim = new CombatSim({ expedition: true, damageMultiplier: 200 })
  // The opening eases in, so give the kill tiers the first half minute.
  for (let i = 0; i < 2400 && sim.specialTier < 3; i++) {
    for (const e of sim.enemies)
      if (e.active) {
        e.x = 1
        e.y = 0
      }
    sim.step({ ...idle, attack: true })
    if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[2].id)
  }
  assert.equal(sim.specialTier, 3)
  sim.step({ ...idle, special: true })
  assert.equal(sim.specialTier, 0)
  assert.equal(sim.events.find((e) => e.type === 'special')?.power, 3)
})

test('blocking is learned, and the raised guard turns toward the attack by itself', () => {
  function receive(x: number, skills: string[]) {
    const sim = new CombatSim({ expedition: true, skills })
    sim.step(idle)
    const e = sim.enemies.find((e) => e.active)!
    e.x = x
    e.y = 0
    e.telegraph = 0.01
    sim.step({ ...idle, block: true })
    return { health: sim.player.health, aim: sim.player.aimX, blocking: sim.player.blocking }
  }
  const untrained = receive(0.7, [])
  assert.equal(untrained.blocking, false)
  assert.ok(untrained.health < 100)
  assert.equal(receive(0.7, ['block']).health, 100)
  // The stick still points right, but the guard meets the attacker on the left.
  const behind = receive(-0.7, ['block'])
  assert.equal(behind.health, 100)
  assert.ok(behind.aim < -0.9)
})

test('airborne patrols appear in the opening, stay elevated and fire in fans', () => {
  const sim = new CombatSim({ expedition: true, maxHealth: 99999, seed: 100 })
  let airborne = false,
    volley = false
  for (let i = 0; i < 2200; i++) {
    sim.step(idle)
    airborne ||= sim.enemies.some((e) => e.active && e.kind === 'wing' && e.z > 0.6)
    volley ||= sim.projectiles.some((p) => p.active && !p.friendly && p.element === 'ice')
  }
  assert.ok(airborne && volley)
})

test('the level wave moves targets before cards pause the screen', () => {
  const sim = new CombatSim({ expedition: true })
  sim.step(idle)
  const target = sim.enemies.find((e) => e.active)!
  target.x = 1
  target.y = 0
  sim.xp = sim.xpRequired
  advance(sim, 60)
  assert.equal(sim.status, 'cards')
  assert.ok(target.x > 2.5)
})

test('the equipped blueprint is offered first, and custom magazine and element work after the pick', () => {
  const sim = new CombatSim({
    expedition: true,
    favorite: 'prism',
    bonuses: { prism: { damage: 1.2, speed: 1, precision: 1, magazine: 4 } },
    bladeElement: 'fire',
  })
  sim.step({ ...idle, attack: true })
  assert.equal(sim.events.find((e) => e.type === 'attack')?.element, 'fire')
  sim.xp = sim.xpRequired
  advance(sim, 58)
  assert.equal(sim.cardChoices[0].id, 'prism')
  assert.ok(sim.chooseCard('prism'))
  assert.equal(sim.player.magazine, 12)
  advance(sim, 7)
  sim.step({ ...idle, attack: true })
  assert.equal(sim.events.find((e) => e.type === 'attack')?.element, 'electric')
})

test('a fully merged lightning card arcs sooner with the waterfall synergy', () => {
  const run = (level: number) => {
    const sim = new CombatSim({ expedition: true, maxHealth: 999, autoPowers: { waterfall: level, lightning: 5 } })
    let casts = 0
    for (let i = 0; i < 580; i++) {
      sim.step(idle)
      if (sim.events.some((e) => e.type === 'power' && e.powerId === 'lightning')) casts++
      if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[2].id)
    }
    return casts
  }
  assert.ok(run(3) > run(0))
})

test('rift telegraphs lock their position and let a player leave the danger circle', () => {
  function evade(escape: boolean) {
    const sim = new CombatSim({ expedition: true, maxHealth: 99999, seed: 4 })
    advance(sim, 1800)
    assert.ok(sim.rift && sim.rift.ticks > 36)
    const { x, y } = sim.rift!
    for (let i = 0; i < 60; i++) {
      // Keep other foes away so only the rift can land a hit.
      for (const e of sim.enemies) if (e.active) Object.assign(e, { x: 30, y: 30 })
      sim.step({ ...idle, moveY: escape ? 1 : 0 })
      if (sim.rift) {
        assert.equal(sim.rift.x, x)
        assert.equal(sim.rift.y, y)
      }
      if (sim.events.some((e) => e.type === 'rupture'))
        return sim.events.some((e) => e.type === 'hurt' && e.message === 'rift')
    }
    assert.fail('Ground warning never resolved')
  }
  assert.equal(evade(true), false)
  assert.equal(evade(false), true)
})

test('camp stays peaceful without a deadline, objectives, checkpoints or automatic powers firing', () => {
  const sim = new CombatSim({ perimeter: true, duration: 3, endless: true, autoPowers: { aura: 2 } })
  assert.equal(sim.inCamp, true)
  assert.deepEqual(sim.objectives, [])
  assert.equal(sim.interact(), false)
  assert.deepEqual(sim.loadout, ['katana'])
  for (let tick = 0; tick < 61 * 60; tick++) {
    sim.step({ ...idle, attack: true, special: true })
    assert.equal(sim.events.length, 0)
  }
  assert.equal(sim.phase, 1)
  assert.equal(sim.status, 'active')
  assert.equal(sim.player.health, sim.player.maxHealth)
  assert.equal(sim.securedLoot.essence, 0)
  assert.equal(sim.rift, null)
  assert.ok(!sim.enemies.some((enemy) => enemy.active))
})

test('walking out gives four quiet seconds each trip, with free movement all the way to the field rim', () => {
  const sim = new CombatSim({ perimeter: true })
  const outbound = { ...idle, moveX: 1, moveY: 1 }
  advance(sim, 100, outbound)
  assert.equal(sim.inCamp, true)
  for (let i = 0; i < 80 && sim.inCamp; i++) sim.step(outbound)
  assert.equal(sim.inCamp, false)
  advance(sim, 239, outbound)
  assert.ok(Math.abs(Math.hypot(sim.player.x, sim.player.y) - 27) < 1e-6)
  assert.ok(!sim.enemies.some((e) => e.active))
  sim.step(idle)
  const foe = sim.enemies.find((e) => e.active)
  assert.ok(foe)
  assert.ok(Math.hypot(foe.x - sim.player.x, foe.y - sim.player.y) > 4)
  advance(sim, 200, { ...idle, moveX: -1, moveY: -1 })
  assert.equal(sim.inCamp, true)
  assert.ok(!sim.enemies.some((e) => e.active || e.telegraph > 0))
  advance(sim, 240, outbound)
  assert.equal(sim.inCamp, false)
  assert.ok(!sim.enemies.some((e) => e.active))
  advance(sim, 100)
  assert.ok(sim.enemies.some((e) => e.active))
})

test('perimeter threats stay outside the camp circle, even on knockback and after a surge', () => {
  const sim = new CombatSim({ perimeter: true, seed: 33, maxHealth: 9999, duration: 5 })
  sim.player.x = 12
  const [manual] = levelUp(sim)
  assert.ok(sim.chooseCard(manual.id))
  advance(sim, 240)
  const foe = sim.enemies.find((e) => e.active)
  assert.ok(foe)
  Object.assign(foe, { x: 12.2, y: 0, knockX: -30 })
  sim.xp = sim.xpRequired
  let attacks = 0
  let threats = 0
  for (let tick = 0; tick < 40 * 60; tick++) {
    if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[0].id)
    sim.step({ ...idle, attack: true, aimX: -1 })
    attacks += Number(sim.events.some((event) => event.type === 'attack'))
    const active = sim.enemies.filter((enemy) => enemy.active)
    threats = Math.max(threats, active.length)
    for (const enemy of active) {
      assert.notEqual(enemy.kind, 'boss')
      assert.ok(Math.hypot(enemy.x, enemy.y) - enemy.radius >= 11.5 - 1e-6)
    }
    for (const shot of sim.projectiles) {
      if (shot.active) assert.ok(Math.hypot(shot.x, shot.y) - shot.radius >= 11.5 - 1e-6)
    }
  }
  assert.ok(attacks > 0)
  assert.ok(threats > 1 && threats <= 6)
  assert.equal(sim.rift, null)
  assert.equal(sim.status, 'active')
  sim.player.x = 11.5
  const health = sim.player.health
  sim.step({ ...idle, attack: true })
  assert.equal(sim.inCamp, true)
  assert.ok(!sim.enemies.some((e) => e.active || e.telegraph > 0))
  assert.ok(!sim.projectiles.some((p) => p.active))
  advance(sim, 200)
  assert.equal(sim.player.health, health)
})

test('the ground right outside the camp stays clear, while the field beyond keeps its fights', () => {
  for (const seed of [3, 11, 33]) {
    // Liv waits just outside the gate, then walks out into the supply field.
    const sim = new CombatSim({ perimeter: true, seed, maxHealth: 1e6 })
    sim.player.y = -12.6
    let seen = 0
    for (let tick = 0; tick < 70 * 60; tick++) {
      if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[0].id)
      if (tick === 45 * 60) sim.player.y = -22
      sim.step(idle)
      for (const enemy of sim.enemies) {
        if (!enemy.active) continue
        seen++
        assert.ok(Math.hypot(enemy.x, enemy.y) - enemy.radius >= CLEAR_RADIUS - 1e-6, 'warden at the camp')
      }
    }
    assert.ok(seen > 0)
    assert.ok(sim.player.health < sim.player.maxHealth, 'the field beyond still fights')
  }
})

test('returning to camp cancels incoming shots, telegraphs and delayed specials without rewarding a kill', () => {
  const sim = new CombatSim({ perimeter: true })
  sim.player.x = 14
  advance(sim, 241)
  const foe = sim.enemies.find((e) => e.active)
  assert.ok(foe)
  Object.assign(foe, { x: 20, y: 0, kind: 'shooter', telegraph: 0.01 })
  sim.charge = 12
  sim.step({ ...idle, special: true })
  assert.ok(sim.projectiles.some((p) => p.active && !p.friendly))
  foe.telegraph = 0.2
  sim.player.x = 11.5
  sim.step(idle)
  assert.ok(!sim.projectiles.some((p) => p.active))
  assert.equal(foe.telegraph, 0)
  assert.equal(foe.active, false)
  for (let i = 0; i < 30; i++) {
    sim.step(idle)
    assert.ok(!sim.events.some((e) => e.type === 'attack' || e.type === 'hurt'))
  }
  assert.equal(sim.kills, 0)
  assert.equal(sim.xp, 0)
})

test('perimeter fights can end in defeat or yield normal loot and level choices', () => {
  const idleTrip = new CombatSim({ perimeter: true, maxHealth: 1, duration: 3 })
  idleTrip.player.y = -20
  advance(idleTrip, 20 * 60)
  assert.equal(idleTrip.status, 'dead')
  assert.equal(idleTrip.endReason, 'defeat')

  // A full first level takes about ten wardens, so stand long enough to earn it.
  const sim = new CombatSim({ perimeter: true, damageMultiplier: 3, maxHealth: 400, seed: 9 })
  sim.player.y = -20
  let leveled = false
  for (let tick = 0; tick < 60 * 60; tick++) {
    const e = sim.enemies.find((entry) => entry.active)
    sim.step({
      ...idle,
      attack: Boolean(e),
      aimX: e ? e.x - sim.player.x : 1,
      aimY: e ? e.y - sim.player.y : 0,
    })
    if (sim.status === 'cards') {
      assert.equal(sim.cardChoices[0].id, 'pistol')
      assert.ok(sim.chooseCard(sim.cardChoices[2].id))
      leveled = true
    }
    if (leveled && Object.values(sim.securedLoot).some((n) => n > 0)) break
  }
  assert.ok(leveled)
  assert.ok(sim.kills >= 2 && Object.values(sim.securedLoot).some((n) => n > 0))
})

test('the pursuit is a playable katana encounter along all 44 metres of the trail, with a tutorial safety net', () => {
  const sim = new CombatSim({ pursuit: true, seed: 91, expedition: true, maxHealth: 1, moveSpeed: 7 })
  assert.equal(sim.objectives.length, 0)
  advance(sim, 180)
  assert.ok(sim.enemies.some((e) => e.active))
  advance(sim, 180, { ...idle, attack: true })
  assert.ok(sim.kills > 0)
  advance(sim, 400, { ...idle, moveY: 1 })
  assert.ok(sim.player.y > 44)
  assert.equal(sim.level, 1)
  assert.equal(sim.status, 'active')
  assert.equal(sim.currentWeapon, 'katana')
})

test('empty auto reload survives lifting aim, quick reload uses the real duration, swap cancels it', () => {
  const sim = new CombatSim({ primary: 'rocket', skills: ['quick'] })
  assert.equal(sim.canReload, false)
  sim.step({ ...idle, attack: true })
  assert.equal(sim.canReload, true)
  advance(sim, 45)
  sim.step({ ...idle, attack: true })
  assert.equal(sim.player.magazine, 0)
  for (let i = 0; i < 50 && !sim.player.reloadTimer; i++) sim.step(idle)
  assert.ok(Math.abs(sim.player.reloadTimer - 1.3 * 0.85) < 0.001)
  assert.equal(sim.readiness, 0)
  advance(sim, 33)
  assert.ok(Math.abs(sim.reloadProgress - 0.5) < 0.01)
  assert.equal(sim.readiness, sim.reloadProgress)
  sim.step({ ...idle, swap: true })
  assert.equal(sim.player.reloadTimer, 0)
  assert.equal(sim.reloadProgress, 0)
  assert.equal(sim.player.magazine, 12)
})

test('magazine seating feedback plays once for a completed reload, never on a cancelled one', () => {
  const sim = new CombatSim({ primary: 'pistol' })
  sim.step({ ...idle, attack: true })
  sim.step({ ...idle, reload: true })
  let rounds = 0
  for (let i = 0; i < 50; i++) {
    sim.step(idle)
    for (const event of sim.events) if (event.type === 'loaded') rounds += event.power
  }
  assert.equal(rounds, 1)
  sim.step({ ...idle, attack: true })
  sim.step({ ...idle, reload: true })
  for (let i = 0; i < 50; i++) {
    sim.step({ ...idle, swap: i === 0 })
    assert.ok(!sim.events.some((e) => e.type === 'loaded'))
  }
})
