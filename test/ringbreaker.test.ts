import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'

const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
function duel() {
  const s = new CombatSim({
    route: true,
    ringbreaker: true,
    profileLevel: 4,
    expedition: true,
    ownedKinds: ['wrap', 'pistol'],
    fieldGuns: [
      { kind: 'pistol', label: 'Pistol' },
      { kind: 'shotgun', label: 'Shotgun' },
    ],
  })
  s.player.invulnerable = 60
  s.objectives[0].complete = true
  s.kills = s.passageGoal(s.objectives[3])
  const door = s.objectives[3]
  s.player.x = door.x
  s.player.y = door.y
  s.step(idle)
  return s
}
test('Only the first expedition has a Ringbreaker. The gate holds until the fourth strike.', () => {
  assert.equal(new CombatSim({ route: true, stage: 2, ringbreaker: true }).guardian, undefined)
  const s = duel(),
    d = s.guardian!,
    e = d.foe!
  assert.equal(d.mode, 'rise')
  for (let i = 0; i < 259; i++) s.step(idle)
  assert.equal(s.phase, 1)
  assert.equal(s.objectives[3].progress, 0)
  e.health = e.maxHealth * 0.051
  s.step(idle)
  assert.ok(!d.finishing)
  e.health = e.maxHealth * 0.05
  s.step(idle)
  const before = s.tick
  assert.ok(d.finishing)
  for (let i = 0; i < 200; i++) s.step(idle)
  assert.equal(d.misses, 1)
  assert.equal(d.phase, 0)
  assert.equal(s.tick, before)
  for (let phase = 0; phase < 4; phase++) {
    for (let i = 0; i < 60 && !d.waiting; i++) s.step(idle)
    assert.equal(d.phase, phase)
    assert.ok(d.waiting)
    assert.equal(d.retrying, phase === 0)
    assert.equal(s.chests.length, 0)
    s.step({ ...idle, finish: true })
    for (let i = 0; i < 130 && d.moving; i++) s.step(idle)
  }
  assert.equal(d.foe, undefined)
  assert.equal(e.active, false)
  assert.equal(s.chests.length, 1)
  assert.equal(s.chests[0].source, 'ringbreaker')
  assert.ok(s.chests[0].grade >= 3)
  assert.equal(s.player.x, d.landing().x)
  assert.equal(s.player.y, d.landing().y)
  assert.equal(s.phase, 1)
  s.player.x = s.objectives[3].x
  s.player.y = s.objectives[3].y
  for (let i = 0; i < 66; i++) s.step(idle)
  assert.equal(s.phase, 2)
  assert.equal(s.chests.length, 1)
})
test('Six actual throws remove the stones before fist attacks, overkill still leads to the prompt', () => {
  const s = duel(),
    d = s.guardian!
  s.player.y += 8
  let throws = 0
  for (let i = 0; i < 1800; i++) {
    s.player.y = d.foe!.y + 6
    s.step(idle)
    if (d.mode === 'hurl' && d.age === 1) throws++
    if (d.fallen.length === 6) break
  }
  assert.equal(throws, 6)
  assert.equal(d.intact, undefined)
  const hit = s as unknown as { hit: (...args: unknown[]) => void }
  assert.equal(d.foe!.maxHealth, 2200)
  hit.hit(d.foe, 50000, 'katana', 'physical', 1, 0, 'core', 'katana')
  assert.ok(!d.finishing && d.foe!.health > 0.8 * d.foe!.maxHealth && d.foe!.health < d.foe!.maxHealth)
  s.tick += 60
  d.foe!.health = d.foe!.maxHealth * 0.06
  hit.hit(d.foe, 50000, 'katana', 'physical', 1, 0, 'core', 'katana')
  assert.ok(d.finishing)
  assert.ok(d.foe!.active && d.foe!.health > 0)
  assert.equal(s.chests.length, 0)
})
test('Hoard prefers an absent weapon and an understocked mod, with one permanent token and run upgrades', () => {
  const s = duel()
  s.dropChest(0, 0, 'ringbreaker', 3)
  const loot = s as unknown as { openChest: (c: unknown) => void }
  loot.openChest(s.chests[0])
  assert.equal(s.spoils.tokens, 1)
  assert.ok(s.haul?.gifts.some((g) => g.gun && g.id === 'shotgun'))
  assert.ok(s.haul?.gifts.some((g) => g.gear))
  assert.ok(s.haul?.gifts.some((g) => g.part && g.id !== 'wrap'))
  assert.ok(s.haul?.gifts.some((g) => g.card))
})

