import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { heroKit } from '../src/heroKit.ts'
import { Progression } from '../src/progression.ts'
import { handSite } from '../src/paths.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function saved(id: 'sun' | 'storm', equipped: boolean, level = 2) {
  const camp = new Progression({
    version: 2, veteranControls: false, buildings: { forge: 4, observatory: 4 },
    inventory: { items: [{ id: 'tool', kind: id }], equipped: equipped ? { ranged: 'tool' } : {} },
    disciplines: { opener: id, weapons: { [id]: { practice: 72, learned: ['grip', 'craft', 'evolve'] } } },
    hero: { level: 7, skills: ['keen'] }, vault: [{ id, rarity: 'Mythical', level, mod: 'prime' }],
  })
  return new Progression(JSON.parse(JSON.stringify(camp.state)))
}

for (const id of ['sun', 'storm'] as const) test(id + ' brings its studied rank once and earns Prime only on a real pick', () => {
  for (const equipped of [true, false]) {
    const camp = saved(id, equipped)
    const s = new CombatSim({ ...heroKit(camp), route: true, stage: 1, seed: 103 })
    assert.equal(s.cardLevels[id] ?? 0, equipped ? 5 : 0)
    assert.equal(s.charge, 0)
    assert.equal(s['quality'][id] ?? 0, 0)
    assert.deepEqual(s.study!.practice, {})
    s.xp = s.xpRequired
    for (let i=0; i<120 && s.status !== 'cards'; i++) s.step(idle)
    const first = s.cardChoices.find(c => c.id === id)!
    assert.equal(first.nextLevel, equipped ? 6 : 5)
    assert.ok(s.chooseCard(id))
    assert.equal(s.cardLevels[id], first.nextLevel)
    assert.equal(s.charge, 3)
    assert.equal(s.chooseCard(id), false)
    Object.assign(s.player, handSite)
    const vault = s.enterArchive(true)!
    assert.equal(vault.cardLevels[id], first.nextLevel)
    assert.equal(vault.charge, 3)
    vault.passage!.crossed = true
    assert.ok(s.leaveArchive(vault))
    assert.equal(s.cardLevels[id], first.nextLevel)
    assert.equal(s.charge, 3)
    assert.equal(new CombatSim({ ...heroKit(camp), route: true }).cardLevels[id] ?? 0, equipped ? 5 : 0)
  }
})

test('old LV3 study fires an Evolution after the first weapon swap without granting a free card bonus', () => {
  const s = new CombatSim({ ...heroKit(saved('storm', true, 3)), route: true, seed: 103 })
  assert.equal(s.cardLevels.storm, 5)
  s.step({ ...idle, swap: true })
  assert.equal(s.currentWeapon, 'storm')
  assert.ok(s['spawnEnemy']('grunt', s.player.x + 2.5, s.player.y))
  Object.assign(s['activeEnemies'].at(-1)!, { x:s.player.x+2.5, y:s.player.y, health:1e6, maxHealth:1e6, stun:60 })
  for (let i=0; i<90 && !s.study!.seals.storm; i++) s.step({ ...idle, attack:i===0 })
  assert.equal(s.study!.seals.storm, 1)
  assert.equal(s.charge, 0)
  assert.equal(s.study!.practice.storm, 1)
})

test('a worn sidearm, strap, mirror and legacy reserve use only their own study on departure', () => {
  for (const legacy of [false,true]) {
    const c = new Progression({
      version: 2, veteranControls: false, buildings: { forge:4 }, hero:{ level:15, skills:['harness','keen'] },
      paths:{ mirror:3 }, blueprints:['pistol','sun','storm'], reserveWeapon: legacy ? 'sun' : undefined,
      inventory:{ items:[{id:'p',kind:'pistol'},{id:'a',kind:'sun'},{id:'b',kind:'storm'}],
        equipped:{ranged:'p'}, holsters:{harness:legacy ? undefined : 'a',mirror:'b'} },
      vault:[{id:'sun', rarity:'Rare', level:2},{id:'storm',rarity:'Legendary', level:2}],
    })
    const kit = heroKit(c)
    const s = new CombatSim({ ...kit, route:true })
    assert.deepEqual(s.loadout,['katana','pistol','sun','storm'])
    assert.deepEqual(s.loadout.map(id=>s.cardLevels[id]),[1,1,3,4])
    for(const flags of [{trainingOpening:true}, {perimeter:true}]) {
      const bare = new CombatSim({...kit,...flags})
      assert.equal(bare.cardLevels.sun,1)
      assert.equal(bare.cardLevels.storm,1)
    }
    const lane = CombatSim.masteryLane('sun', c.state.disciplines, 1, false, 2.7)
    assert.equal(lane.sim.cardLevels.sun,1)
  }
})
