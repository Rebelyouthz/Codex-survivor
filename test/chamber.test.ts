import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, WEAPON_SPECS, type WeaponId } from '../src/combat.ts'
import { shotImpulse } from '../src/chamber.ts'
import { Progression } from '../src/progression.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const tap = { ...idle, reload: true }
const shoot = { ...idle, attack: true }

function start(weapon: WeaponId = 'pistol', skills: string[] = []) {
  const s = new CombatSim({ primary: weapon, seed: 42, skills })
  s.step(shoot)
  s.step(tap)
  assert.ok(s.player.reloadTimer > 0)
  return s
}
function gold(s: CombatSim) {
  for (let i = 0; i < 80 && s.reloadPhase !== 'gold'; i++) s.step(idle)
  assert.equal(s.reloadPhase, 'gold')
}
function finish(s: CombatSim, perfect = true) {
  const start = s.tick
  if (perfect) s.step(tap)
  let loaded = 0
  for (let i = 0; i < 90 && s.player.reloadTimer; i++) {
    s.step(idle)
    for (const e of s.events)
      if (e.type === 'loaded') {
        assert.equal(e.primed, perfect)
        loaded++
      }
  }
  assert.equal(loaded, 1)
  assert.equal(s.primed, perfect)
  assert.equal(s.perfectReloads, Number(perfect))
  return s.tick - start
}

test('a timed reload speeds up only the finish and charges exactly one trigger pull', () => {
  const a = start(),
    b = start()
  gold(a)
  gold(b)
  assert.ok(finish(a) < finish(b, false))
  assert.equal(a.player.reserve, b.player.reserve)
  assert.equal(a.player.magazine, b.player.magazine)
  a.step(shoot)
  assert.equal(a.primed, false)
  assert.equal(a.events.find((e) => e.type === 'attack')?.primed, true)
  const fired = a.projectiles.find((p) => p.active && p.bornTick === a.tick)!
  assert.ok(fired.primed)
  assert.ok(Math.abs(fired.damage - WEAPON_SPECS.pistol.damage * 1.35) < 1e-6)
  for (let i = 0; i < 18; i++) a.step(idle)
  a.step(shoot)
  assert.equal(a.events.find((e) => e.type === 'attack')?.primed, false)
  assert.ok(
    a.projectiles.some(
      (p) => p.active && p.bornTick === a.tick && !p.primed && p.damage === WEAPON_SPECS.pistol.damage,
    ),
  )
})

test('a lethal hit carries its own charge through the fall, never into the next enemy', () => {
  const s = start()
  gold(s)
  finish(s)
  for (const charged of [true, false]) {
    assert.ok(s['spawnEnemy']('grunt', 2, 0))
    const target = s['activeEnemies'].at(-1)!
    target.health = 1
    s.step(shoot)
    assert.equal(s.primed, false)
    let observed = false
    for (let i = 0; i < 18; i++) {
      const events = s.events.filter(e => e.targetId === target.id && e.targetGeneration === target.generation)
      if (events.some(e => e.type === 'kill')) {
        assert.equal(events.find(e => e.type === 'hit')?.primed, charged)
        assert.equal(events.find(e => e.type === 'kill')?.primed, charged)
        observed = true
      }
      s.step(idle)
    }
    assert.ok(observed)
  }
})

test('early taps cannot be spammed, holding reload and late input have no penalty', () => {
  const baseline = start(),
    held = start(),
    miss = start(),
    late = start()
  miss.step(idle)
  miss.step(tap)
  assert.equal(miss.reloadPhase, 'miss')
  assert.equal(miss.canTimeReload, false)
  for (let i = 0; i < 90; i++) {
    for (const s of [baseline, held, miss, late]) {
      if (!s.player.reloadTimer) continue
      s.step(s === held || (s === miss && i % 3 === 0) || (s === late && s.reloadPhase === 'late') ? tap : idle)
    }
  }
  for (const s of [held, miss, late]) {
    assert.equal(s.perfectReloads, 0)
    assert.equal(s.player.magazine, baseline.player.magazine)
    assert.equal(s.player.reserve, baseline.player.reserve)
  }
})

test('all pellets and both pistols share a primed volley without duplicating ammo cost', () => {
  for (const id of [
    'shotgun',
    'pistol',
    'prism',
    'rifle',
    'smg',
    'frost',
    'machineGun',
    'rocket',
    'storm',
    'sun',
  ] as const) {
    const s = start(id, ['dual-wield', 'quick'])
    gold(s)
    finish(s)
    const before = s.player.magazine
    for (let i = 0; i < 70 && s.primed; i++) s.step(shoot)
    assert.equal(s.player.magazine, before - 1)
    const shots = s.projectiles.filter((p) => p.bornTick === s.tick && p.friendly)
    assert.equal(shots.length, id === 'pistol' ? 2 : WEAPON_SPECS[id].pellets, id)
    assert.ok(shots.every((p) => p.primed))
  }
})

