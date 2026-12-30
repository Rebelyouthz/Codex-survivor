import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, CARDS, ARMS, MANUALS, EXTRAS, deckCard, WEAPON_SPECS, type WeaponId } from '../src/combat.ts'
import { schoolIds, schools, type Disciplines, type Mark } from '../src/discipline.ts'
import { WeaponStudy } from '../src/disciplineBattle.ts'
import { fusionRoutes, schoolNotice } from '../src/pathAtlas.ts'

const learned: Mark[] = ['grip','craft','sight','link','evolve','fuse']
const book = (id: WeaponId, nodes: Mark[] = learned): Disciplines => ({
  focus: nodes.includes('link') ? id : undefined,
  weapons: { [id]: { practice: 460, learned: nodes } },
})
const expedition = { expedition: true, profileLevel: 5, seed: 927, maxHealth: 500 }
const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
function range(id: WeaponId, rank: number, disciplines = book(id)) {
  const s = new CombatSim({ ...expedition, disciplines, skills: ['keen'] })
  if (id !== 'katana') { s.loadout.push(id); s['equip'](id) }
  s.cardLevels[id] = rank
  assert.ok(s['spawnEnemy']('grunt', 1.65, 0, 'bones'))
  const foe = s['activeEnemies'][0]
  Object.assign(foe, { x: s.player.x + (id === 'katana' ? 1 : 2.7), y: s.player.y, health: 1e6, maxHealth: 1e6, stun: 30 })
  return { s, foe }
}

test('all manual weapons train and both mastered impacts actually deal damage using their regular attack', () => {
  for (const id of schoolIds) {
    const { s, foe } = range(id, 8)
    s.cardLevels[schools[id].partner] = 8
    const hit = s['hit'].bind(s)
    const pulses: number[] = []
    s['hit'] = (...args) => {
      const hp = foe.health
      const result = hit(...args)
      if (args[0] === foe && args[7] === 'school' && foe.health < hp) pulses.push(s.tick)
      return result
    }
    for (let i = 0; i < 164 && pulses.length < 2; i++) s.step({ ...idle, attack: i < 45 })
    assert.ok(s.study?.practice[id], id)
    assert.equal(pulses.length, 2, id)
    assert.equal(s.study!.seals[id], 2, id)
    assert.equal(pulses[1] - pulses[0], 12, id)
  }
})

test('rank 3 and both rank 8s activate distinct stages. Pellets, echoes and swapping never create another pulse', () => {
  for (const [r, companion, count] of [[2,8,0], [3,0,1], [7,8,1], [8,7,1], [8,8,2]]) {
    const { s, foe } = range('shotgun', r)
    s.cardLevels.quake = companion
    for (let i = 0; i < 13; i++) s['hit'](foe, 10, 'shotgun', 'physical', 1, 0, 'core', 'shotgun')
    assert.equal(s.study!.practice.shotgun, 1)
    assert.equal(s['delayed'].length, count)
    s['equip']('katana')
    const hp = foe.health
    for (let i = 0; i < 18; i++) s.step(idle)
    assert.equal(s['delayed'].length, 0)
    assert.deepEqual(s.study!.practice, { shotgun: 1 })
    assert.equal(foe.health < hp, count > 0)
    assert.equal(s.study!.seals.shotgun ?? 0, count)
  }
})

