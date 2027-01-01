import test from 'node:test'
import assert from 'node:assert/strict'
import { Color, Scene } from 'three'
import { Actors } from '../src/actors.ts'
import { CombatSim, type CombatEvent, type PowerEffectId, type WeaponId } from '../src/combat.ts'
import { DevilBats } from '../src/devilBat.ts'
import { deliveryEdge } from '../src/edgeContact.ts'
import { contactLight, packContact } from '../src/impactLight.ts'
import { cavityScale, directWeapon } from '../src/impactMotion.ts'
import { footprint, powerFootprint } from '../src/impactSurface.ts'
import { hunterFall, hunterImpulse } from '../src/hunt.ts'
import { breakMask } from '../src/hunterDamage.ts'
import { channelRadius, widening } from '../src/woundTrack.ts'

const hit: CombatEvent = {
  weapon: 'shotgun', source: 'shotgun', type: 'hit', element: 'physical',
  x: .5, y: 0, z: .9, dx: 1, dy: 0, power: 18, zone: 'leg', responseVariant: 0,
}

function power(id: PowerEffectId): CombatEvent {
  return { ...hit, powerId: id, source: id, edge: deliveryEdge(id, id) }
}

test('the fresh lip uses only its existing palette slot, even at peak strength', () => {
  for (const channel of [-1, 0, 1, 2, 3]) {
    const packed = packContact(3, channel)
    assert.equal(Math.floor(packed), channel + 1)
    assert.equal(packed % 1, .5)
    assert.equal(packContact(0, channel), 0)
  }
  assert.equal(contactLight(0), 0)
  assert.ok(contactLight(.105) > contactLight(.066))
  assert.ok(contactLight(.066) < .3)
})

test('repeated pellets do not restart the bat flash or suppress its recoil', t => {
  const sim = new CombatSim({ seed: 414 })
  sim['spawnEnemy']('wing', 2, 0, 'mothman')
  const e = sim.enemies.find(enemy => enemy.active)!
  const bats = new DevilBats()
  t.after(() => bats.dispose())
  const live = (dt: number) => {
    bats.begin()
    bats.live(e, 0, dt, true, 0)
    return bats['temper'].getY(0)
  }
  const pellet = { ...hit, targetId: e.id, targetGeneration: e.generation, breed: e.breed, pelletTravel: 1 }
  assert.equal(live(1/60), 0)
  bats.hit(pellet)
  const peak = live(.01)
  assert.ok(peak > 0 && peak <= .105)
  for (let i=0; i<5; i++) {
    bats.hit(pellet)
    assert.ok(live(.015) < peak)
  }
  assert.equal(live(.001), 0)
  assert.ok(bats['bats'][e.id].hitTime > 0)
  assert.ok(Math.abs(bats.mesh.instanceMatrix.array[12] - e.x) > .01)
})

test('every projectile and power uses a finite local imprint and a source-specific hunter impulse', () => {
  const unique = new Set<string>()
  for (const id of Object.keys(powerFootprint) as PowerEffectId[]) {
    const e = power(id)
    assert.equal(footprint(e) < 0, !!e.edge, id)
    assert.ok(Math.abs(footprint(e)) > 0, id)
    assert.equal(directWeapon(e), undefined)
    const other = { ...e, weapon: 'katana' as const }
    assert.equal(footprint(other), footprint(e))
    assert.equal(hunterFall(other), hunterFall(e))
    assert.equal(breakMask(other, 1), breakMask(e, 1))
    assert.deepEqual(hunterImpulse(other), hunterImpulse(e))
    assert.ok(hunterImpulse(e).every(Number.isFinite), id)
    unique.add(hunterImpulse(e).join(','))
  }
  assert.equal(unique.size, Object.keys(powerFootprint).length)
  for (const weapon of Object.keys(channelRadius) as WeaponId[]) {
    const e = { ...hit, weapon, source: weapon, edge: deliveryEdge(weapon) }
    const strong = { ...e, rank: 8, strikeCount: 2, grouping: 2 }
    assert.equal(directWeapon(e), weapon)
    assert.ok(Number.isFinite(footprint(e)) && footprint(e) !== 0, weapon)
    assert.ok(cavityScale(strong)*widening(strong) > cavityScale(e)*widening(e))
    assert.ok(hunterImpulse(e).every(Number.isFinite), weapon)
  }
})

test('only physical contact can sever a limb, even with a borrowed aura or an equipped shotgun', () => {
  const ring = power('aura')
  assert.ok(breakMask(ring, 1))
  assert.equal(hunterFall(ring), 'slice')
  const breath = { ...ring, source: 'spell', edge: undefined, element: 'fire' as const }
  assert.ok(footprint(breath) > 0)
  for (const e of [breath, { ...ring, lingering: true }, { ...hit, source: 'counter' },
    { ...hit, source: 'round-arc' }, { ...hit, pelletTravel: 13 }]) assert.equal(breakMask(e, 1), 0)
  assert.ok(breakMask({ ...hit, pelletTravel: 1 }, 1))
  assert.ok(breakMask({ ...hit, pelletTravel: 13, grouping: 4 }, 1))
})

test('a rift pulls against the wave and a geyser rises without another sheet allocation', t => {
  const actors = new Actors(new Scene()), game = new CombatSim({ seed: 96 })
  t.after(() => actors.dispose())
  const g = actors['gore']
  const { sheet, throwBy } = g.mesh.geometry.attributes
  const tone = new Color('#870c1a')
  const burst = (e: CombatEvent) => {
    g.clear()
    g.budget = 2
    actors['bleed'](e, game, tone, true)
    assert.equal(g.count, 2)
    return { dx: throwBy.getX(0), lift: throwBy.getZ(0), length: sheet.getY(0) }
  }
  const rift = burst(power('rift'))
  const wave = burst(power('waterfall'))
  const geyser = burst(power('geyser'))
  assert.ok(rift.dx < 0 && wave.dx > 0)
  assert.ok(geyser.lift > wave.lift && geyser.length < wave.length)
  assert.deepEqual(rift, burst({ ...power('rift'), weapon: 'flame' }))
  assert.ok(burst({ ...power('rift'), rank: 8 }).length > rift.length)
  assert.notDeepEqual(geyser, burst({ ...power('geyser'), responseVariant: 3 }))
})
