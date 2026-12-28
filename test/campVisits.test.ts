import { test } from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { CombatSim } from '../src/combat.ts'
import { FieldWork } from '../src/field.ts'
import { FieldView } from '../src/fieldView.ts'
import { Progression } from '../src/progression.ts'
import { TRADE_POST, keepOut } from '../src/campLayout.ts'
import { ELIAS_FIRE, INEZ_STALL, SERA_DESK, SERA_FIRE, conversationSpot } from '../src/campPeople.ts'
import { eliasObjective, SurveyBook } from '../src/expeditionMap.ts'

function visit() {
  const sim = new CombatSim({ perimeter: true, expedition: true })
  const field = new FieldWork(true)
  const book = new SurveyBook()
  const stock = new Progression({
    buildings: { hearth: 3, shop: 3, forge: 4 },
    workshop: { parts: 10, sorties: 12 },
  })
  const read = (p = stock) => book.read(sim, field, p, undefined, eliasObjective(p, sim))
  const pin = (spot: { x: number; y: number }) => read().pins.find(a => a.anchor === spot)!
  return { sim, field, book, stock, read, pin }
}

test('directory and map visits move with residents, then return to the original building', () => {
  const { book, read, pin, field } = visit()
  assert.ok(!read().pins.some(a => /Inez|Elias|Study/.test(a.label)))
  const forge = field.nodes.find(n => n.kind === 'forge')!
  assert.equal(book.follow(pin(forge)), false)
  book.followResident(pin(TRADE_POST))
  assert.equal(read().pin?.label, 'Wanderer · West trail')
  const built = new Progression({ buildings: { home: 4, shop: 3 }, memories: ['trader'] })
  assert.equal(read(built).pin?.anchor, INEZ_STALL)
  assert.equal(book.focus?.label, 'Inez · Trading Post')
  assert.ok(book.endVisit())
  assert.equal(read().pin?.anchor, forge)
  assert.ok(book.follow(pin(SERA_FIRE)))
  assert.equal(read(built).pin?.anchor, SERA_DESK)
  assert.equal(book.focus?.label, 'Sera · Study')
  assert.ok(book.follow(read(built).pin!))
  assert.ok(!book.endVisit())
  assert.equal(read(built).pin?.anchor, forge)
  assert.equal(book.follow(read(built).pin!), false)
  assert.equal(book.tracking, false)
  assert.equal(read(built).pin, undefined)
})

test('a chain of visits resumes the same recipe ingredient unless that deposit has run out', () => {
  const { book, sim, stock, read, field, pin } = visit()
  book.track('pistol')
  const first = read().recipe!.node!
  const other = field.nodes.find(a => a.kind === first.kind && a !== first)!
  book.followResident(pin(SERA_FIRE))
  Object.assign(sim.player, { x: other.x, y: other.y })
  assert.equal(read().pin?.anchor, SERA_FIRE)
  stock.remember('elias-free')
  assert.ok(book.follow(pin(ELIAS_FIRE)))
  assert.equal(read().pin?.type, 'rescue')
  stock.remember('elias-home')
  assert.equal(read().pin?.type, 'resident')
  assert.ok(book.visiting)
  assert.ok(book.endVisit())
  assert.equal(read().pin?.anchor, first)
  book.followResident(pin(SERA_FIRE))
  first.cooldown = Infinity
  assert.equal(book.follow(read().pin!), true)
  assert.equal(book.visiting, false)
  assert.equal(book.recipe, 'pistol')
  assert.equal(read().pin?.anchor, other)
  book.followResident(pin(SERA_FIRE))
  assert.ok(book.follow(pin(TRADE_POST)))
  assert.equal(book.recipe, 'pistol')
  assert.equal(read().pin?.anchor, TRADE_POST)
  assert.ok(book.follow(read().pin!))
  assert.equal(read().pin?.anchor, other)
  const door = field.nodes.find(a => a.kind === 'forge')!
  assert.equal(book.follow(pin(door)), false)
  assert.equal(book.recipe, undefined)
  assert.equal(read().pin?.anchor, door)
  book.clear()
  assert.ok(!book.tracking)
})

