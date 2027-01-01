import { test } from 'node:test'
import assert from 'node:assert/strict'
import { LIMB } from '../src/demise.ts'
import { finishSeconds, sunDamage, sunDeath, SunFinishWindow, sunHealth, sunTarget } from '../src/sunCombat.ts'

test('Giza shot reactions keep the original contact even when the first death cut is the head', () => {
  for (const [weapon, element] of [['sun', 'fire'], ['prism', 'electric']] as const) {
    const plan = sunDeath(weapon, element, 0, 0, 0, false, 1, 2)
    assert.equal(plan.cuts[0]?.limb, LIMB.head)
    assert.deepEqual(sunTarget(weapon, 0), { zone: 'core', part: 'body' })
  }
  // Neither a shot nor the companion's pistol proxy inherits the last blade step.
  assert.equal(sunTarget('pistol', 3).zone, 'core')
  assert.deepEqual(sunTarget('katana', 1), { zone: 'arm', part: 'right' })
  assert.deepEqual(sunTarget('katana', 2), { zone: 'core', part: 'body' })
  assert.deepEqual(sunTarget('katana', 3), { zone: 'leg', part: 'legL' })
})

test('Giza opens one finish exactly at 5% and charges only the HP lost before and during execution', () => {
  const max = sunHealth.king
  const king = { hp: max * .06, max }
  const five = max / 20
  const toFive = king.hp - five
  assert.equal(sunDamage(king, max, true, true), undefined)
  assert.equal(sunDamage(king, toFive - .001, true)?.opensFinish, false)
  for (const [damage, expected] of [[toFive, five], [toFive + .001, five - .001], [max, 1]]) {
    const opening = sunDamage(king, damage, true)
    assert.ok(opening?.opensFinish)
    assert.ok(Math.abs(opening.hp - expected) < 1e-10)
    assert.equal(opening.trauma, (king.hp - opening.hp) / max)
    const protectedKing = { hp: opening.hp, max }
    assert.equal(sunDamage(protectedKing, max, true), undefined)
    const finish = sunDamage(protectedKing, 49, true, true)
    assert.deepEqual(finish, { hp: 0, opensFinish: false, trauma: opening.hp / max })
    assert.equal(sunDamage({ hp: finish.hp, max }, 49, true, true), undefined)
  }
  assert.deepEqual(sunDamage({ hp: 2, max: 68 }, 49, false), { hp: 0, opensFinish: false, trauma: 2 / 68 })
})

test('Giza ignores the held opening attack and requires a fresh choice after timeout', () => {
  for (const blade of [false, true]) {
    const window = new SunFinishWindow()
    assert.equal(window.tick(finishSeconds + 1, blade, !blade), undefined)
    assert.equal(window.left, finishSeconds)
    assert.equal(window.tick(finishSeconds, false, false), 'miss')
    assert.ok(window.retrying)
    window.press(blade ? 'KeyJ' : 'KeyK')
    assert.equal(window.tick(.5, blade, !blade), undefined)
    assert.equal(window.tick(.5, false, false), undefined)
    assert.equal(window.tick(.01, !blade, blade), blade ? 'shot' : 'blade')
    assert.equal(sunTarget(blade ? 'pistol' : 'katana', 1, true).zone, 'head')
  }
})
