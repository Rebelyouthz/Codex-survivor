import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CombatEvent } from '../src/combat.ts'
import { DevilBats } from '../src/devilBat.ts'

function flight() {
  const sim = new CombatSim({ seed: 414 })
  sim['spawnEnemy']('wing', 2, 0, 'mothman')
  const e = sim.enemies.find(enemy => enemy.active)!
  const bats = new DevilBats()
  const hit: CombatEvent = {
    type: 'hit', targetId: e.id, targetGeneration: e.generation, weapon: 'shotgun', source: 'shotgun',
    zone: 'core', breed: e.breed, element: 'physical', x: e.x, y: e.y, z: e.z + .8,
    dx: 1, dy: 0, power: 12, eccentricity: .2, responseVariant: 0, pelletTravel: 1,
  }
  const live = (dt: number) => {
    bats.begin()
    bats.live(e, 0, dt, true, 0)
    return bats.mesh.instanceMatrix.array
  }
  live(1/60)
  return { bats, e, hit, live }
}

test('recoil follows the shot in world space, loses energy with range and never feeds back into airspeed', t => {
  const { bats, e, hit, live } = flight()
  t.after(() => bats.dispose())
  function recoil(dx: number, pelletTravel: number, perforated = false) {
    bats.hit({ ...hit, dx, pelletTravel, perforated })
    const shift = live(.1)[12] - e.x
    assert.equal(bats['bats'][e.id].airspeed, 0)
    assert.equal(live(.5)[12], e.x)
    return shift
  }
  const close = recoil(1, 1)
  assert.ok(close > .1 && close < .24)
  assert.ok(Math.abs(recoil(-1, 1) + close) < 1e-6)
  assert.ok(recoil(1, 9) < close * .8)
  assert.ok(recoil(1, 1, true) < close)
})

test('the falling bat inherits the visible hit pose and a reused live slot starts centered', t => {
  const { bats, e, hit, live } = flight()
  t.after(() => bats.dispose())
  bats.hit(hit)
  const pose = live(.1).slice(0, 16)
  const skew = bats.mesh.geometry.getAttribute('motion').getY(0)
  assert.ok(Math.abs(skew) > 0)
  bats.fell({ ...hit, type: 'kill' }, 1, 0)
  bats.begin()
  bats.finish(0, undefined, 0)
  assert.deepEqual(bats.mesh.instanceMatrix.array.slice(0, 16), pose)
  assert.equal(bats.mesh.geometry.getAttribute('motion').getY(0), skew)
  e.generation++
  assert.equal(live(.02)[12], e.x)
})

test('the same wing twists in opposite directions relative to a forward or backward shot', t => {
  const { bats, hit, live } = flight()
  t.after(() => bats.dispose())
  const yawRate = (dy: number) => {
    bats.clear()
    live(1/60)
    bats.fell({ ...hit, type: 'kill', zone: 'arm', dx: 0, dy, eccentricity: 1 }, 1, 0)
    return bats['falls'].find(f => f.life)!.spinY
  }
  assert.ok(yawRate(-1) > yawRate(1) + 4)
})

test('landing catches the underside in the direction of travel, then settles once', t => {
  const { bats, hit, live } = flight()
  t.after(() => bats.dispose())
  function land(vx: number) {
    bats.clear()
    live(1/60)
    bats.fell({ ...hit, type: 'kill' }, 1, 0)
    const f = bats['falls'].find(f => f.life)!
    f.yaw = f.roll = f.spin = f.spinY = 0
    f.at.y = .33 * f.size + .001
    f.velocity.set(vx, -7, 0)
    for (let frame = 0; frame < 60; frame++) {
      bats.begin()
      bats.finish(1/60, undefined, 0)
      if (frame === 3) assert.ok(f.roll * Math.sign(vx) < -.05)
    }
    assert.ok(Math.abs(f.roll) < .001)
    assert.equal(f.jolt, 0)
  }
  land(5)
  land(-5)
})
