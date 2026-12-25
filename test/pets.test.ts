import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { CombatSim, type CombatOptions } from '../src/combat.ts'
import { FEATS, ghostAt, GHOSTS } from '../src/feats.ts'
import { heroKit } from '../src/heroKit.ts'
import { JOINTS, PetPose, calmMood, readSkin } from '../src/petBody.ts'
import {
  ADULT_AT,
  bredGrade,
  chestEgg,
  inherit,
  levelCap,
  petDamage,
  petWait,
  petReach,
  trainingRank,
  huntBonus,
  wardTime,
  patrolYield,
  petGift,
  PETS,
  PET_SPECIES,
  petSize,
  rollTraits,
  TRAIT_IDS,
  type PetBuild,
  type PetSpecies,
} from '../src/pets.ts'
import { MOST_PETS, petBuild, petTrio, Progression, RARITIES } from '../src/progression.ts'

const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: 1, attack: false }
const born = (species: PetSpecies, more: Partial<PetBuild> = {}): PetBuild => ({
  species,
  grade: 0,
  level: 6,
  traits: [],
  ...more,
})
function hatchery(state: object = {}) {
  const game = new Progression({
    buildings: { hearth: 9, hatchery: 9 },
    resources: { essence: 90 },
    ...state,
  } as ConstructorParameters<typeof Progression>[0])
  assert.equal(game.buildInfo('hatchery').completed, true)
  return game
}
const grown = (id: string, species: PetSpecies, rarity = 'Common', level = 5, traits: string[] = ['fierce']) => ({
  id,
  species,
  stage: 'adult',
  assignment: 'home',
  rarity,
  level,
  xp: 0,
  traits,
})
/** A quiet field with one crowd in front of Liv. */
function field(pet: PetBuild, more: Partial<CombatOptions> = {}) {
  const sim = new CombatSim({ seed: 5, duration: 600, maxHealth: 900, pet, ...more })
  return sim
}

test('every companion finds its own prey, strikes with its element and comes home', () => {
  for (const species of PET_SPECIES) {
    const sim = field(born(species))
    const told = new Set<string>()
    let struck = 0,
      far = 0
    for (let i = 0; i < 60 * 26; i++) {
      sim.xp = 0
      sim.player.health = sim.player.maxHealth
      sim.step(idle)
      for (const event of sim.events) {
        if (event.type === 'pet') told.add(event.source!)
        if (
          event.type === 'hit' &&
          (event.source === 'pet' || (species === 'sparkwing' && event.powerId === 'shock'))
        ) {
          struck++
          assert.equal(event.element, PETS[species].element)
        }
      }
      far = Math.max(far, Math.hypot(sim.pet!.x - sim.player.x, sim.pet!.y - sim.player.y))
    }
    assert.ok(struck >= 3, species + ' struck ' + struck)
    assert.ok(far < 13.1, species + ' strayed ' + far)
    const own = { mossling: 'leap', grim: 'bite', corbie: 'stoop', sparkwing: 'arc', knucker: 'breath' }[species]
    assert.ok(told.has(own), species + ' never tells of its ' + own)
  }
})

test('each call answers once when it is full, strikes the crowd and repeats exactly', () => {
  for (const species of PET_SPECIES) {
    const run = () => {
      const sim = field(born(species, { grade: 3 }))
      let signs = 0,
        started = 0
      const log: number[] = []
      for (let i = 0; i < 60 * 24; i++) {
        sim.xp = 0
        sim.player.health = sim.player.maxHealth
        if (i === 60 * 12) sim.callCharge = 1
        // Held down, it must not go off twice.
        sim.step({ ...idle, call: i >= 60 * 12 })
        if (sim.call.id && sim.call.t <= 1) started++
        for (const event of sim.events) if (event.type === 'feat' && event.feat === PETS[species].call) signs++
      }
      log.push(sim.kills, Math.round(sim.pet!.x * 1e6), Math.round(sim.callCharge * 1e6))
      return { signs, started, log, species }
    }
    const first = run()
    assert.ok(first.signs >= 1, species)
    assert.ok(first.started >= 1 && first.started <= 2, species + ' started ' + first.started)
    assert.deepEqual(run(), first)
  }
})

