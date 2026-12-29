import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { CombatSim, type Enemy } from '../src/combat.ts'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { Mesh } from 'three'
import { FliesView } from '../src/fliesView.ts'
import { SpoilsView, gildedScarab } from '../src/spoilsView.ts'
import { Omens } from '../src/omens.ts'
import { BUGS, FLIGHT, SLIME, type Bug } from '../src/flies.ts'

const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
/** An open field with Liv in the middle, no other foes and no sweep of its own. */
function field(seed = 5, stage = 1) {
  const sim = new CombatSim({ seed, stage, route: true, profileLevel: 5 } as ConstructorParameters<typeof CombatSim>[0])
  quiet(sim)
  return sim
}
function quiet(sim: CombatSim) {
  sim['spawnTimer'] = sim['nextBeast'] = sim['nextChampion'] = 1e9
  sim['nextScarab'] = 1e9
  sim.flies['next'] = 1e9
  for (const foe of [...sim['activeEnemies']]) if (!foe.bug) sim['releaseEnemy'](foe)
}
const bugs = (sim: CombatSim, kind?: Bug) => sim.enemies.filter((e) => e.active && e.bug && (!kind || e.bug === kind))
function run(sim: CombatSim, seconds: number, each?: () => void) {
  for (let i = 0; i < seconds * 60; i++) {
    quiet(sim)
    sim.xp = 0
    sim.step(still)
    each?.()
  }
}
function spitter(sim: CombatSim, x = 5, y = 0): Enemy {
  const foe = sim['hatch']('spitter', sim.player.x + x, sim.player.y + y)!
  sim.flies['enter'](foe, FLIGHT.hover, Math.PI)
  sim.flies.spitters++
  return foe
}

test('every formation is shown before it is flown, crosses the field and leaves it again', () => {
  for (const shape of [0, 1, 2]) {
    const sim = field(9 + shape)
    sim.flies.gather(sim['hive'], shape)
    assert.ok(sim.flies.lanes.length >= 1)
    for (const lane of sim.flies.lanes) assert.ok(lane.left >= 1.3, 'time to leave the road')
    assert.equal(bugs(sim).length, 0, 'nobody flies while the road is shown')
    let most = 0,
      near = 99
    run(sim, 16, () => {
      sim.player.health = sim.player.maxHealth
      sim.player.invulnerable = 1
      most = Math.max(most, bugs(sim, 'gorefly').length)
      for (const foe of bugs(sim, 'gorefly'))
        near = Math.min(near, Math.hypot(foe.x - sim.player.x, foe.y - sim.player.y))
    })
    assert.ok(most >= 7 && most <= 30, 'a swarm, not a wall: ' + most)
    assert.ok(near < 2.4, 'they come past her: ' + near)
    assert.equal(bugs(sim, 'gorefly').length, 0, 'and they are gone')
    assert.equal(sim.flies.flying, 0)
  }
})

test('the wall always has a hole that a dash can reach', () => {
  for (let seed = 1; seed < 30; seed++) {
    const sim = field(seed)
    sim.flies.gather(sim['hive'], 1)
    const [a, b] = sim.flies.lanes as [(typeof sim.flies.lanes)[0], (typeof sim.flies.lanes)[0]]
    const side = (lane: typeof a) => -(lane.x - sim.player.x) * lane.dy + (lane.y - sim.player.y) * lane.dx
    const [low, high] = side(a) < side(b) ? [a, b] : [b, a]
    const from = side(low) + low.width,
      to = side(high) - high.width
    assert.ok(to - from > 2.1, 'wide enough: ' + (to - from))
    assert.ok(Math.min(Math.abs(from), Math.abs(to)) < 3.4, 'close enough')
    assert.ok(from > 0.9 || to < -0.9, 'but never where she already stands')
  }
})

test('a bite hurts once a pass, and a parry kills the biter', () => {
  const sim = field()
  const foe = sim['hatch']('gorefly', sim.player.x + 2, sim.player.y)!
  sim.flies['enter'](foe, FLIGHT.pass, Math.PI)
  sim.flies.flying = 1
  const before = sim.player.health
  let bites = 0
  run(sim, 0.7, () => (bites += sim.events.filter((e) => e.type === 'hurt').length))
  assert.equal(bites, 1)
  assert.ok(sim.player.health < before && before - sim.player.health < 12)

  const other = field()
  const biter = other['hatch']('gorefly', other.player.x + 0.95, other.player.y)!
  other.flies['enter'](biter, FLIGHT.pass, Math.PI)
  Object.assign(other, { skills: [...other['skills'], 'block'] })
  let parried = 0
  for (let i = 0; i < 30; i++) {
    quiet(other)
    other.step({ ...still, block: i > 0 })
    parried += other.events.filter((e) => e.type === 'parry').length
  }
  assert.equal(parried, 1)
  assert.equal(biter.active, false)
  assert.equal(other.player.health, other.player.maxHealth)
})