test('Emergence suspends field threats and releases the controls after the stomp', () => {
  const s = duel(),
    d = s.guardian!
  const start = [s.tick, s.player.x, s.player.y, s.player.health, s.elapsed]
  while (d.mode === 'rise' && d.clock < 300) s.step({ ...idle, moveX: 1, attack: true })
  assert.equal(d.clock, 246)
  assert.equal(d.mode, 'hunt')
  assert.deepEqual([s.tick, s.player.x, s.player.y, s.player.health, s.elapsed], start)
  assert.equal(d.cues.filter((c) => c === 'megalith-crash').length, 3)
  s.step({ ...idle, moveX: 1 })
  assert.equal(s.tick, Number(start[0]) + 1)
})
test('Enrage never retimes a locked throw. The next impact launches a single expanding wave, with a safe centre', () => {
  const d = duel().guardian!,
    e = d.foe!
  const p = { x: e.x, y: e.y + 10, z: 0 }
  const hits: number[] = []
  const advance = () => d.advance(p, (n) => hits.push(n))
  for (let i = 0; i < 460 && d.mode !== 'hurl'; i++) advance()
  assert.equal(d.mode, 'hurl')
  const duration = d.windup
  e.health = e.maxHealth * 0.49
  d.check(p)
  assert.ok(d.enraged)
  assert.equal(d.windup, duration)
  for (let i = 0; i < duration; i++) advance()
  assert.deepEqual(hits, [19])
  for (let i = 0; i < 290 && d.mode !== 'hurl'; i++) advance()
  assert.equal(d.mode, 'hurl')
  assert.ok(d.windup < duration)
  p.x += 4
  const quick = d.windup
  for (let i = 0; i < quick + 64; i++) advance()
  assert.deepEqual(hits, [19, 12])
  assert.equal(d.wave, 0)
})
test('Cinematic execution survives retries, kills once and only consumes the interrupted monolith once', () => {
  const s = duel(),
    d = s.guardian!
  for (let i = 0; i < 400 && d.mode !== 'lift'; i++) s.step(idle)
  d.foe!.health = 1
  s.step(idle)
  for (let i = 0; i < 2500 && d.finishing; i++) {
    s.step({ ...idle, finish: d.waiting && d.misses >= 1 })
  }
  assert.equal(d.fallen.length, 1)
  assert.equal(d.mode, 'dead')
  assert.equal(d.cues.filter((c) => c === 'pistol').length, 1)
  assert.equal(d.cues.filter((c) => c === 'katana-stab').length, 1)
  assert.equal(d.execute(true), false)
  for (let i = 0; i < 240; i++) s.step(idle)
  assert.equal(s.chests.filter((c) => c.source === 'ringbreaker').length, 1)
  assert.ok(d.age >= 190)
})

test('Ringbreaker remembers the last escape, commits before release and can be baited the other way', () => {
  const d = duel().guardian!
  const p = { x: d.foe!.x, y: d.foe!.y + 13 }
  const hits: number[] = []
  const step = () => d.advance(p, n => hits.push(n))
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 500 && d.mode !== 'hurl'; j++) step()
    assert.equal(d.mode, 'hurl')
    const mark = { ...d.aim }
    if (!i) assert.ok(Math.abs(mark.x - p.x) < 0.001)
    else assert.ok(mark.x > p.x + 1, 'covers the last escape')
    const direction = i ? -1 : 1
    while (d.mode === 'hurl') {
      p.x += direction * 3.2 / 60
      step()
      assert.deepEqual(d.aim, mark)
    }
  }
  assert.deepEqual(hits, [])
})

test('the last stone opens a committed leap with no damage in flight and one marked landing', () => {
  const d = duel().guardian!
  const e = d.foe!
  const p = { x: e.x, y: e.y + 7 }
  const hits: number[] = []
  const step = () => d.advance(p, n => hits.push(n))
  d.fallen.push(...d.stones)
  for (let i = 0; i < 400 && !d.leaping; i++) step()
  assert.ok(d.leaping && d.aftershock)
  const mark = { ...d.aim }
  const start = e.y
  let peak = 0
  while (d.leaping && d.age < d.windup - 1) {
    step()
    peak = Math.max(peak, e.z)
    assert.deepEqual(d.aim, mark)
  }
  assert.ok(peak > 0.9 && e.y - start > 2)
  assert.deepEqual(hits, [])
  step()
  assert.equal(e.z, 0)
  assert.equal(d.mode, 'rest')
  assert.deepEqual(hits, [24])
  for (let i = 0; i < 65; i++) step()
  assert.deepEqual(hits, [24], 'the centre of the aftershock stays safe')
  p.y = e.y + 7
  for (let i = 0; i < 120 && e.z < 0.5; i++) step()
  assert.ok(e.z > 0)
  e.health = 0
  d.check(p)
  assert.ok(d.finishing && e.health > 0 && e.z === 0)
  assert.equal(d.fallen.length, 6)
})

test('a lethal monolith names Ringbreaker even after a different attacker landed the previous hit', () => {
  const s = duel()
  const d = s.guardian!
  for (let i = 0; i < 500 && d.mode !== 'smash'; i++) s.step(idle)
  assert.equal(d.mode, 'smash')
  s.player.invulnerable = 0
  s['hurt'](1, false, 'rift')
  Object.assign(s.player, { health: 0.01, guard: 0, invulnerable: 0, ...d.aim })
  for (let i = 0; i < 90 && s.status === 'active'; i++) s.step(idle)
  assert.equal(s.status, 'dead')
  assert.equal(s.fallenTo, 'Ringbreaker')
  assert.equal(s.defeatMove, undefined)
})
