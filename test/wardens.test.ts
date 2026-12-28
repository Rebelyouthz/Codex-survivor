import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { lockedVolley } from '../src/wardens.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function duel(stage: number) {
  const sim = new CombatSim({
    route: true,
    expedition: true,
    stage,
    maxHealth: 9999,
    autoPowers: { aura: 0, meteor: 0 },
  })
  sim['spawnTimer'] = 120
  sim['spawnEnemy']('boss', 6)
  const foe = sim.enemies.find((e) => e.active)!
  Object.assign(foe, { attackTimer: 0, x: -6, y: 0 })
  return { sim, foe }
}

test('Prism telegraphs hold through the phase break and the next volley begins a three-beat answer', () => {
  const { sim, foe } = duel(2)
  sim.step(idle)
  assert.equal(foe.volley, lockedVolley(2, false, 0))
  foe.health = foe.maxHealth * 0.4
  sim.player.y = 4
  while (foe.telegraph) sim.step(idle)
  const shots = sim.projectiles.filter((s) => s.active && !s.friendly)
  assert.equal(shots.length, 5)
  assert.ok(shots.every((s) => s.element === 'fire' && s.vx > 0))
  assert.ok(shots.reduce((sum, s) => sum + s.vy, 0) < 0)
  for (let i = 0; i < 3; i++) {
    foe.attackTimer = 0
    sim.step(idle)
    assert.equal(foe.volley, lockedVolley(2, true, i))
    while (foe.telegraph) sim.step(idle)
  }
})
test('the Curator telegraphs incoming ice at the same angles as the actual shots', () => {
  const { sim, foe } = duel(3)
  foe.health = foe.maxHealth * 0.3
  sim.step(idle)
  assert.equal(foe.volley, lockedVolley(3, true, 0))
  while (foe.telegraph) sim.step(idle)
  foe.attackTimer = 0
  sim.step(idle)
  const plan = foe.volley!
  assert.ok(plan.inward)
  sim.player.y = 5
  while (foe.telegraph) sim.step(idle)
  const wave = sim.projectiles.filter((p) => p.active && !p.friendly && p.bornTick === sim.tick)
  assert.equal(wave.length, 12)
  for (const p of wave) {
    assert.equal(p.element, 'ice')
    assert.ok((p.x - foe.x) * p.vx + (p.y - foe.y) * p.vy < 0)
    assert.ok(
      plan.offsets.some(
        (a) =>
          Math.abs(p.vx + Math.cos(a) * plan.speed) < 0.00001 && Math.abs(p.vy + Math.sin(a) * plan.speed) < 0.00001,
      ),
    )
  }
})

test('the Ring Warden leads a sustained orbit and all bolts stay on the original floor markings', () => {
  for (const sign of [-1, 1]) {
    const { sim, foe } = duel(1)
    foe.attackTimer = 0.5
    for (let i = 0; !foe.volley && i < 40; i++) sim.step({ ...idle, moveY: sign })
    const plan = foe.volley!
    assert.ok(plan.windup >= 0.6)
    const angle = Math.atan2(foe.chargeY!, foe.chargeX!)
    const bearing = Math.atan2(sim.player.y - foe.y, sim.player.x - foe.x)
    assert.ok(sign * (angle - bearing) > 0.1)
    foe.health = foe.maxHealth * 0.4
    while (foe.telegraph) sim.step({ ...idle, moveY: -sign })
    const wave = sim.projectiles.filter(p => p.active && p.bossVolley)
    assert.equal(wave.length, plan.offsets.length)
    for (const p of wave) {
      assert.ok(plan.offsets.some(a => Math.hypot(
        p.vx - Math.cos(angle + a) * plan.speed,
        p.vy - Math.sin(angle + a) * plan.speed,
      ) < 0.00001))
    }
    foe.attackTimer = 0
    sim.step(idle)
    assert.equal(foe.volley, lockedVolley(1, true, 0))
  }
})

test('a flank behind the Prism beats its whole sweep and the Curator returns through the same wheel', () => {
  for (const stage of [2, 3]) {
    const { sim, foe } = duel(stage)
    foe.health = foe.maxHealth * 0.4
    sim.step(idle)
    const centre = [foe.x, foe.y]
    const axis = Math.atan2(foe.chargeY!, foe.chargeX!)
    const first = foe.volley!
    sim.player.x = foe.x - 6
    for (let i = 0; i < 140 && foe.volley === first; i++) sim.step(idle)
    for (let i = 0; i < 100 && !foe.volley; i++) sim.step(idle)
    assert.deepEqual([foe.x, foe.y], centre)
    assert.equal(Math.atan2(foe.chargeY!, foe.chargeX!), axis)
    const next = foe.volley!
    if (stage === 2) assert.ok(next.offsets.every(a => Math.cos(axis + a) > 0))
    else {
      assert.ok(next.inward)
      assert.ok(Math.abs(next.offsets[0] - first.offsets[1] / 2) < 1e-8)
    }
  }
})

