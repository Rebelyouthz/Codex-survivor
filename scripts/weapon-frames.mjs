// Node 24.2+  •  node scripts/weapon-frames.mjs [--paced] [--rigged] [--arc] [--sky] [--katana | --stars] [--scene]
// CPU only. No renderer, terrain, collision callback for scenery, DOM or audio.
// Run on an idle machine. Never compare a paced trial to an unpaced baseline.
import assert from 'node:assert/strict'
import { setTimeout as sleep } from 'node:timers/promises'
import { Scene } from 'three'
import { CombatSim } from '../src/combat.ts'
import { Actors } from '../src/actors.ts'
import { Idle } from '../src/graphics.ts'
import { CONSTELLATION_WEAPONS } from '../src/fieldWeapons.ts'

// Optional scene pass for diagnosing stalls. Keep the original workload for historical comparisons.
const includeScene = process.argv.includes('--scene')
const rigged = process.argv.includes('--rigged')
const paced = process.argv.includes('--paced')
const budget = 1000 / 60
const warmup = 300
const samples = 1200
const kinds = ['grunt', 'brute', 'ram', 'grunt']

// Node has no image decoder. Keep the two shipping meshes, skin weights,
// palette, fractures and captured takes. Only GPU texture bindings are omitted.
async function prepareGroundBodies(actors, sim) {
  const { readFile } = await import('node:fs/promises')
  const { creatures } = actors
  const breeds = new Set(sim.enemies.filter(e => e.active).map(e => e.breed ?? e.guise).filter(Boolean))
  assert.ok(breeds.size > 0)
  const { fetch, window } = globalThis
  const { loader, pause, slim } = creatures
  const local = (url) => {
    assert.match(url, /^\.\/media\/(?:meshy\/)?[a-z0-9._-]+(?:\?v=\w+)?$/i)
    return readFile(new URL('../public/' + url.split('?')[0], import.meta.url))
  }
  try {
    globalThis.window = {}
    globalThis.fetch = async url => new Response(await local(url))
    creatures.slim = true
    creatures.pause = 0
    loader.loadAsync = async url => {
      const file = await local(url)
      const length = file.readUInt32LE(12)
      const model = JSON.parse(file.subarray(20, 20 + length))
      model.materials = model.materials.map(() => ({}))
      const json = JSON.stringify(model)
      assert.ok(Buffer.byteLength(json) <= length)
      file.fill(32, 20, 20 + length)
      file.write(json, 20)
      return loader.parseAsync(new Uint8Array(file).buffer, '')
    }
    for (const breed of breeds) {
      await creatures.unpack(breed)
      assert.ok(creatures.ready(breed), 'missing ' + breed)
    }
    return [...breeds]
  } finally {
    globalThis.fetch = fetch
    if (window === undefined) delete globalThis.window
    else globalThis.window = window
    delete loader.loadAsync
    creatures.pause = pause
    creatures.slim = slim
  }
}


