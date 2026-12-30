import test from 'node:test'
import assert from 'node:assert/strict'
import { rangeChoices, measurePart } from '../src/partTrial.ts'
import { Progression, type Item } from '../src/progression.ts'
import { fan, type Die } from '../src/choke.ts'

type Choice = ReturnType<typeof rangeChoices>[number]
function run(c: Choice, tuned: boolean, dry = true) {
  const gen = measurePart(c, tuned, dry, 871)
  for (;;) {
    const sample = gen.next()
    if (sample.done) return sample.value
  }
}
function stock(dies = 4) {
  return new Progression({ paths: { dies } }).state
}

test('the range follows trail unlocks and a dry trial never consumes an owned item or switches a fitted pattern', () => {
  assert.equal(rangeChoices(stock(2)).length, 0)
  assert.deepEqual(
    rangeChoices(stock(3)).map((c) => c.slot),
    ['barrel'],
  )
  const g = new Progression({
    paths: { dies: 4 },
    inventory: {
      equipped: { ranged: 'gun' },
      items: [
        { id: 'gun', kind: 'pistol', mods: { magazine: 'm', barrel: 'b' }, patterns: { barrel: true } },
        { id: 'm', kind: 'magazine' },
        { id: 'b', kind: 'barrel' },
      ],
    },
  })
  const before = JSON.stringify(g.state)
  const choices = rangeChoices(g.state).filter((c) => c.item.id === 'gun')
  assert.equal(choices.length, 2)
  const [plain, tuned] = [run(choices[1], false), run(choices[1], true)]
  assert.ok(plain.damage[1] > 0 && tuned.damage[1] > 0)
  assert.equal(plain.capacity, 18)
  assert.equal(tuned.capacity, 16)
  assert.equal(JSON.stringify(g.state), before)
})

test('one additional body at 55 percent with unchanged aim and actual firing interval', () => {
  const choice = rangeChoices(stock())[0]
  const plain = run(choice, false, false),
    tuned = run(choice, true, false)
  assert.equal(plain.damage[0], tuned.damage[0])
  assert.equal(plain.damage[1], 0)
  assert.ok(Math.abs(tuned.damage[1] / tuned.damage[0] - 0.55) < 1e-8)
  assert.equal(tuned.damage[2], 0)
  assert.deepEqual(
    tuned.volleys.map((v) => v.tick),
    // Rail Exit has a −8% rate, i.e. 12 / .92 ticks per recovery.
    // Carry the 13.04 tick fraction instead of losing nearly a tick each time.
    [0, 1, 2].map(n => 1 + Math.ceil(12 * n / .92)),
  )
  assert.deepEqual(
    plain.volleys.map((v) => v.tick),
    [1, 13, 25],
  )
  assert.deepEqual(
    tuned.volleys.map((v) => v.angles),
    plain.volleys.map((v) => v.angles),
  )
  assert.equal(tuned.volleys[2].ammo, 9)
  assert.equal(Math.round(tuned.recoilMs), 262)
})

test('Index Feed uses the first two dry shots only, on every supported weapon and all three shotgun dies', () => {
  for (const kind of ['smg', 'frost', 'pistol', 'shotgun', 'machinegun'] as const) {
    const cuts: (Die | undefined)[] = kind === 'shotgun' ? ['echo', 'needle', 'crown'] : [undefined]
    for (const choke of cuts) {
      const choice = rangeChoices(stock())[1]
      const item: Item = { ...choice.item, kind, choke }
      const c = { ...choice, item, items: [item, choice.items[1]] }
      const plain = run(c, false),
        tuned = run(c, true),
        loaded = run(c, true, false)
      assert.equal(tuned.capacity, plain.capacity - Math.round(plain.capacity * 0.1))
      assert.equal(tuned.capacity - tuned.volleys[2].ammo, 3)
      assert.equal(tuned.volleys.length, 3)
      for (let i = 0; i < 3; i++) {
        const sorted = (v: typeof plain) => [...v.volleys[i].angles].sort((a, b) => a - b)
        const angles = sorted(plain)
        if (choke) assert.equal(angles.length, fan(7, choke).count)
        assert.deepEqual(sorted(loaded), angles)
        const next = sorted(tuned)
        assert.equal(next.length, angles.length)
        angles.forEach((angle, j) =>
          assert.ok(Math.abs(angle * (i < 2 ? 0.65 : 1) - next[j]) < 1e-8, kind + ' volley ' + i),
        )
      }
    }
  }
})