test('the spitter shows its shot, and standing in the slime slows her down', () => {
  const sim = field()
  const foe = spitter(sim)
  let told = 0,
    landed = -1,
    left = -1
  run(sim, 6, () => {
    sim.player.health = sim.player.maxHealth
    if (foe.telegraph > 0 && !told) told = sim.tick
    for (const e of sim.events) {
      if (e.source === 'spit' && left < 0) left = sim.tick
      if (e.source === 'splat' && landed < 0) landed = sim.tick
    }
  })
  assert.ok(told && left - told >= 44, 'it winds up for three quarters of a second')
  assert.ok(Math.abs(landed - left - SLIME.flight * 60) <= 2, 'then the lump is in the air')
  assert.ok(sim.flies.slow < 1, 'she stands in it')
  run(sim, SLIME.life + 4, () => {
    if (foe.active) sim['releaseEnemy'](foe)
  })
  assert.equal(sim.flies.slow, 1)
  assert.equal(sim.flies.puddles.filter((p) => p.active).length, 0)
})

test('a spitter that has lost half of itself falls, gets up and bites', () => {
  const sim = field()
  const foe = spitter(sim, 4)
  sim['hit'](foe, foe.maxHealth * 0.5, 'pistol', 'physical', 1, 0, 'core', 'pistol')
  assert.equal(sim.flies.state[foe.id], FLIGHT.fall)
  const states = new Set<number>()
  let bitten = false
  run(sim, 9, () => {
    states.add(sim.flies.state[foe.id]!)
    bitten ||= sim.events.some((e) => e.type === 'hurt')
    sim.player.health = sim.player.maxHealth
  })
  for (const s of [FLIGHT.flail, FLIGHT.walk, FLIGHT.bite, FLIGHT.lunge]) assert.ok(states.has(s), 'state ' + s)
  assert.equal(foe.z, 0)
  assert.ok(bitten)
})

test('a sweep that is killed to the last fly pays, and one that gets away does not', () => {
  const sim = field()
  sim.flies.gather(sim['hive'], 0)
  let broken = 0
  run(sim, 4, () => {
    sim.player.invulnerable = 1
    for (const foe of bugs(sim)) {
      sim['kill'](foe, 'pistol', 'physical', 1, 0, 'core')
      broken += sim.events.filter((e) => e.source === 'broken').length
    }
  })
  assert.equal(broken, 1)
  assert.ok(sim.pickups.some((p) => p.active && p.kind === 'health'))
  assert.equal(sim.fallenTo, '')
})

test('a slot that held a fly holds nothing of it for the next foe', () => {
  const sim = field()
  const foe = sim['hatch']('spitter', 5, 5)!
  const { id } = foe
  sim['releaseEnemy'](foe)
  assert.ok(sim['spawnEnemy']('wing', 6))
  const next = sim.enemies[id]!
  assert.ok(next.active)
  assert.equal(next.bug, undefined)
  assert.notEqual(next.radius, BUGS.spitter.radius)
})

test('the flies draw no chance from the fight, and the same seed flies the same way', () => {
  const path = () => {
    const sim = field(77, 3)
    sim.flies.gather(sim['hive'])
    const seen: number[] = []
    run(sim, 8, () => {
      sim.player.health = sim.player.maxHealth
      for (const foe of bugs(sim)) seen.push(Math.round(foe.x * 1e4), Math.round(foe.y * 1e4))
    })
    return seen
  }
  const a = path()
  assert.ok(a.length > 500)
  assert.deepEqual(a, path())
})