test('a guardian takes one blow and then needs its rest', () => {
  const sim = field(born('grim', { traits: ['guardian'] }), { maxHealth: 60 })
  let guarded = 0
  for (let i = 0; i < 60 * 40 && sim.status !== 'dead'; i++) {
    sim.xp = 0
    sim.step(idle)
    for (const event of sim.events) if (event.type === 'pet' && event.source === 'guard') guarded++
  }
  assert.ok(guarded >= 1 && guarded <= 2, String(guarded))
})

test('spirit beasts leave from and return to Liv and never jump', () => {
  for (const id of ['foxfire', 'unkindness'] as const)
    for (let i = 0; i < GHOSTS[id]!; i++) {
      const spot = { x: 0, y: 0, z: 0 }
      let last: { x: number; y: number } | undefined
      for (let t = 0; t < FEATS[id].ticks; t++) {
        ghostAt({ id, t, x: 0, y: 0, area: 1 }, i, 0, 0, spot)
        assert.ok([spot.x, spot.y, spot.z].every(Number.isFinite))
        if (last) assert.ok(Math.hypot(spot.x - last.x, spot.y - last.y) < 0.75, id + ' ' + t)
        last = { x: spot.x, y: spot.y }
      }
      assert.ok(Math.hypot(last!.x, last!.y) < 1.4, id)
    }
})

test('rarity, level and traits make it stronger and larger, and the young lend less', () => {
  for (const species of PET_SPECIES) {
    let damage = 0,
      size = 0
    for (let grade = 0; grade < RARITIES.length; grade++) {
      const pet = born(species, { grade, level: levelCap(grade) })
      assert.ok(petDamage(pet) > damage && petSize(pet) > size)
      damage = petDamage(pet)
      size = petSize(pet)
    }
    assert.ok(size < 1.35)
    assert.ok(petGift(born(species, { young: true })).value < petGift(born(species)).value)
  }
})

test('three alike become one of the next rarity and keep the best of all three', () => {
  const game = hatchery({
    pets: [
      grown('a', 'corbie', 'Rare', 7, ['keen']),
      grown('b', 'corbie', 'Rare', 12, ['swift']),
      grown('c', 'corbie', 'Rare', 4, ['loyal']),
      grown('d', 'grim', 'Rare', 4),
    ],
  })
  assert.equal(petTrio(game.state.pets, 'd'), undefined)
  assert.equal(game.mergePets('d'), false)
  assert.equal(game.mergePets('a'), true)
  assert.equal(game.state.pets.length, 2)
  const [first] = game.state.pets
  assert.equal(first.rarity, 'Epic')
  assert.equal(first.level, 12)
  assert.deepEqual([...first.traits].sort(), ['keen', 'loyal', 'swift'])
  assert.equal(game.mergePets('a'), false)
})

test('any two grown ones breed once between runs and the egg takes after both', () => {
  const game = hatchery({
    pets: [grown('a', 'corbie', 'Rare', 7, ['keen']), grown('b', 'knucker', 'Rare', 7, ['swift'])],
  })
  assert.equal(
    game.breedPets('a', 'b', () => 0.4),
    true,
  )
  const egg = game.state.pets[2]
  assert.equal(egg.stage, 'egg')
  assert.ok(['corbie', 'knucker'].includes(egg.species))
  assert.ok(RARITIES.indexOf(egg.rarity) >= 1)
  assert.equal(game.breedPets('a', 'b'), false)
  game.finishRun({ outcome: 'death', xp: 40 })
  assert.equal(game.breedPets('a', 'b'), true)
  for (let k = 0; k < 200; k++) {
    const traits = inherit(['keen', 'loyal'], ['swift'], Math.random)
    assert.ok(traits.length >= 1 && traits.length <= 3 && new Set(traits).size === traits.length)
    assert.ok(traits.every((t) => TRAIT_IDS.includes(t)))
    const grade = bredGrade(2, 4, Math.random())
    assert.ok(grade >= 0 && grade <= 5)
  }
})

