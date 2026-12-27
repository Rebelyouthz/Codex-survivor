import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { CombatSim } from '../src/combat.ts'
import { RingEffects } from '../src/ringEffects.ts'

const still = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }

function circle() {
  const s = new CombatSim({ route: true, ringbreaker: true, expedition: true })
  const d = s.guardian!
  const door = s.objectives[3]
  const pillars = d.stones.slice()
  assert.equal(pillars.length, 6)
  assert.equal(new Set(pillars.map(p => p.x + '/' + p.y)).size, 6)
  s.objectives[0].complete = true
  s.kills = s.passageGoal(door)
  s.player.x = door.x
  s.player.y = door.y + 7
  s.step(still)
  assert.deepEqual(d.stones, pillars)
  assert.equal(d.intact, pillars[0])
  return { s, d, pillars }
}

test('the six pillars leave six empty sockets and persistent impact debris on one instanced mesh', () => {
  const { s, d, pillars } = circle()
  const fx = new RingEffects()
  const zero = new Vector3()
  const draw = () => fx.sync(d, s, zero, true, zero, zero)
  const p = { x: d.foe!.x, y: d.foe!.y + 6 }
  const uses = new Set()
  for (let i = 0; i < 1900 && d.intact; i++) {
    p.y = d.foe!.y + 6
    d.advance(p, () => {})
    if (d.mode === 'lift' && d.age === 16) {
      assert.equal(d.stoneLift, 0)
      uses.add(d.intact)
    }
    if (d.mode === 'hurl') assert.equal(d.stoneLift, 1)
    if (i % 3 === 0) draw()
  }
  assert.deepEqual([...uses], pillars)
  assert.equal(d.fallen.length, 6)
  assert.equal(d.intact, undefined)
  assert.ok(d.fallen.every(p => Number.isFinite(p.x + p.y)))
  draw()
  d.mode = 'dead'
  d.age = 0
  draw()
  d.clock += 300
  d.age = 300
  draw()
  assert.equal(fx['events'].filter(e => e.kind === 'uproot').length, 6)
  assert.equal(fx['events'].filter(e => e.kind === 'shatter').length, 6)
  const debris = fx['stones']
  assert.ok(debris.count >= 6 * (4 + 13))
  assert.equal(fx.root.children.filter(c => c === debris).length, 1)
  const version = debris.instanceMatrix.version
  d.clock += 60
  d.age += 60
  draw()
  assert.equal(debris.instanceMatrix.version, version)
})

test('interruption breaks a stone in place or along its locked throw, exactly once', () => {
  for (const late of [false, true]) {
    const { d, pillars } = circle()
    const p = { x: d.foe!.x, y: d.foe!.y + 10 }
    for (let i = 0; i < 500 && (late ? d.stoneFlight < 0.97 : d.mode !== 'lift'); i++)
      d.advance(p, () => {})
    assert.equal(d.mode, late ? 'hurl' : 'lift')
    d.foe!.health = 1
    d.check(p)
    d.check(p)
    assert.equal(d.fallen.length, 1)
    const where = d.fallen[0]
    const end = late ? d.aim : pillars[0]
    assert.ok(Math.hypot(where.x - end.x, where.y - end.y) < 0.35)
  }
})