test('a Warden enters on clear ground at full distance even when the roll points through the rim', () => {
  for (const stage of [1, 2, 3]) for (const angle of [0, 0.6, 2.9, -1.5]) {
    const sim = new CombatSim({ route: true, stage })
    const p = sim.player
    const rim = sim.arenaRadius - p.radius
    p.x = Math.cos(angle) * rim
    p.y = Math.sin(angle) * rim
    let checks = 0
    sim['openGround'] = () => ++checks > 1
    sim['spawnEnemy']('boss', 6.2, angle)
    const e = sim.enemies.find(a => a.active)!
    assert.equal(checks, 2)
    assert.ok(Math.abs(Math.hypot(p.x - e.x, p.y - e.y) - 6.2) < 1e-6)
    assert.ok(Math.hypot(e.x, e.y) <= rim - p.radius - e.radius)
  }
})

test('Liv can dash through the Warden but cannot walk into the dead spot under a volley', () => {
  for (const stage of [1, 2, 3]) {
    const { sim, foe } = duel(stage)
    const p = sim.player
    const reach = p.radius + foe.radius
    p.x = foe.x + reach
    for (let t = 0; t < 12; t++) sim.step({ ...idle, moveX: -1 })
    assert.ok(p.x - foe.x >= reach - 1e-6)
    for (let t = 0; t < 12; t++) sim.step({ ...idle, dash: t === 0, moveX: -1 })
    assert.ok(foe.x - p.x >= reach - 1e-6)
    assert.equal(p.health, p.maxHealth)
  }
})

test('impulse cannot move a warning, and retreat beyond 13m cannot drag the paired cast after Liv', () => {
  for (const stage of [1, 2, 3]) {
    const { sim, foe } = duel(stage)
    foe.health = foe.maxHealth * 0.4
    sim.step(idle)
    const axis = [foe.chargeX, foe.chargeY]
    foe.knockY = 4
    while (foe.telegraph) sim.step(idle)
    assert.deepEqual([foe.x, foe.y], [-6, 0])
    assert.ok(sim.projectiles.some(p => p.bossVolley && p.active))
    if (stage === 1) continue
    sim.player.x = foe.x + 15
    foe.knockY = -4
    for (let t = 0; !foe.volley && t < 50; t++) sim.step(idle)
    assert.equal(foe.volley, lockedVolley(stage, true, 1))
    assert.deepEqual([foe.x, foe.y], [-6, 0])
    assert.deepEqual([foe.chargeX, foe.chargeY], axis)
  }
})

test('guidance counts the committed fire sweep, including phase changes and a real counter window', () => {
  const { sim, foe } = duel(2)
  const cue = () => foe.warden!.hint(foe)
  sim.step(idle)
  assert.match(cue(), /1\/2/)
  foe.health = foe.maxHealth * 0.4
  sim.step(idle)
  assert.match(cue(), /1\/2/)
  while (foe.telegraph) sim.step(idle)
  for (let shot = 1; shot <= 3; shot++) {
    for (let t = 0; !foe.volley && t < 60; t++) sim.step(idle)
    assert.ok(cue().includes(shot + '/3'))
    while (foe.telegraph) sim.step(idle)
    assert.doesNotMatch(cue(), /Strike now/)
  }
  let window = 0
  for (let t = 0; !foe.volley && t < 80; t++) {
    if (cue().includes('Strike now')) window++
    sim.step(idle)
  }
  assert.ok(window >= 24)
  assert.match(cue(), /1\/3/)
})

test('the last ice pair must clear melee range before the invitation to counter', () => {
  const { sim, foe } = duel(3)
  foe.health = foe.maxHealth * 0.2
  sim.player.x = foe.x + 2.7
  sim.step(idle)
  while (foe.telegraph) sim.step(idle)
  for (let t = 0; !foe.volley && t < 30; t++) sim.step(idle)
  assert.equal(foe.volley?.inward, false)
  while (foe.telegraph) sim.step(idle)
  for (let i = 0; i < 30; i++) {
    assert.doesNotMatch(foe.warden!.hint(foe), /Strike now/)
    sim.step(idle)
  }
  sim.step(idle)
  assert.match(foe.warden!.hint(foe), /Strike now/)
  sim.rift = { x: sim.player.x, y: sim.player.y, ticks: 52, radius: 2.75 }
  sim.step(idle)
  assert.match(foe.warden!.hint(foe), /Leave the circle/)
})

