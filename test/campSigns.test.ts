import test from 'node:test'
import assert from 'node:assert/strict'
import * as THREE from 'three'
import { campSigns, lens, parcel } from '../src/campSigns.ts'
import { Progression, type RunSummary } from '../src/progression.ts'
import { caravanParts } from '../src/workshop.ts'
import { World } from '../src/world.ts'

const buildings = { home: 4, hearth: 3, shop: 3, stash: 3, questboard: 3, observatory: 4 }
const run: RunSummary = { time: 23, kills: 0, score: 0, depth: 1, level: 1, mode: 'map1' }

test('a queued order and a parcel can coexist and a defeat only brings the caravan', () => {
  const g = new Progression({ buildings, coins: 120 })
  const [a, b] = caravanParts
  assert.ok(g.reservePart(a))
  assert.equal(campSigns(g).shop, parcel.ordered)
  assert.ok(g.finishRun({ outcome: 'death', xp: 0, run, id: 'arrival' }))
  assert.equal(campSigns(g).questboard, 0)
  assert.equal(campSigns(g).shop, parcel.ready)
  assert.ok(g.reservePart(b))
  const next = new Progression(g.state)
  assert.equal(campSigns(next).shop, parcel.ready | parcel.ordered)
  assert.ok(next.orderStock(a))
  assert.equal(campSigns(next).shop, parcel.ordered)
  assert.ok(next.finishRun({ outcome: 'victory', xp: 0, run, id: 'return' }))
  assert.equal(campSigns(next).questboard, 1)
  assert.equal(campSigns(next).shop, parcel.ready)
})

test('old campaign progress and changes to locks, provisions and etchings have no extra saved state', () => {
  const g = new Progression({ buildings, unlockedStage: 4, resources: { wood: 24, scrap: 25, essence: 6 } })
  assert.equal(campSigns(g).questboard, 7)
  assert.ok(g.pack('broth'))
  assert.ok(g.pack('signs'))
  const saved = structuredClone(g.state)
  saved.resources.wood -= 10
  assert.equal(campSigns(new Progression(saved)).hearth, 1)
  saved.resources.wood += 10
  assert.equal(campSigns(new Progression(saved)).hearth, 9)
  saved.vault = [{ id: 'rift', rarity: 'Rare', level: 3, mod: 'prime' }]
  assert.equal(campSigns(new Progression(saved)).observatory, lens.prime | lens.second | lens.third)
  saved.vault[0].mod = 'mend'
  saved.completedRuns.push('giza-seal-2')
  saved.records.map4.time = 260
  for (let i = 0; i < 5; i++) {
    saved.inventory.items.push({
      id: 'gear-' + i,
      kind: 'katana',
      rarity: 'Common',
      level: 1,
      tier: 1,
      mods: {},
      protected: true,
    })
  }
  const loaded = new Progression(saved)
  const original = JSON.stringify(loaded.state)
  const signs = campSigns(loaded)
  assert.equal(signs.observatory, lens.mend | lens.second | lens.third)
  assert.equal(signs.stash, 7)
  assert.equal(signs.questboard, 31)
  assert.equal(JSON.stringify(loaded.state), original)
})

test('all display combinations reuse the same meshes, lights and buffers after construction', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  try {
    world.setBiome('hideout', 17)
    world.setBuildings({})
    world.setBuildings(buildings, false, {}, { shop: 3 })
    world.update(0.1)
    assert.ok(scene.getObjectByName('shop')!.children.every((n) => !n.userData.sign || !n.visible))
    world.setBuildings(buildings)
    world.update(8)
    for (const [site, limit] of Object.entries({ hearth: 63, stash: 63, shop: 3, questboard: 31, observatory: 15 })) {
      const group = scene.getObjectByName(site)!
      const nodes = group.children.slice()
      const meshes = nodes.filter(
        (o): o is THREE.Mesh => o instanceof THREE.Mesh && !!o.geometry.index && !o.userData.live,
      )
      const buffers = meshes.map((o) => o.geometry.index)
      assert.ok(meshes.length, site)
      const baseline = meshes.map((o) => o.geometry.drawRange.count)
      const masks = Array.from({ length: limit + 1 }, (_, i) => limit - i)
      if (site === 'stash') masks.unshift(64, 128, 256, 512, 1024, 2048, 8 | 16 | 32 | 64 | 1024 | 2048)
      for (const bits of masks) {
        world.setBuildings(buildings, false, {}, { [site]: bits })
        assert.ok(group === scene.getObjectByName(site))
        assert.ok(group.children.every((o, i) => o === nodes[i]))
        let extra = 0
        for (const [i, mesh] of meshes.entries()) {
          const g = mesh.geometry
          assert.ok(g.index === buffers[i])
          const count = g.drawRange.count
          assert.ok(Number.isFinite(count) && count >= baseline[i] && count <= g.attributes.position.count)
          assert.equal(count % 3, 0)
          extra += count - baseline[i]
          for (let j = baseline[i]; j < count; j++) assert.ok(g.index!.array[j] < g.attributes.position.count)
        }
        assert.equal(extra > 0, bits > 0, site)
      }
    }
  } finally {
    world.dispose()
  }
})

