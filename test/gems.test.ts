import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { SunRack } from '../src/sunCombat.ts'
import { gemGrade, gemKind, gemId, validGem, fittedGems } from '../src/paths.ts'
function forge(station = 3) {
  return new Progression({
    buildings: { forge: 9 },
    paths: { archive: 3, station, fragments: 15, stones: Array(49).fill(3) },
    inventory: {
      items: [
        { id: 'p', kind: 'pistol' },
        { id: 'k', kind: 'katana' },
        { id: 'q', kind: 'shotgun' },
      ],
      equipped: { ranged: 'p', melee: 'k' },
    },
  })
}
test('legacy IDs and seven stone families round trip and promote without crossing families', () => {
  for (let i = 0; i < 49; i++) {
    const game = forge()
    assert.ok(validGem(i))
    assert.equal(gemId(gemKind(i), gemGrade(i)), i)
    if (i < 21) assert.equal(gemKind(i), i % 3)
    const can = gemGrade(i) < 6
    assert.equal(game.cutStone(i), can)
    if (can) assert.equal(game.state.paths.stones[gemId(gemKind(i), gemGrade(i) + 1)], 4)
  }
  assert.ok(!validGem(49))
})
test('second socket needs the station, fits only three unique families and swaps atomically across saves', () => {
  const early = forge(2)
  assert.ok(early.fitStone('p'))
  assert.ok(!early.fitStone('p', undefined, 'second'))
  const game = forge()
  assert.ok(!game.fitStone('p', undefined, 'second'))
  assert.ok(game.fitStone('p'))
  assert.ok(game.fitStone('p', undefined, 'second'))
  assert.equal(game.state.paths.fragments, 6)
  assert.ok(game.fitStone('p', 0))
  assert.ok(!game.fitStone('p', 3, 'second'))
  assert.ok(game.fitStone('p', 21, 'second'))
  assert.ok(game.fitStone('k'))
  assert.ok(!game.fitStone('k', 42))
  assert.ok(game.fitStone('k', 28))
  assert.ok(game.fitStone('q'))
  assert.ok(!game.fitStone('q', 2))
  assert.ok(game.fitStone('p', 22, 'second'))
  const saved = new Progression(game.state)
  assert.deepEqual(saved.state.inventory.items.flatMap(fittedGems), [0, 22, 28])
  assert.equal(saved.state.paths.stones[21], 3)
  assert.equal(heroKit(saved).stones.pistol?.[3], 4.4)
  assert.equal(heroKit(saved).stones.katana?.[4], 6)
  assert.ok(saved.fitStone('p', undefined, 'second'))
  assert.equal(saved.state.paths.stones[22], 3)
  assert.ok(saved.fitStone('q', 42))
  assert.equal(heroKit(saved).stones.shotgun, undefined)
})
test('opening rounds of the mounted firearm get sunstone in the pyramid, never the reserve', () => {
  const rack = new SunRack({
    starter: 'pistol',
    skills: ['harness'],
    reserveWeapon: 'smg',
    stones: { pistol: { 0: 3 } },
  })
  for (let i = 0; i < rack.active.max; i++)
    assert.equal(rack.fire()?.right, i < Math.ceil(rack.active.max / 3) ? 1.03 : 1)
  rack.step(0.01)
  assert.equal(rack.active.gun, 'smg')
  assert.equal(rack.fire()?.right, 1)
})
