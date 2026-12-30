import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type WeaponId } from '../src/combat.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function door(starter: WeaponId) {
  const run = new CombatSim({ route: true, seed: 927, expedition: true, profileLevel: 5, starter,
    unlockedManuals: [starter], disciplines: { weapons: { smg: { practice: 28, learned: ['sight', 'strike'] } } } })
  run['spawnTimer'] = Infinity
  run.step({ ...idle, swap: true })
  Object.assign(run.player, run.vaultSite)
  return run
}

test('Hot wire and a perfect reload follow the ammunition through the door only once', () => {
  const run = door('smg')
  const x = run.player.x + 2, y = run.player.y
  assert.ok(run['spawnEnemy']('grunt', x, y))
  Object.assign(run['activeEnemies'].at(-1)!, { x, y, health: 500, maxHealth: 500, stun: 60 })
  run.step({ ...idle, attack: true })
  run.step({ ...idle, reload: true })
  for (let i = 0; i < 100 && run.player.reloadTimer; i++) run.step({ ...idle, reload: run.reloadPhase === 'gold' })
  assert.equal(run.charge, .6)
  assert.ok(run.primed)
  const inside = run.enterArchive(true)!
  assert.equal(inside.charge, .6)
  assert.ok(inside.primed)
  inside.step({ ...idle, attack: true })
  assert.ok(inside.events.some(e => e.type === 'attack' && e.primed))
  inside.passage!.wax.fill(false)
  assert.ok(run.leaveArchive(inside))
  assert.equal(run.player.magazine, run.player.maxMagazine - 1)
  assert.ok(!run.primed)
})

test('spending a special in the archive and returning cannot refill its meter', () => {
  const run = door('pistol')
  run.charge = 8
  const inside = run.enterArchive(true)!
  inside.step({ ...idle, special: true })
  assert.ok(inside.events.some(e => e.type === 'special'))
  inside.passage!.wax.fill(false)
  assert.ok(run.leaveArchive(inside))
  assert.equal(run.charge, 0)
  assert.ok(run.player.specialCooldown > 0)
})

test('the glass lens retains heat in both directions', () => {
  const run = door('glassgun')
  for (let i = 0; i < 140 && run.player.magazine > 1; i++) run.step({ ...idle, attack: true })
  assert.equal(run.glassHeat, 80)
  const inside = run.enterArchive(true)!
  assert.equal(inside.glassHeat, 80)
  inside.step({ ...idle, attack: true })
  inside.passage!.wax.fill(false)
  assert.ok(run.leaveArchive(inside))
  assert.equal(run.glassHeat, 100)
  assert.equal(run.player.magazine, 0)
})
