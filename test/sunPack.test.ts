import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SunPack, type GateTarget } from '../src/sunPack.ts'
import { PETS, PET_SPECIES, type PetSpecies } from '../src/pets.ts'
import { FEATS } from '../src/feats.ts'
const start = { x: 0, z: 0 }
const target = (role = 'cult', x = 0, z = -2, hp = 530): GateTarget => ({
  hp,
  max: hp,
  actor: { role, root: { position: { x, z } } },
})
function setup(species: PetSpecies, list = [target()]) {
  const hits: number[] = [],
    cues: string[] = [],
    elements: string[] = [],
    stops: number[] = [],
    signs: string[] = []
  let combined = 0
  const pack = new SunPack(
    { species, level: 12, grade: 2, traits: ['fierce', 'guardian'], charm: 'brass', school: 'hunting' },
    list,
    {
      hit(i, damage, element, angle) {
        assert.ok(Number.isFinite(angle) && damage > 0)
        hits.push(i)
        elements.push(element)
        list[i].hp = Math.max(0, list[i].hp - damage)
      },
      stop(i) {
        stops.push(i)
      },
      flash() {
        combined++
      },
      tell(cue) {
        cues.push(cue)
      },
      sign(id) {
        signs.push(id)
      },
    },
  )
  pack.enter(start)
  return { pack, hits, elements, cues, list, signs, stops, flashes: () => combined }
}
for (const species of PET_SPECIES) {
  test(species + ' follows Liv across the gate, then attacks with its own element', () => {
    const { pack, cues, elements, list } = setup(species, [])
    for (let i = 0; i < 150; i++) pack.step(1 / 60, { x: i / 30, z: 1 }, 0, false)
    assert.ok(pack.pet.x > 1)
    assert.equal(pack.charge, 0.35)
    assert.equal(pack.guard(), false)
    list.push(target())
    pack.enter(start)
    for (let i = 0; i < 150; i++) pack.step(1 / 60, start, Math.PI, false)
    assert.ok(cues.length > 0)
    assert.ok(elements.length > 0)
    assert.ok(elements.every((e) => e === PETS[species].element))
  })
  test(species + ' releases a single command on a fresh press and respects the keeper damage budget', () => {
    const { pack, cues, signs, list, stops } = setup(species, [target('king')])
    pack.charge = 1
    let dealt = 0
    // Isolate the call from independent attacks.
    pack.pet.step = () => {}
    for (let i = 0; i < FEATS[PETS[species].call].ticks + 20; i++) {
      const before = list[0].hp
      pack.step(1 / 60, start, Math.PI, true)
      dealt += before - list[0].hp
    }
    assert.ok(dealt > 0 && dealt <= 530 * 0.16 + 1e-8, String(dealt))
    assert.equal(stops.length, 0)
    assert.equal(signs[0], PETS[species].call)
    assert.equal(pack.call.id, '')
    pack.charge = 1
    pack.step(1 / 60, start, 0, true)
    assert.equal(pack.charge, 1)
    assert.equal(cues.filter((c) => c === 'call').length, 1)
  })
}
test('Sparkwing can chain across exactly three living targets and never back to the first', () => {
  const { pack, hits, flashes } = setup('sparkwing', [
    target(),
    target('cult', 1),
    target('cult', 2),
    target('cult', 3),
  ])
  pack.step(1 / 60, start, 0, false)
  pack.arc(0, -2, 20, 3)
  assert.deepEqual(hits, [0, 1, 2])
  assert.equal(flashes(), 3)
})
test('resting in the shaft cannot farm cooldowns or take an attack to a different room', () => {
  const { pack, list } = setup('grim')
  pack.step(1 / 60, start, 0, false)
  assert.ok(pack.guard())
  pack.kill()
  const charge = pack.charge
  list.length = 0
  pack.enter(start)
  for (let i = 0; i < 3600; i++) pack.step(1 / 60, start, 0, true)
  assert.equal(pack.charge, charge)
  list.push(target())
  pack.enter(start)
  pack.step(1 / 60, start, 0, false)
  assert.ok(!pack.guard())
  pack.enter(start, true)
  assert.equal(pack.charge, 0.35)
  pack.step(1 / 60, start, 0, false)
  assert.ok(pack.guard())
})
test('fixed steps, including a one-frame tap on a 120 Hz screen, work at the same pace', () => {
  for (const fps of [30, 60, 90, 120]) {
    const { pack, stops } = setup('grim')
    pack.charge = 1
    for (let i = 0; i < fps; i++) pack.step(1 / fps, start, 0, i === 0)
    assert.equal(pack.call.t, 60)
    assert.deepEqual(stops, [0])
  }
})
