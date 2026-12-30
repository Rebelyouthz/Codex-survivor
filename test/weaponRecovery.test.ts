import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type WeaponId } from '../src/combat.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function range(starter: WeaponId, reserveWeapon?: WeaponId) {
  const s = new CombatSim({ seed: 927, expedition: true, profileLevel: 5, starter, reserveWeapon,
    skills: ['harness'], unlockedManuals: reserveWeapon ? [starter, reserveWeapon] : [starter] })
  s['spawnTimer'] = s['nextRift'] = Infinity
  s.urns.length = 0
  s.step({ ...idle, swap: true })
  return s
}
function fire(s: CombatSim) {
  const current = s.currentWeapon
  for (let i = 0; i < 120; i++) {
    s.step({ ...idle, attack: true })
    if (s.events.some(e => e.type === 'attack' && e.weapon === current)) return s.tick
  }
  throw Error('did not fire ' + current)
}

test('returning to a cycling weapon never skips or restarts its remaining recovery', () => {
  for (const id of ['railgun','rocket','shotgun','pistol','longbow','sunspike'] as const) {
    const held = range(id), swapped = range(id)
    fire(held)
    fire(swapped)
    swapped.step({ ...idle, swap: true })
    swapped.step(idle)
    swapped.step({ ...idle, swap: true })
    assert.equal(swapped.currentWeapon, id)
    assert.equal(fire(swapped), fire(held), id)
  }
})

test('a fresh sidearm still fires while the previous weapon recovers off hand', () => {
  const held = range('railgun'), swapped = range('railgun', 'pistol')
  fire(held)
  const first = fire(swapped)
  swapped.step({ ...idle, swap: true })
  assert.equal(swapped.currentWeapon, 'pistol')
  const sidearm = fire(swapped)
  assert.ok(sidearm - first <= 7)
  swapped.step({ ...idle, swap: true })
  swapped.step(idle)
  swapped.step({ ...idle, swap: true })
  assert.equal(swapped.currentWeapon, 'railgun')
  assert.equal(fire(swapped), fire(held))
})

test('falling back from an exhausted sidearm also respects the previous weapon’s recovery', () => {
  const held = range('railgun'), swapped = range('railgun', 'pistol')
  fire(held)
  const due = fire(held)
  fire(swapped)
  swapped['magazines'].pistol = swapped['reserves'].pistol = 0
  swapped.step({ ...idle, swap: true })
  assert.equal(swapped.currentWeapon, 'pistol')
  while (swapped.currentWeapon === 'pistol' && swapped.tick < due) swapped.step({ ...idle, attack: true })
  assert.equal(swapped.currentWeapon, 'railgun')
  assert.equal(swapped.player.magazine, swapped.player.maxMagazine - 1)
  assert.equal(fire(swapped), due)
})

test('holstered dials and barrels pause together during a level-up surge', () => {
  const held = range('railgun'), swapped = range('railgun')
  fire(held)
  fire(swapped)
  held.step(idle)
  swapped.step({ ...idle, swap: true })
  const clock = () => swapped.readClock('railgun', { phase:'steady', left:0, total:1 })
  const before = clock()
  assert.equal(before.phase, 'wait')
  assert.ok(before.left > 0.8 && before.left < before.total)
  for (const run of [held,swapped]) {
    run.status = 'surge'
    for (let j = 0; j < 31; j++) run.step(idle)
    run.status = 'active'
  }
  assert.deepEqual(clock(), before)
  swapped.step(idle)
  assert.ok(Math.abs(before.left - clock().left - 1 / 60) < 1e-8)
  swapped.step({ ...idle, swap: true })
  assert.equal(fire(swapped), fire(held))
})

test('both weapons draw fresh in the archive and a frozen cooldown cannot resume after the puzzle', () => {
  const s = new CombatSim({ route:true, seed:927, expedition:true, profileLevel:5, starter:'railgun',
    reserveWeapon:'pistol', skills:['harness'], unlockedManuals:['railgun','pistol'] })
  s.step({ ...idle, swap: true })
  fire(s)
  s.step({ ...idle, swap: true })
  fire(s)
  const clocks = (run:CombatSim) => ['railgun','pistol'].map(id =>
    run.readClock(id, { phase:'steady', left:0, total:1 }).left)
  Object.assign(s.player, s.vaultSite)
  const entering = clocks(s)
  assert.ok(entering.every(n => n > .1))
  const inside = s.enterArchive(true)!
  assert.deepEqual(clocks(inside), [0,0])
  inside.step({ ...idle, attack:true })
  assert.equal(inside.player.magazine, s.player.magazine - 1)
  for (let i=0; i<28; i++) inside.step(idle)
  const leaving = clocks(inside)
  assert.deepEqual(leaving,[0,0])
  inside.passage!.wax.fill(false)
  assert.ok(s.leaveArchive(inside))
  assert.deepEqual(clocks(s), leaving)
})