test('switching weapons cancels a lock before or after seating the magazine', () => {
  for (const loaded of [false, true]) {
    const s = start()
    gold(s)
    if (loaded) finish(s)
    else s.step(tap)
    s.step({ ...idle, swap: true })
    assert.equal(s.reloadPhase, 'idle')
    assert.equal(s.primed, false)
    assert.equal(s.perfectReloads, Number(loaded))
  }
})

test('actual bullet momentum depends on target mass, impact angle and calibre', () => {
  const push = (weapon: WeaponId, kind: 'grunt' | 'brute' | 'boss' = 'grunt', graze = 0, primed = false) =>
    shotImpulse(weapon, kind, 'core', graze, primed)
  assert.ok(push('pistol') > push('smg'))
  assert.ok(push('pistol') > push('pistol', 'grunt', 0.92))
  assert.ok(push('rifle') > push('rifle', 'brute') && push('rifle', 'brute') > push('rifle', 'boss'))
  assert.ok(push('shotgun', 'grunt', 0, true) > push('shotgun'))
  const s = start('rifle')
  gold(s)
  finish(s)
  s['spawnEnemy']('brute', 2)
  const target = s.enemies.find((e) => e.active && e.kind === 'brute')!
  Object.assign(target, { x: 1.55, y: 0, health: 600 })
  s.step(shoot)
  for (let i = 0; i < 6 && !target.knockX; i++) s.step(idle)
  assert.ok(target.knockX > 0)
  assert.ok(s.events.some((e) => e.type === 'hit' && e.targetId === target.id && e.primed))
})
test('Like Clockwork counts only finished campaign and Endless reports and pays once', () => {
  const p = new Progression()
  const run = { time: 45, level: 2, depth: 0, score: 400, kills: 5 }
  const result = { outcome: 'death' as const, xp: 5, perfectReloads: 3 }
  for (const mode of ['quick', 'map1', 'endless'] as const) {
    p.finishRun({ ...result, id: mode, run: { ...run, mode } })
    assert.equal(p.questReady('deadeye'), mode === 'endless')
  }
  const restored = new Progression(p.state)
  assert.equal(restored.state.perfectReloads, 6)
  const coins = restored.state.coins
  assert.ok(restored.claimQuest('deadeye'))
  assert.equal(restored.state.coins, coins + 18)
  assert.equal(restored.claimQuest('deadeye'), false)
})

test('the fastest automatic reload still allows at least nine ticks and fires once when held', () => {
  const s = new CombatSim({ primary: 'smg', skills: ['quick'] })
  s.cardLevels.tempo = 3
  s['magazines'].smg = 1
  s['syncWeapon']()
  s.step(shoot)
  for (let i = 0; i < 30 && !s.player.reloadTimer; i++) s.step(idle)
  gold(s)
  let ticks = 0
  while (s.reloadPhase === 'gold' && ticks < 30) {
    ticks++
    s.step(idle)
  }
  assert.ok(ticks >= 9 && ticks < 30)
  const trigger = start('smg')
  gold(trigger)
  trigger.step({ ...shoot, reload: true })
  for (let i = 0; i < 25 && trigger.player.reloadTimer; i++) trigger.step(shoot)
  assert.equal(trigger.primed, false)
  assert.ok(trigger.events.some((e) => e.type === 'loaded' && e.primed))
  assert.ok(trigger.events.some((e) => e.type === 'attack' && e.primed))
})

test('lifting aim in gold locks the chamber once, and early or late costs exactly nine ticks', () => {
  const lift = { ...idle, releaseAim: true }
  for (const phase of ['draw', 'gold', 'late'] as const) {
    const s = start(),
      normal = start()
    while (s.reloadPhase !== phase && s.tick < 90) {
      s.step(idle)
      normal.step(idle)
    }
    assert.equal(s.reloadPhase, phase)
    const t = s.reloadProgress
    s.step(lift)
    normal.step(idle)
    assert.ok(s.reloadProgress >= t)
    assert.equal(s.reloadPhase, phase === 'gold' ? 'lock' : 'miss')
    assert.ok(!s.canTimeReload)
    while (s.player.reloadTimer && s.tick < 150) s.step(lift)
    while (normal.player.reloadTimer && normal.tick < 150) normal.step(idle)
    if (phase === 'gold') assert.ok(s.tick < normal.tick)
    else assert.equal(s.tick - normal.tick, 9)
    assert.equal(s.perfectReloads, Number(phase === 'gold'))
  }
  const s = new CombatSim({ primary: 'pistol' })
  s.step(shoot)
  s.step(lift)
  assert.equal(s.player.reloadTimer, 0)
})