test('the split fan leaves a real centre lane even with the sword touching the Warden', () => {
  for (const distance of [1.66, 1.8, 2.5]) {
    const { sim, foe } = duel(1)
    Object.assign(foe, { secondPhase: true, health: foe.maxHealth * 0.4, volleyIndex: 1 })
    sim.player.x = foe.x + distance
    sim.step(idle)
    assert.match(foe.warden!.hint(foe), /Take the centre/)
    for (let t = 0; t < 75; t++) sim.step(idle)
    assert.equal(sim.player.health, sim.player.maxHealth)
  }
})

test('incoming ice on a marked line reaches Liv at the rim on the same tick as in open ground', () => {
  function impact(x: number) {
    const { sim, foe } = duel(3)
    Object.assign(foe, { x, secondPhase: true, health: foe.maxHealth * 0.4, volleyIndex: 1 })
    sim.player.x = x + 6.2
    sim.player.y = Math.tan(Math.PI / 12) * 6.2
    sim.step(idle)
    assert.ok(foe.volley?.inward)
    while (foe.telegraph) sim.step(idle)
    assert.equal(sim.projectiles.filter(p => p.bossVolley && p.active).length, 12)
    for (let t = 0; t < 75 && sim.player.health === sim.player.maxHealth; t++) sim.step(idle)
    assert.ok(sim.player.health < sim.player.maxHealth)
    return sim.tick
  }
  assert.equal(impact(32), impact(-6))
})

test('a lethal boss volley keeps its own name and the exact projectile for guard practice', () => {
  const { sim } = duel(1)
  Object.assign(sim.player, { health: 0.1, invulnerable: 0 })
  for (let i = 0; i < 150 && sim.status === 'active'; i++) sim.step(idle)
  assert.equal(sim.status, 'dead')
  assert.equal(sim.fallenTo, 'Ring Warden')
  assert.equal(sim.defeatMove?.type, 'projectile')
})

test('each Warden rewards one manual riposte per safe recovery. A power, pet or pellet spray cannot farm it', () => {
  for (const stage of [1,2,3]) {
    const { sim, foe } = duel(stage)
    sim.player.x = foe.x + 2.85
    sim.player.invulnerable = 100
    const w = foe.warden!
    for (let t = 0; t < 300 && !w.opportunity(foe); t++) sim.step(idle)
    assert.ok(w.opportunity(foe), 'stage ' + stage)
    const hit = (source:string) => sim['hit'](foe, 3,'pistol','physical',-1,0,'core',source,
      source==='meteor' ? {powerId:'meteor'} : undefined)
    sim.player.guard = 10
    sim.player.dashCooldown = 1
    sim.charge = 1
    for (const source of ['meteor','level','round-arc','pet','garb']) hit(source)
    assert.ok(w.opportunity(foe))
    assert.ok(!sim.events.some(e=>e.opening))
    hit('pistol')
    assert.ok(!w.opportunity(foe))
    assert.doesNotMatch(w.hint(foe),/Strike now/)
    for (let pellet = 0;pellet < 6;pellet++) hit('pistol')
    assert.equal(sim.events.filter(e=>e.opening).length,1)
    assert.equal(sim.player.guard, stage===1 ? 26 : 10)
    assert.equal(sim.charge, stage===2 ? 3 : 1)
    assert.equal(sim.player.dashCooldown, stage===3 ? 0 : 1)
    for (let t=0;t<400 && !w.opportunity(foe);t++) sim.step(idle)
    assert.ok(w.opportunity(foe), 'rearmed '+stage)
    assert.ok(!sim.events.some(e=>e.opening))
  }
})

test('the Host yields special recovery only once while kneeling and never through a phase gate',()=>{
  const {sim,foe} = duel(4)
  sim['receive'](foe)
  const hit = () => sim['hit'](foe,5,'katana','physical',-1,0,'core','katana')
  sim.player.specialCooldown = 6
  hit()
  assert.equal(sim.player.specialCooldown,6)
  sim.host['begin']('kneel',1)
  hit()
  hit()
  assert.equal(sim.player.specialCooldown,4)
  sim.host['begin']('kneel',1)
  hit()
  assert.equal(sim.player.specialCooldown,2)
  sim.host['begin']('kneel',1)
  sim.host['owed'] = true
  hit()
  assert.equal(sim.player.specialCooldown,2)
})
