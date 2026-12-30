import assert from 'node:assert/strict'
import test from 'node:test'
import { WEAPON_SPECS } from '../src/combat.ts'
import { schoolIds } from '../src/discipline.ts'
import { dies, enamels, weaponSeal } from '../src/weaponSeal.ts'

test('every real manual weapon has its own silhouette in silver and gold', () => {
  const weapons = Object.keys(WEAPON_SPECS).sort()
  assert.deepEqual([...schoolIds].sort(), weapons)
  assert.deepEqual(Object.keys(dies).sort(), weapons)
  assert.equal(new Set(schoolIds.map(id => dies[id][1])).size, weapons.length)
  const outlines = (svg: string) => svg.replace(/#[0-9a-f]{3,6}/gi, '')
  for (const id of schoolIds) {
    const [hue, body, cut, inlay, light, angle = -32] = dies[id]
    const silver = weaponSeal(id, false)
    const gold = weaponSeal(id, true)
    assert.notEqual(outlines(gold), outlines(silver), id + ' needs a distinct bezel, even without colour')
    for (const svg of [silver, gold]) {
      assert.ok(svg.includes('rotate(' + angle + ' 50 50)'), id)
      assert.ok(svg.includes('fill="#' + enamels[hue] + '"'), id)
      for (const path of [body, cut, inlay, light]) assert.ok(svg.includes('d="' + path + '"'), id)
    }
  }
})

test('inlining a wall of seals is scalable, decorative and self-contained', () => {
  for (const id of schoolIds) for (const gilded of [false, true]) {
    const svg = weaponSeal(id, gilded)
    const root = svg.match(/^<svg [^>]+>/)?.[0] ?? ''
    assert.match(root, /viewBox="0 0 100 100"/)
    assert.match(root, /aria-hidden="true"/)
    assert.match(root, /focusable="false"/)
    assert.doesNotMatch(root, /\s(width|height|xmlns)=/)
    assert.doesNotMatch(svg, /<(image|text|style|filter|use|script|animate|foreignObject)\b|\s(href|id)=|url\(|NaN|undefined|Infinity/i)
    assert.equal(weaponSeal(id, gilded), svg)
    assert.ok(svg.endsWith('</svg>'))
  }
})

// The Cabin also reads the raw contours. Its relief builder supports only
// these absolute commands, with a circular half-turn for each A.
test('the 3D rack can strike every contour, including the hollow bow and chakram', () => {
  const arity: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, Q: 4, A: 7, Z: 0 }
  for (const id of schoolIds) {
    const [, body, cut, inlay, light] = dies[id]
    for (const path of [body, cut, inlay, light]) {
      assert.match(path, /^M[MLQHVAZ0-9 .-]+Z$/, id)
      let x = 0, y = 0
      for (const command of path.match(/[A-Z][^A-Z]*/g)!) {
        const op = command[0]
        const args = (command.match(/-?\d*\.?\d+/g) ?? []).map(Number)
        assert.equal(args.length, arity[op], id + ' ' + command)
        if (op === 'Z') continue
        if (op === 'A') {
          const [rx, ry, tilt, , , endX, endY] = args
          assert.equal(rx, ry, id)
          assert.equal(tilt, 0, id)
          assert.equal(Math.hypot(endX - x, endY - y), 2 * rx, id)
        }
        if (op !== 'V') x = op === 'H' ? args[0] : args[args.length - 2]
        if (op !== 'H') y = args[args.length - 1]
        assert.ok(Math.hypot(x - 50, y - 50) <= 43, id + ' extends outside its bezel')
      }
    }
  }
})