test('the one that comes along grows with the run, lends its gift and stays chosen', () => {
  const game = hatchery({ pets: [grown('a', 'knucker'), { ...grown('b', 'grim'), stage: 'juvenile', level: 1 }] })
  const bare = heroKit(game)
  assert.equal(bare.pet, undefined)
  assert.equal(game.leadPet('a'), true)
  const with_ = heroKit(game)
  assert.equal(with_.pet!.species, 'knucker')
  assert.ok(with_.maxHealth! > bare.maxHealth!)
  assert.equal(game.leadPet('b'), true)
  assert.equal(game.state.pets[0].assignment, 'home')
  for (let run = 0; run < 6; run++) game.finishRun({ outcome: 'death', xp: 220 })
  const pup = game.state.pets[1]
  assert.equal(pup.assignment, 'expedition')
  assert.equal(pup.stage, 'adult')
  assert.ok(pup.level >= ADULT_AT && pup.level <= levelCap(0))
})

test('old saves keep their companions and broken ones are mended', () => {
  const game = new Progression({
    pets: [
      { id: 'x', species: 'mossling', stage: 'adult', assignment: 'expedition' },
      { id: 'y', species: 'sparkwing', stage: 'egg', assignment: 'patrol' },
      {
        id: 'z',
        species: 'sparkwing',
        stage: 'adult',
        assignment: 'home',
        rarity: 'Silly',
        level: 900,
        traits: ['nope'],
      },
    ],
  } as never)
  const [x, y, z] = game.state.pets
  assert.equal(x.assignment, 'expedition')
  assert.equal(x.rarity, 'Common')
  assert.ok(x.level >= ADULT_AT && x.traits.length >= 1)
  assert.equal(y.assignment, 'home')
  assert.equal(z.rarity, 'Common')
  assert.ok(z.level <= levelCap(0))
  assert.ok(z.traits.every((t) => TRAIT_IDS.includes(t)))
})

test('eggs from chests come home after a run, whatever its end, and never overfill the pen', () => {
  let found = 0
  let n = 0
  const roll = () => ((n = (n * 16807 + 11) % 2147483647), n / 2147483647)
  for (let i = 0; i < 400; i++) {
    const egg = chestEgg(i % 6, roll)
    if (!egg) continue
    found++
    assert.ok(PET_SPECIES.includes(egg.species) && egg.grade >= 0 && egg.grade <= 5)
    assert.ok(rollTraits(egg.grade, roll).length >= 1)
  }
  assert.ok(found > 40 && found < 330, String(found))
  const game = hatchery({ pets: Array.from({ length: MOST_PETS - 1 }, (_, i) => grown('p' + i, 'grim')) })
  const eggs = [
    { species: 'corbie' as const, grade: 3 },
    { species: 'grim' as const, grade: 1 },
  ]
  game.finishRun({ outcome: 'death', xp: 0, spoils: { couplings: 0, coins: 0, finds: [], eggs } } as never)
  assert.equal(game.state.pets.length, MOST_PETS)
  assert.equal(game.state.pets.at(-1)!.rarity, 'Epic')
})

