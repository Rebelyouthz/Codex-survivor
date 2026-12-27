import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { GoldFlight } from '../src/goldFlight.ts'
import { stream } from '../src/spoils.ts'

test('gold fly-by is uncommon, stays over reachable ground for its drops, and never turns to chase', () => {
  let visits = 0
  for (let seed = 1; seed <= 2000; seed++) {
    const f = new GoldFlight(stream(seed ^ 0x747c65dd))
    if (!Number.isFinite(f.at)) continue
    visits++
    const drops = []
    for (let age = 0; age <= 481; age++) {
      const gift = f.step(f.at + age, age ? -26 : 26, 0, 27, false)
      assert.equal(f.active, age < 480)
      if (!gift) continue
      assert.ok(Math.hypot(f.x, f.y) < 26)
      if (age === 240) assert.equal(f.x, 20)
      drops.push(gift)
    }
    assert.deepEqual(drops, ['xp','coin','scrap','xp','coin'])
  }
  assert.ok(visits > 220 && visits < 380, String(visits))
})

test('drops fall from the gold bat, without spawning a target or crediting kills', () => {
  const sim = new CombatSim({seed: 9, route:true, expedition:true, profileLevel:2})
  Object.assign(sim.goldFlight, {at: 1})
  const step = () => sim.step({ moveX:0, moveY:0, aimX:1, aimY:0, attack:false })
  step()
  assert.equal(sim.goldFlight.active,true)
  assert.ok(!sim.enemies.some(e=>e.active && e.gilded))
  for(let i=0;i<188;i++) step()
  const drop = sim.pickups.find(p=>p.active && p.born===sim.tick)
  assert.equal(drop?.kind, 'xp')
  assert.ok(drop.z > 1.8 && drop.z < sim.goldFlight.z)
  assert.equal(sim.kills,0)
  const blocked = new GoldFlight(()=>0)
  blocked.step(blocked.at,0,0,20,true)
  blocked.step(blocked.at+1,0,0,20,false)
  assert.equal(blocked.active,false)
})