test('a return reuses settled houses only, frees GPU allocations and applies the new profile first', () => {
  const scene = new THREE.Scene()
  const world = new World(scene)
  const sites = { shop: 3, forge: 4, stash: 3, home: 3 }
  try {
    world.setBiome('hideout', 11)
    world.setBuildings(sites, false, { forge: { rank: 1, mode: 'steady' } }, { shop: 1 })
    const shop = scene.getObjectByName('shop')!
    const forge = scene.getObjectByName('forge')!
    const geometry = (shop.children.find((o) => o instanceof THREE.Mesh && o.geometry.index) as THREE.Mesh).geometry
    let released = 0
    geometry.addEventListener('dispose', () => released++)
    world.setBuildings({ ...sites, home: 4 }, false, { forge: { rank: 1, mode: 'steady' } }, { shop: 1 })
    const partial = scene.getObjectByName('home')!
    assert.ok(world.building)
    world.setBiome('salisbury', 47)
    assert.equal(released, 1)
    assert.equal(scene.getObjectByName('shop'), undefined)
    world.setBiome('desert', 6)
    world.setBiome('hideout', 11)
    assert.equal(scene.getObjectByName('shop'), undefined)
    world.setBuildings({ ...sites, stash: 0, home: 4 }, false, { forge: { rank: 2, mode: 'steady' } }, { shop: 2 })
    assert.ok(scene.getObjectByName('shop') === shop)
    assert.equal(shop.userData.signs, 2)
    assert.ok(scene.getObjectByName('forge') !== forge)
    assert.ok(scene.getObjectByName('home') !== partial)
    assert.equal(scene.getObjectByName('stash'), undefined)
    assert.ok(!world.building)
    world.setBiome('salisbury', 50)
    assert.equal(released, 2)
    world.setBiome('hideout', 11)
    world.setBuildings({})
    assert.equal(scene.getObjectByName('shop'), undefined)
    assert.equal(world['storedHouses'].size, 0)
  } finally {
    world.dispose()
  }
})

test('repair tags follow the exact missing kinds on each stand through partial repairs and reload', () => {
  const g = new Progression({
    buildings: { ...buildings, forge: 4 },
    inventory: {
      items: [
        { id: 'a', kind: 'armor' },
        { id: 'b', kind: 'boots' },
        { id: 'c', kind: 'armor' },
        { id: 'd', kind: 'mantle' },
      ],
      equipped: { armor: 'a', boots: 'b' },
    },
  })
  assert.ok(g.updateStand(1, 'save'))
  assert.ok(g.unequipBody('b'))
  assert.ok(g.updateStand(3, 'save'))
  assert.equal(campSigns(g).stash, 8 | 32)
  assert.ok(g.unequipBody('a'))
  assert.ok(g.salvageItem('a'))
  assert.equal(campSigns(g).stash, 8 | 32 | 512 | 2048)
  assert.ok(g.salvageItem('b'))
  const saved = new Progression(g.state)
  assert.equal(campSigns(saved).stash, 8 | 32 | 64 | 2048)
  assert.ok(saved.repairStand(1, 'a', 'c'))
  assert.equal(campSigns(saved).stash, 8 | 32 | 64 | 2048)
  assert.ok(saved.repairStand(3, 'a', 'c'))
  assert.equal(campSigns(saved).stash, 8 | 32 | 64)
  assert.ok(saved.updateStand(1, 'clear'))
  assert.equal(campSigns(saved).stash, 32)
})