test('the bodies are whole, light enough for a phone and bend without tearing', () => {
  for (const species of PET_SPECIES) {
    const file = readFileSync(new URL('../public/media/pet-' + species + '.bin', import.meta.url))
    assert.ok(file.length < 260_000, species + ' ' + file.length)
    const skin = readSkin(file.buffer.slice(file.byteOffset, file.byteOffset + file.length) as ArrayBuffer)
    assert.equal(skin.rest.length, JOINTS)
    assert.ok(skin.body.getIndex()!.count / 3 < 9500)
    const { array: joint } = skin.body.getAttribute('aJoint'),
      { array: weight } = skin.body.getAttribute('aWeight')
    for (let i = 0; i < joint.length; i += 4) {
      assert.ok(joint[i]! < JOINTS)
      assert.ok(Math.abs(weight[i]! + weight[i + 1]! + weight[i + 2]! + weight[i + 3]! - 255) <= 3)
    }
    const pose = new PetPose(species, skin.rest),
      out = new Float32Array(JOINTS * 12)
    const place = skin.body.getAttribute('position')
    for (const mood of [
      { speed: 0 },
      { speed: 1 },
      { speed: 3 },
      { speed: 9 },
      { sit: 1 },
      { lie: 1 },
      { leap: 0.5, bite: 1 },
      { call: 1 },
      { breath: 1 },
      { fold: 1 },
      { stoop: 1, speed: 9 },
    ]) {
      for (let i = 0; i < 40; i++) pose.update(Object.assign(calmMood(), mood), 1, 1 / 60, out)
      assert.ok(out.every(Number.isFinite), species + ' ' + JSON.stringify(mood))
      let low = 9,
        wide = 0
      for (let v = 0; v < place.count; v += 7) {
        let x = 0,
          y = 0,
          z = 0
        for (let k = 0; k < 4; k++) {
          const w = weight[v * 4 + k]! / 255
          if (!w) continue
          const m = joint[v * 4 + k]! * 12
          const [px, py, pz] = [place.getX(v), place.getY(v), place.getZ(v)]
          x += w * (out[m]! * px + out[m + 1]! * py + out[m + 2]! * pz + out[m + 3]!)
          y += w * (out[m + 4]! * px + out[m + 5]! * py + out[m + 6]! * pz + out[m + 7]!)
          z += w * (out[m + 8]! * px + out[m + 9]! * py + out[m + 10]! * pz + out[m + 11]!)
        }
        low = Math.min(low, y)
        wide = Math.max(wide, Math.hypot(x, z))
      }
      assert.ok(wide < 1.35, species + ' stretches to ' + wide)
      // Four-footed ones stand on the ground in every pose but the leap. A gallop has a moment in the air.
      if (!pose.winged && !('leap' in mood))
        assert.ok(
          low > -0.09 && low < ('speed' in mood && mood.speed! > 4 ? 0.2 : 0.06),
          species + JSON.stringify(mood) + low,
        )
    }
  }
})

test('Mythical survives a chest, hatching, breeding and two reloads without turning into Relic', () => {
  const game = hatchery({ pets: [grown('parent', 'grim', 'Mythical')] })
  const eggs = [{ species: 'grim' as const, grade: 5 }]
  game.finishRun({ outcome: 'death', xp: 0, spoils: { couplings: 0, coins: 0, finds: [], eggs } } as never)
  const restored = new Progression(JSON.parse(JSON.stringify(game.state)))
  const egg = restored.state.pets.at(-1)!
  assert.equal(egg.rarity, 'Mythical')
  assert.ok(restored.petCare(egg.id) && restored.petCare(egg.id))
  assert.ok(restored.breedPets('parent', egg.id, () => 0.77))
  const again = new Progression(JSON.parse(JSON.stringify(restored.state)))
  assert.equal(again.state.pets.at(-1)!.rarity, 'Mythical')
})

test('three Relic Grims produce one Mythical that lands finite hits in combat', () => {
  const game = hatchery({ pets: ['a', 'b', 'c'].map((key) => grown(key, 'grim', 'Relic')) })
  assert.ok(game.mergePets('a'))
  const pet = new Progression(game.state).state.pets[0]!
  assert.equal(pet.rarity, 'Mythical')
  const s = field(petBuild(pet))
  s['spawnEnemy']('brute', 2)
  for (let i = 0; i < 600; i++) {
    s.step(idle)
    const hit = s.events.find((e) => e.type === 'hit' && e.source === 'pet')
    if (hit) return assert.ok(Number.isFinite(hit.power) && hit.power > 0)
  }
  assert.fail('Grim never hit a target')
})