// Hold the primary weapon constant while comparing three powers with their fused form.
async function measure(primary, rank = 0) {
  const autoPowers = rank ? { sunbee: rank, lodestar: rank, sandclock: 8 } : undefined
  const skills = primary === 'katana' ? ['fourth', 'fifth'] : []
  const sim = new CombatSim({ seed: 82, primary, autoPowers, skills })
  assert.equal(sim.currentWeapon, primary, 'benchmark must start with the requested weapon')
  let fall = false, grains = false, bee = false
  const scene = new Scene()
  const actors = new Actors(scene)
  const idle = includeScene ? new Idle() : undefined
  const view = { left: -12, right: 12, near: -8, far: 8 }
  try {
    actors.prepareLoadout(sim.loadout)
    await actors.prepareWeavers()
    for (let i = 0; i < 64; i++) sim.spawnEnemy(kinds[i % kinds.length], 4 + (i % 8), 2.4 * i)
    assert.equal(sim.enemyCount, 64)
    const bodies = rigged ? await prepareGroundBodies(actors, sim) : undefined
    // Keep every trial running long enough for the same sample size.
    for (const foe of sim.enemies) if (foe.active) foe.health = foe.maxHealth = 100000
    sim.player.invulnerable = 60
    sim.xpRequired = Number.MAX_SAFE_INTEGER // Still simulate pickups, without pausing for a level hand.
    const times = []
    const stalls = []
    const visibility = []
    let low = Infinity, high = 0
    let next = performance.now()
    for (let frame = 0; frame < warmup + samples; frame++) {
      if (paced) {
        const wait = next - performance.now()
        if (wait >= 1) await sleep(wait)
        // Do not schedule a burst of catch-up steps after a stall.
        next = Math.max(performance.now() - 1, next) + budget
      }
      const x = Math.cos(frame * 0.023), y = Math.sin(frame * 0.023)
      const input = { attack: true, aimX: x, aimY: y, moveX: -y, moveY: x }
      const before = process.threadCpuUsage()
      const start = performance.now()
      sim.step(input)
      const stepped = idle ? performance.now() : 0
      actors.sync(sim, 1 / 60)
      const synced = idle ? performance.now() : 0
      scene.updateMatrixWorld()
      const transformed = idle ? performance.now() : 0
      if (idle) {
        if (frame % 30 === 1) idle.schedule(scene, view, true)
        idle.skip(scene, view)
      }
      const end = performance.now()
      const ms = end - start
      const cpu = process.threadCpuUsage(before)
      assert.equal(sim.status, 'active')
      if (frame < warmup) continue
      if (rank) {
        fall ||= sim.sky.fall.age >= 0
        grains ||= sim.sky.cloud.age >= 0
        bee ||= sim.sky.bee.age >= 0
      }
      times.push(ms)
      if (idle) visibility.push(end - transformed)
      if (ms > budget) {
        const phases = idle ? {
          simulation: stepped - start, actors: synced - stepped,
          matrices: transformed - synced, visibility: end - transformed,
        } : undefined
        stalls.push({ frame, ms, threadMs: (cpu.user + cpu.system) / 1000, phases })
      }
      low = Math.min(low, sim.enemyCount)
      high = Math.max(high, sim.enemyCount)
    }
    if (rank) {
      assert.ok(fall && grains, 'Missing sky attacks in the sample')
      assert.equal(sim.sky.merged, rank === 8)
      assert.equal(bee, rank < 8)
    }
    times.sort((a, b) => a - b)
    visibility.sort((a, b) => a - b)
    const at = (p, values = times) => Number(values[Math.ceil(values.length * p) - 1].toFixed(3))
    const visibilityMs = idle ? { p99: at(.99, visibility), max: at(1, visibility),
      total: Number(visibility.reduce((sum, t) => sum + t, 0).toFixed(2)) } : undefined
    if (rigged) assert.ok(actors.creatures.used > 0, 'empty creature palette')
    return { primary, bodies, autoPowers, low, high, medianMs: at(0.5), p95Ms: at(0.95), p99Ms: at(0.99), maxMs: at(1),
      visibilityMs, overBudget: stalls.length, stalls }
  } finally {
    actors.dispose()
  }
}

console.log(JSON.stringify({ node: process.version, paced, includeScene, rigged, warmup, samples, budget }))
if (process.argv.includes('--arc')) {
  console.log(JSON.stringify(await measure('arcfork')))
} else if (process.argv.includes('--stars')) {
  for (const primary of CONSTELLATION_WEAPONS) {
    for (const rank of process.argv.includes('--sky') ? [0, 7, 8] : [0]) {
      console.log(JSON.stringify(await measure(primary, rank)))
    }
  }
} else if (process.argv.includes('--katana')) {
  for (const rank of process.argv.includes('--sky') ? [0, 7, 8] : [0]) console.log(JSON.stringify(await measure('katana', rank)))
} else if (process.argv.includes('--sky')) {
  for (const rank of [0, 7, 8]) console.log(JSON.stringify(await measure('pistol', rank)))
} else {
  for (const primary of ['sunspike', 'foldbow', 'glassgun']) console.log(JSON.stringify(await measure(primary)))
}
