import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { CombatSim } from '../src/combat.ts'
import { Actors } from '../src/actors.ts'
import { OMEN } from '../src/omens.ts'
import { maceCore, maceRadius, lastStandHint } from '../src/wardens.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function fight(stage: number, ratio = 0.25) {
  const s = new CombatSim({ route: true, stage, expedition: true, maxHealth: 9999, autoPowers: {aura: 0, meteor: 0} })
  s['spawnTimer'] = 120
  s['spawnEnemy']('boss', 6)
  const e = s.enemies.find(o => o.active)!
  Object.assign(e, { attackTimer: 0, x: -6, y: 0, health: ratio * e.maxHealth })
  s.step(idle)
  function release() {
    for (let t = 0; t < 128 && e.telegraph > 0; t++) s.step(idle)
    assert.equal(e.telegraph, 0)
    return s.projectiles.filter(p => p.active && p.bossVolley && p.bornTick === s.tick)
  }
  return { s, e, release }
}

test('a quarter-health phase change honours the current cast before switching patterns', () => {
  for (const stage of [1, 2, 3]) {
    const { s, e, release } = fight(stage, 0.26)
    const existing = e.volley!
    assert.equal(e.warden?.lastStand, false)
    e.health = e.maxHealth * 0.23
    s.step(idle)
    assert.equal(e.volley, existing)
    assert.equal(release().length, existing.offsets.length)
    e.attackTimer = 0
    s.step(idle)
    assert.ok(e.warden?.lastStand)
    assert.notEqual(existing, e.volley)
    assert.ok(e.volley && (e.volley.slam || e.volley.flank || e.volley.inward))
  }
})

test('the mace lands once at its announced position, does not track a sidestep or also fire bolts', t => {
  const a = new Actors(new Scene())
  t.after(() => a.dispose())
  for (const offset of [0, maceRadius - 0.01, maceRadius + 0.01, 5]) {
    const { s, e, release } = fight(1)
    assert.ok(e.volley?.slam)
    const x = e.warden!.impactX, y = e.warden!.impactY
    const hp = s.player.health
    s.player.y = y + offset
    for (let i = 0; i < 50; i++) s.step(idle)
    assert.ok(e.x > -3 && e.y === 0)
    a['omens'].begin(0)
    a['drawWarning'](s, e, 0)
    a['omens'].finish()
    const g = a['omens'].mesh.geometry
    assert.equal(g.instanceCount, 1)
    const shape = g.getAttribute('aShape'), place = g.getAttribute('aPlace')
    assert.equal(shape.getX(0), OMEN.disc)
    assert.ok(Math.abs(shape.getY(0) + maceCore) < 1e-5)
    assert.ok(Math.abs(shape.getZ(0) - maceRadius) < 1e-5)
    assert.ok(Math.hypot(place.getX(0) - x, place.getY(0) - y) < 1e-5)
    assert.equal(release().length, 0)
    assert.equal(s.events.filter(ev => ev.message === 'Mace').length, 1)
    assert.equal(s.player.health < hp, offset <= maceRadius)
    assert.match(lastStandHint(e, 1), /Strike now/)
    s.step(idle)
    assert.ok(!s.events.some(ev => ev.message === 'Mace'))
  }
})

test('the last stand hammer has a solid face, a tapering shock and no invisible outer hit', () => {
  function damage(offset: number) {
    const { s, e, release } = fight(1)
    s.player.y = e.warden!.impactY + offset
    const start = s.player.health
    release()
    return start - s.player.health
  }
  const centre = damage(0), rim = damage(maceRadius)
  assert.ok(rim > 0)
  assert.equal(centre, damage(maceCore))
  assert.ok(Math.abs(centre - 2 * rim) < 1e-5)
  assert.ok(Math.abs(damage((maceCore + maceRadius) / 2) - 1.5 * rim) < 1e-5)
  assert.equal(damage(maceRadius + .001), 0)
})

test('Prism crossfire enters from opposite flanks on the exact drawn lines', t => {
  const a = new Actors(new Scene())
  t.after(() => a.dispose())
  const { s, e, release } = fight(2)
  for (const sign of [1,-1]) {
    const plan = e.volley!
    assert.equal(Math.sign(plan.flank!), sign)
    s.player.x = -9
    a['omens'].begin(0)
    a['drawWarning'](s, e, 0)
    a['omens'].finish()
    const g = a['omens'].mesh.geometry
    const place = g.getAttribute('aPlace')
    const shots = release()
    assert.equal(shots.length, 5)
    for (const [i, shot] of shots.entries()) {
      assert.equal(Math.sign(shot.y - e.y), sign)
      const dx = place.getZ(i), dy = place.getW(i)
      assert.ok(Math.abs(shot.vx * dy - shot.vy * dx) < 1e-5 && shot.vx > 0)
      assert.ok(Math.abs((shot.x - place.getX(i))*dy - (shot.y - place.getY(i))*dx) < 1e-5)
    }
    if (sign > 0) { e.attackTimer = 0; s.step(idle) }
  }
})

test('the Curator leaves the same two wide corridors clear through a return pair', () => {
  const { s, e, release } = fight(3)
  const first = e.volley!
  assert.ok(first.inward)
  assert.equal(first.offsets.length, 10)
  const axis = e.chargeX
  assert.ok(first.offsets.every(a => Math.abs(Math.sin(a)) > 0.49))
  assert.equal(release().length, 10)
  e.attackTimer = 0
  s.player.y = 5
  s.step(idle)
  assert.equal(e.chargeX, axis)
  assert.deepEqual(e.volley?.offsets, first.offsets)
  assert.equal(e.volley?.inward, false)
  assert.equal(release().length, 10)
})

test('a retreat beyond mace reach draws aimed fire instead of an unreachable slam', () => {
  const { s, e, release } = fight(1, 0.26)
  release()
  e.health = 0.19 * e.maxHealth
  s.player.x = e.x + 10
  e.attackTimer = 0
  s.step(idle)
  assert.ok(e.warden?.lastStand)
  assert.ok(e.volley && !e.volley.slam)
  assert.equal(release().length, 9)
})