test('adult kits keep separate slots, scale live values and survive reloads without sharing', () => {
  const g = hatchery({ pets: [grown('a', 'grim', 'Rare', 5), grown('b', 'grim', 'Rare', 6)] })
  assert.ok(!g.fitPet('a', 'charm', 'brass'))
  assert.ok(!g.fitPet('b', 'harness', 'amber' as never))
  assert.ok(g.fitPet('b', 'harness', 'fang'))
  assert.ok(g.fitPet('b', 'charm', 'brass'))
  const saved = new Progression(g.state)
  const b = petBuild(saved.state.pets[1]!)
  const plain = { ...b, harness: undefined, charm: undefined }
  assert.equal(petDamage(b), petDamage(plain) * 1.22)
  assert.equal(petWait(b), petWait(plain) * 1.1)
  assert.equal(field(b).pet!.haste, field(plain).pet!.haste * 1.18)
  assert.ok(saved.fitPet('b', 'harness', 'reed'))
  assert.ok(saved.fitPet('b', 'charm', 'amber'))
  const changed = petBuild(saved.state.pets[1]!)
  assert.equal(petGift(changed).value, petGift(plain).value * 1.2)
  assert.ok(petWait(changed) < petWait(plain))
  assert.ok(saved.fitPet('b', 'charm', undefined))
  assert.ok(!saved.state.pets[0]!.harness)
})
test('merges never eat a protected, deployed or patrolling companion', () => {
  const game = hatchery({ pets: ['a', 'b', 'c', 'd', 'e'].map((id) => grown(id, 'corbie')) })
  assert.ok(game.leadPet('b') && game.assignPet('c', 'patrol') && game.favouritePet('d'))
  const g = new Progression(game.state)
  assert.ok(!g.mergePets('a'))
  assert.ok(g.favouritePet('d') && g.mergePets('a'))
  assert.deepEqual(
    g.state.pets.map((p) => p.id),
    ['a', 'b', 'c'],
  )
})
test('trail pins are banked once, never pay for an invalid parent, and force the selected trait', () => {
  const g = hatchery({
    unlockedStage: 4,
    pets: [grown('a', 'grim'), grown('b', 'corbie', 'Rare', 5, ['keen', 'swift'])],
  })
  assert.ok(g.beginPath(1, 'birds', 0))
  for (let i = 0; i < 3; i++) assert.ok(g.bankRoom('birds', i))
  assert.ok(!g.bankRoom('birds', 2))
  const saved = new Progression(g.state)
  assert.equal(saved.state.broodPins, 1)
  assert.ok(!saved.breedPets('b', 'a', () => 0, 'fierce'))
  assert.equal(saved.state.resources.essence, 90)
  assert.ok(saved.breedPets('b', 'a', () => 0, 'swift'))
  assert.equal(saved.state.broodPins, 0)
  assert.deepEqual(saved.state.pets.at(-1)!.traits.slice(0, 2), ['swift', 'fierce'])
})

test('names and specialization survive the stable, while training stays one choice at a time', () => {
  const g = hatchery({ pets: [grown('a', 'grim', 'Rare', 10, ['guardian']), { ...grown('b', 'grim'), stage: 'egg' }] })
  assert.ok(!g.trainPet('b', 'hunting'))
  assert.ok(g.namePet('a', '  Måne   II  ') && g.trainPet('a', 'tracking'))
  const saved = new Progression(g.state)
  const a = saved.state.pets[0]!
  assert.equal(a.nickname, 'Måne II')
  const p = petBuild(a)
  assert.equal(p.school, 'tracking')
  assert.equal(petReach(p), 6.8)
  assert.equal(patrolYield(p).amount, 1 + patrolYield({ ...p, school: undefined }).amount)
  assert.equal(wardTime(p), 30)
  assert.ok(saved.trainPet('a', 'warding'))
  assert.equal(wardTime(petBuild(saved.state.pets[0]!)), 21)
  assert.equal(petReach(petBuild(saved.state.pets[0]!)), 5)
  assert.ok(!saved.trainPet('a', '__proto__' as never))
  assert.ok(saved.trainPet('a', 'hunting'))
  assert.equal(huntBonus(petBuild(saved.state.pets[0]!)), 36)
  assert.deepEqual(
    [4, 6, 7, 9, 10].map((level) => trainingRank({ ...p, level })),
    [1, 1, 2, 2, 3],
  )
})
test('guard school intercepts at its trained interval even without an inherited guardian', () => {
  const sim = field(born('corbie', { school: 'warding', level: 7 }))
  const friend = sim.pet!
  assert.ok(friend.guard(sim['pack'], 1, 0, 1))
  assert.ok(!friend.guard(sim['pack'], 44.9, 1, 0))
  assert.ok(friend.guard(sim['pack'], 45, 1, 0))
})