test('two textured swarms retain pinned seams, detachable membranes and the scarab shares the wing texture', async t => {
  const globals = globalThis as Record<string, unknown>
  for (const [k,v] of Object.entries({ self: globalThis, createImageBitmap: async () => ({}) })) {
    if (k in globals) continue
    globals[k] = v
    t.after(() => { delete globals[k] })
  }
  const parse = async (name: string) => {
    const data = readFileSync(new URL('../public/media/'+name+'.glb', import.meta.url))
    assert.ok(data.byteLength < 600_000)
    return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(new Uint8Array(data).buffer,'')
  }
  const flies = new FliesView(), loot = new SpoilsView()
  t.after(() => { flies.dispose(); loot.dispose() })
  const {scene} = await parse('flies')
  for (const id of ['gorefly','spitter'] as const) {
    const shell = scene.getObjectByName(id) as Mesh
    assert.ok(shell.userData.meshyTask)
    assert.equal(shell.userData.hinges.length,17)
    const {index,attributes} = shell.geometry
    assert.ok(index && index.count / 3 <= (id === 'gorefly' ? 3000 : 4500))
    const {position, _piece: pieces, uv} = attributes
    assert.equal(uv.count,position.count)
    const owners = new Map<string, [number,number]>()
    const found = new Set<number>()
    for (let i=0; i<index.count; i++) {
      const v: number = index.getX(i)
      const part: number = pieces.getX(v), flex: number = pieces.getY(v)
      assert.equal(part,pieces.getX(index.getX(i - i%3)), 'one owner per triangle')
      const at = [position.getX(v),position.getY(v),position.getZ(v)].join()
      const other = owners.get(at)
      if (other && part !== other[0]) assert.equal(flex+other[1],0,'no gap between adjacent parts')
      owners.set(at,[part,flex])
      found.add(part)
    }
    assert.deepEqual([...found].sort((a,b)=>a-b), [0,1,2,3,4,5,6,7,8,15,16])
    flies['bodies'][id].dress(shell as Parameters<typeof flies['bodies'][typeof id]['dress']>[0])
  }
  flies['ready'] = true
  const sim = field()
  const foe = sim['hatch']('gorefly', 2, 1)!
  for (const side of [-1,0,1]) {
    sim.flies.lostWing[foe.id] = side
    flies.begin(.016)
    flies.live(foe,sim,.016,true)
    flies.finish(.016,sim)
    const mesh = flies['bodies'].gorefly.mesh
    assert.equal(mesh.geometry.instanceCount,1)
    assert.equal(mesh.geometry.getAttribute('iLook').getW(0), side > 0 ? 2 : side < 0 ? 1 : 3)
  }
  const membrane = flies.membrane!
  assert.ok(membrane.wing.index!.count > 90)
  assert.equal(membrane.map,flies['bodies'].spitter.mesh.material.map)
  loot.mountWings(membrane)
  const model = await parse('wild-scarab')
  const body = loot['body'] = gildedScarab(model.scene)
  loot.root.add(body)
  assert.ok(body.material.map && body.geometry.getAttribute('uv'))
  assert.equal(body.geometry.index!.count,14_442)
  loot.begin(67)
  loot.scarab(foe,67)
  loot.finish()
  assert.equal(body.visible,true)
  assert.equal(loot['wing']!.mesh.count,2)
  loot.begin(68)
  assert.equal(body.visible,false)
  assert.equal(loot['wing']!.mesh.count,0)
})

test('ground warnings face the sky, whichever way the blow goes', () => {
  const { geometry } = new Omens().mesh
  const at = geometry.getAttribute('position'),
    index = geometry.getIndex()!
  for (const [dx, dz] of [
    [1, 0],
    [0, 1],
    [-0.6, 0.8],
    [0.8, -0.6],
  ] as const)
    for (let i = 0; i < index.count; i += 3) {
      // The same lay-out as the vertex shader: z along the aim, x across it.
      const [a, b, c] = [0, 1, 2].map((k) => {
        const v = index.getX(i + k)
        return [dx * at.getZ(v) - dz * at.getX(v), dz * at.getZ(v) + dx * at.getX(v)]
      }) as [number[], number[], number[]]
      const up = (b[1]! - a[1]!) * (c[0]! - a[0]!) - (b[0]! - a[0]!) * (c[1]! - a[1]!)
      assert.ok(up > 0, 'a face looks down and is never drawn')
    }
})

test('wing loss follows the impact, persists through crawling and clears on reuse', () => {
  const sim = field()
  const bug = sim['hatch']('gorefly', 4, 0)!
  const f = sim.flies
  for (const sign of [-1, 1]) {
    f['enter'](bug, FLIGHT.pass, 0)
    assert.equal(f.lostWing[bug.id], 0)
    f.struck(bug, true, 0, sign)
    assert.equal(f.lostWing[bug.id], sign)
    assert.equal(f.spiral[bug.id], 12 * sign)
    f.struck(bug, true, 0, -sign)
    run(sim, 1.94)
    assert.equal(f.lostWing[bug.id], sign)
    assert.equal(bug.z, 0)
    assert.equal(f.state[bug.id], FLIGHT.walk)
  }
})