test('an expedition rescue remains a normal map waypoint, independent of camp visits', () => {
  const { book, stock } = visit()
  const sim = new CombatSim({ route: true, stage: 2, expedition: true })
  const field = new FieldWork(false, 1)
  const pod = { x: 7, y: 3 }
  const read = () => book.read(sim, field, stock, undefined, eliasObjective(stock, sim, pod))
  const rescue = read().pins.find(a => a.anchor === pod)!
  book.track('pistol')
  assert.equal(book.follow(rescue), false)
  assert.ok(!book.visiting)
  assert.equal(book.recipe, undefined)
  assert.equal(read().pin?.anchor, pod)
  assert.equal(book.follow(rescue), false)
  assert.ok(!book.tracking)
})

test('a lone visit ends on dismissal or departure and never carries an old contact to an expedition', () => {
  const { book, stock, pin, read } = visit()
  book.followResident(pin(SERA_FIRE))
  assert.equal(read().pin?.anchor, SERA_FIRE)
  assert.ok(book.tracking && book.endVisit())
  assert.ok(!book.tracking)
  book.followResident(pin(SERA_FIRE))
  book.read(new CombatSim({ route: true }), new FieldWork(false), stock)
  assert.ok(!book.tracking)
  assert.equal(read().pin, undefined)
})

test('the active white ring follows the hand action at all four overlaps, without duplicating markers', () => {
  Object.assign(globalThis, {
    addEventListener() {},
    document: { createElement: () => ({ style: {}, classList: { toggle() {} } }) },
  })
  const layer = { clientWidth: 393, clientHeight: 852, replaceChildren() {}, append() {} }
  const view = new FieldView(new T.Scene(), layer as unknown as HTMLElement)
  const camera = new T.OrthographicCamera(-11, 11, 11, -11, 0.1, 80)
  camera.position.set(0, 30, 0)
  camera.lookAt(0, 0, 0)
  camera.updateMatrixWorld()
  const field = new FieldWork(true)
  view.bind(field)
  const seen = { left: -11, right: 11, near: -11, far: 11 }
  const rings = view['rings'], color = new T.Color(), matrix = new T.Matrix4()
  function whiteRings() {
    const result = []
    for (let i = 0; i < rings.count; i++) {
      rings.getColorAt(i, color)
      if (color.getHex() === 0xffffff) result.push(i)
    }
    return result
  }
  for (const [spot, x, y, site] of [
    [SERA_FIRE, -1.55, 0.89, 'hearth'], [ELIAS_FIRE, 1.55, 0.89, 'hearth'],
    [INEZ_STALL, -4.8, 0.01, 'shop'], [SERA_DESK, 3.75, -5.7, 'stash'],
  ] as const) {
    const stock = new Progression({
      buildings: { hearth: 3, home: spot === SERA_FIRE ? 0 : 4, stash: 3, shop: 3, forge: 4 },
      memories: ['trader', 'elias-free'],
    })
    const p = { x, y }
    keepOut(p, k => stock.state.buildings[k])
    assert.equal(conversationSpot(p, stock.state), spot)
    const door = field.nearest(p)!
    assert.equal(door.kind, site)
    view.render(p, camera, 0, stock, undefined, undefined, seen)
    const count = rings.count
    assert.deepEqual(whiteRings(), [])
    assert.equal(conversationSpot(door, stock.state), undefined)
    view.render(door, camera, 0, stock, door, undefined, seen)
    assert.equal(rings.count, count)
    const white = whiteRings()
    assert.equal(white.length, 1)
    rings.getMatrixAt(white[0], matrix)
    assert.ok(Math.hypot(matrix.elements[12] - door.x, matrix.elements[14] - door.y) < 1e-5)
  }
})
