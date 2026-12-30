import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, MANUALS, type WeaponId } from '../src/combat.ts'
import { pathMenu } from '../src/pathPreferences.ts'

function shell(id: 'rocket' | 'mortar', bleed: boolean) {
  const { sim, targets } = CombatSim.masteryLane(id, { weapons:{} }, 1, false, 2.7)
  const offer = sim['offer'](MANUALS.find(card => card.id === id)!)
  sim.status = 'cards'
  sim.cardChoices = [offer]
  if (bleed) {
    // Use the real path chooser, cycling out other recommendations if necessary.
    for (;;) {
      const row = pathMenu(sim,offer)
      if (row.options.some(path => path.id === 'bleed')) break
      assert.ok(row.exclude(row.options[0].id))
    }
  }
  assert.ok(sim.chooseCard(id, bleed ? 'bleed' : undefined))
  const strike = sim['hit'].bind(sim)
  let direct = 0, wounds = 0, puddles = 0
  sim['hit'] = (...args) => {
    const [foe,,,,,,,source] = args
    const before = foe.health, prior = foe.wound ?? 0
    const result = strike(...args)
    if (source === 'pool') puddles++
    if (source === 'explosion') direct += before - foe.health
    else assert.equal(foe.wound ?? 0, prior, source)
    wounds += (foe.wound ?? 0) - prior
    return result
  }
  for (let frame = 0; frame < 155; frame++)
    sim.step({ moveX:0, moveY:0, aimX:1, aimY:0, attack:!frame })
  return { direct, wounds, puddles, total:targets.reduce((sum,t) => sum + (1e6 - t.health),0) }
}

for (const id of ['rocket','mortar'] as const) test(id + ' applies Open wound only to the initial explosion', () => {
  const a = shell(id,false), b = shell(id,true)
  assert.ok(b.direct > 0)
  assert.equal(a.direct,b.direct)
  assert.equal(a.wounds,0)
  assert.ok(Math.abs(b.wounds - b.direct * .3) < 1e-6)
  assert.ok(b.total > a.total)
  if (id === 'mortar') assert.ok(b.puddles > 0)
})

test('shattering a frozen target, a second point and Deep Wounds use one capped impact and keep the source', () => {
  for (const id of ['rocket','mortar'] as WeaponId[]) {
    const { sim, targets:[foe] } = CombatSim.masteryLane(id,undefined,3,false,2.7)
    foe.statusElement = 'ice'
    foe.statusTime = 1
    sim.cardLevels.linger = 1
    sim['pathRanks'][id] = { bleed:2 }
    const hp = foe.health
    sim['hit'](foe, 10, id, 'physical', 1, 0, 'core', 'explosion')
    assert.ok(Math.abs((foe.wound ?? 0) - (hp-foe.health) * .7 * 1.12) < 1e-6)
    assert.equal(foe.woundWeapon,id)
    const previous = foe.wound
    sim['hit'](foe, 10, id, 'fire', 1, 0, 'core', 'school', { powerId:'pyre', schoolHit:1 })
    assert.equal(foe.wound,previous)
  }
})

test('a launch pays its frost shatter once without silently adding a second wound', () => {
  for (const id of ['katana','censer'] as const) {
    const { sim, targets:[foe] } = CombatSim.masteryLane(id,undefined,3,false,2.7)
    foe.statusElement='ice'
    foe.statusTime=1
    sim.cardLevels.linger=1
    sim['pathRanks'][id]={bleed:1}
    const hp=foe.health
    sim['hit'](foe,10,id,'physical',1,0,'core','launch')
    assert.ok(foe.health < hp)
    assert.equal(foe.wound ?? 0,0)
    assert.ok(sim.events.some(e=>e.source==='shatter'))
    sim['hit'](foe,10,id,'physical',1,0,'core','launch')
    assert.ok((foe.wound??0)>0)
  }
})
