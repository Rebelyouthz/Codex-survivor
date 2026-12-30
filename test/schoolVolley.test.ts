import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, MANUALS, type WeaponId } from '../src/combat.ts'
import { schools, schoolIds, type Mark } from '../src/discipline.ts'

const firing = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: true }
function range(id: WeaponId, learned: Mark[]) {
  const capacity = ['revolver','pistol','blunderbuss','railgun','repeater'].includes(id) ? 6 : 0
  const sim = new CombatSim({ seed: 927, expedition: true, profileLevel: 5, starter: id, unlockedManuals: [id],
    disciplines: { weapons: { [id]: { practice: 28, learned } } },
    bonuses: { [id]: { damage: 1, speed: 1, precision: 1, magazine: capacity } } })
  sim['spawnTimer'] = sim['nextRift'] = Infinity
  sim.urns.length = 0
  sim.step({ ...firing, swap: true, attack: false })
  return sim
}
function volley(sim: CombatSim) {
  for (let i = 0; i < 180; i++) {
    sim.step(firing)
    const shots = sim['activeProjectiles'].filter(p => p.bornTick === sim.tick)
    if (shots.length) return { count: shots.length, damage: shots[0].damage }
  }
  throw Error('missing volley ' + sim.currentWeapon)
}

for (const kind of ['chamber','last'] as const) test(kind + ' on the tablet matches the actual regular volley after a rank up', () => {
  const field = kind === 'last' ? 'Final chamber' : 'First chamber'
  for (const id of schoolIds) {
    const { craft, strike } = schools[id]
    if (craft !== kind && strike !== kind) continue
    const sim = range(id, craft === kind ? ['grip','craft'] : ['sight','strike'])
    const offer = { ...MANUALS.find(c => c.id === id)!, level: 1, nextLevel: 2, worth: .4 }
    sim.cardLevels.opener = 2
    const rows = Object.fromEntries(sim.tabletFacts(offer))
    assert.equal(sim.projectileCount, 0)
    sim['take'](offer)
    const size = sim.player.maxMagazine
    const first = volley(sim)
    let last = first
    for (let i = 1; i < size; i++) last = volley(sim)
    assert.equal(sim.player.magazine, 0)
    const normal = volley(sim)
    assert.deepEqual(normal, first, id + ' after a reload')
    const { damage, count } = kind === 'last' ? last : first
    const expected = (count === 1 ? '' : count + ' × ') + Number(damage.toFixed(2)) + ' damage'
    assert.equal(rows[field], expected, id)
  }
})

test('Cold Start and Opening salvo apply to a full mortar like other first shots', () => {
  const sim = range('mortar', [])
  sim.cardLevels.opener = sim.cardLevels['reserve-core'] = 8
  sim.cardLevels.horizon = 2
  sim['pathRanks'].horizon = { p5: 1 }
  const first = volley(sim), next = volley(sim)
  assert.ok(Math.abs(first.damage / next.damage - (1 + .09 * sim['strength']('opener') + .2 + .09)) < 1e-8)
})
