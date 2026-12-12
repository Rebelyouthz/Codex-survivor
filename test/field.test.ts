import { isResource } from '../src/field.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Progression } from '../src/progression.ts'
import * as game from '../src/session.ts'

test('each field deposit requires several strikes in reach, then pays once', () => {
  const field = new game.FieldWork(false)
  const stock = new Progression()
  const resources = new Set()
  for (const node of field.nodes) {
    assert.ok(isResource(node))
    resources.add(node.kind)
    assert.equal(field.work(node, { x: 100, y: 100 }, 1, stock), false)
    field.work(node, node, 0.12, stock)
    const start = stock.state.resources[node.kind]
    assert.equal(start, 0)
    for (let i = 0; i < 240; i++) field.work(node, node, 1 / 60, stock)
    assert.ok(stock.state.resources[node.kind] > 0)
    const end = stock.state.resources[node.kind]
    for (let i = 0; i < 120; i++) field.work(node, node, 1 / 60, stock)
    assert.equal(stock.state.resources[node.kind], end)
    if (resources.size === 5) break
  }
  assert.equal(resources.size, 5)
})
test('building requires being in camp at the site, enough time and the right materials', () => {
  const field = new game.FieldWork(false)
  const camp = new game.FieldWork(true)
  const stock = new Progression()
  const site = camp.nodes.find((n) => n.kind === 'hearth')!
  for (let i = 0; i < 150; i++) {
    field.work(site, site, 1 / 60, stock)
    camp.work(site, { x: 10, y: 10 }, 1 / 60, stock)
  }
  assert.equal(stock.state.buildings.hearth, 0)
  for (let i = 0; i < 160; i++) camp.work(site, site, 1 / 60, stock)
  assert.equal(stock.state.buildings.hearth, 1)
  assert.equal(camp.work(site, site, 1 / 60, stock), false)
})

test('a projectile can shake a harvestable tree without extracting material and ignores the cleared stump', () => {
  const field = new game.FieldWork(false)
  const tree = field.nodes[0]
  const camp = new Progression()
  assert.equal(field.contact(tree.x - 3, tree.y, tree.x - 2, tree.y), undefined)
  const contact = field.contact(tree.x - 1, tree.y, tree.x + 1, tree.y)
  assert.equal(contact?.node, tree)
  assert.ok(contact && contact.fraction > 0 && contact.fraction < 0.5)
  assert.equal(tree.progress, 0)
  for (let i = 0; i < 120; i++) field.work(tree, tree, 1 / 60, camp)
  assert.equal(field.contact(tree.x - 1, tree.y, tree.x + 1, tree.y), undefined)
})