test('cards, ammunition jumps, practice targets and gold carriers award no manual practice', () => {
  const { s, foe } = range('pistol', 8)
  s['hit'](foe, 10, 'pistol', 'electric', 1, 0, 'core', 'lightning', { powerId: 'lightning' })
  s['hit'](foe, 10, 'pistol', 'electric', 1, 0, 'core', 'round-arc')
  foe.practiceDummy = true
  s['hit'](foe, 10, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  foe.practiceDummy = false
  foe.gilded = 1
  s['hit'](foe, 10, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  assert.deepEqual(s.study!.practice, {})
  assert.equal(s['delayed'].length, 0)
  assert.equal(new CombatSim({ ...expedition, disciplines: book('pistol'), trainingOpening: true }).study, undefined)
})

test('practice and healing clocks survive a trip through the vault and cap independently', () => {
  const a = new WeaponStudy(book('katana')), b = new WeaponStudy(book('katana'))
  a.contact('pistol', 987)
  a.seals.pistol = 2
  a.echoAt.pistol = 1197
  a.contact('shotgun', 987)
  assert.ok(a.canMend('katana', 990))
  a.transfer(b, 1000, 0)
  assert.equal(b.seals.pistol, 2)
  b.contact('pistol', 16)
  assert.equal(b.practice.pistol, 1)
  b.contact('pistol', 17)
  assert.equal(b.practice.pistol, 2)
  assert.equal(b.echoAt.pistol, 197)
  b.transfer(a, 195, 1000)
  assert.equal(a.echoAt.pistol, 1002)
  assert.ok(!a.canMend('katana', 1094))
  assert.ok(a.canMend('katana', 1095))
  for (let n = 0; n < 8000; n++) a.contact('shotgun', 1000 + n)
  assert.deepEqual(a.practice, { pistol: 2, shotgun: 80 })
})

test('automatic slot rebates never stack with another weapon or a card already in a twin pair', () => {
  const disciplines = book('pistol')
  disciplines.weapons.rocket = book('rocket').weapons.rocket
  const { s } = range('pistol', 8, disciplines)
  const powers = s['activePowerLevels']
  assert.equal(s.automaticCount, 0)
  powers.lightning = s.cardLevels.lightning = 8
  assert.equal(s.automaticCount, 0)
  powers.waterfall = s.cardLevels.waterfall = 8
  assert.equal(s.automaticCount, 1)
  s.cardLevels.rocket = 8
  powers.meteor = s.cardLevels.meteor = 8
  assert.equal(s.automaticCount, 1)
  powers.aura = s.cardLevels.aura = 8
  assert.equal(s.automaticCount, 2)
})

test('pinning a school respects discovery, bans and the real draw pool without consuming a roll', () => {
  const run = new CombatSim({ ...expedition, disciplines: book('pistol') })
  run.level = 5
  assert.equal(run.trackedSchool, 'pistol')
  run['banished'].add('lightning')
  const [route] = fusionRoutes(run)
  assert.equal(route.key, 'study-pistol')
  assert.equal(route.right.reason, 'Banished this run')
  run['drawCards']()
  assert.ok(run.cardChoices.every(c => c.id !== 'lightning'))
  const sealed = new CombatSim({ ...expedition, disciplines: book('cindermaw') })
  sealed.level = 5
  const [plan] = fusionRoutes(sealed)
  assert.equal(plan.state, 'Requirements')
  sealed['drawCards']()
  assert.ok(sealed.cardChoices.every(c => c.id !== 'cindermaw' && c.id !== 'cindercoil'))
  const { s } = range('pistol', 7)
  s.level = 5
  s['activePowerLevels'].lightning = s.cardLevels.lightning = 8
  s['drawCards']()
  assert.equal(fusionRoutes(s)[0].state, 'Ready to fuse')
  assert.equal(schoolNotice(s, { id: 'pistol', nextLevel: 8 })?.kind, 'Weapon fusion')
  assert.equal(schoolNotice(s, { id: 'pistol', nextLevel: 3 })?.kind, 'Evolution')
})

test('field packs increase both starting and replenished stock', () => {
  const { s } = range('smg', 1)
  const capacity = Math.ceil(WEAPON_SPECS.smg.reserve * 1.15)
  assert.equal(s.player.reserve, capacity)
  s['reserves'].smg = 0
  s['refillAmmo'](2)
  assert.equal(s['reserves'].smg, capacity)
})

test('tracking ends at the actual unlock in either order, and never early for a learned fusion', () => {
  for (const id of schoolIds) {
    const partner = schools[id].partner
    for (const fuse of [false, true]) {
      for (const firstManual of [true, false]) {
        const run = new CombatSim({ ...expedition, skills: ['keen'], unlockedManuals: ['pistol'], starter: id === 'katana' ? 'pistol' : undefined, disciplines: book(id, fuse ? learned : ['grip', 'link']) })
        const order = firstManual ? [id, partner] : [partner, id]
        const take = (key: string, nextLevel: number) => {
          const card = run['deck']().manuals.find(c => c.id === key) ?? deckCard(key) ?? [...CARDS,...ARMS,...MANUALS,...EXTRAS].find(c => c.id === key)
          assert.ok(card, key)
          run['take']({ ...card, nextLevel, level: run['cardLevel'](key) })
        }
        assert.equal(run.trackedSchool, id)
        if (id !== 'katana' || !firstManual) take(order[0], 1)
        if (id !== 'katana') assert.equal(run.trackedSchool, id)
        if (id !== 'katana' || firstManual) take(order[1], 1)
        if (fuse) {
          assert.equal(run.trackedSchool, id)
          take(order[0], 8)
          assert.equal(run.trackedSchool, id)
          take(order[1], 8)
        }
        assert.equal(run.trackedPair, undefined, [id, ...order, fuse].join(' '))
        assert.ok(fusionRoutes(run).find(row => row.key === 'study-' + id)?.active)
      }
    }
  }
})

test('an echo spent on an empty patch of ground earns no award and a later miss cannot upgrade silver', () => {
  for (const hit of [false,true]) {
    const { s, foe } = range('shotgun', 8)
    s.cardLevels[schools.shotgun.partner] = 8
    s['hit'](foe, 10, 'shotgun', 'physical', 1, 0, 'core', 'shotgun')
    assert.equal(s.study!.seals.shotgun, undefined)
    if (hit) for (let i = 0; i < 6; i++) s.step(idle)
    foe.x += 40
    for (let i = 0; i < 18; i++) s.step(idle)
    assert.equal(s.study!.seals.shotgun, hit ? 1 : undefined)
  }
})
