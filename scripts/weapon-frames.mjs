// Node 24.2+  •  node scripts/weapon-frames.mjs [--paced]
// CPU only. No renderer, terrain, collision callback for scenery, DOM or audio.
// Run on an idle machine. Never compare a paced trial to an unpaced baseline.
import assert from 'node:assert/strict'
import { setTimeout as sleep } from 'node:timers/promises'
import { Scene } from 'three'
import { CombatSim } from '../src/combat.ts'
import { Actors } from '../src/actors.ts'

const paced = process.argv.includes('--paced')
const budget = 1000 / 60
const warmup = 300
const samples = 1200
const kinds = ['grunt', 'brute', 'ram', 'grunt']

async function measure(primary) {
  const sim = new CombatSim({ seed: 82, primary })
  const scene = new Scene()
  const actors = new Actors(scene)
  try {
    for (let i = 0; i < 64; i++) sim.spawnEnemy(kinds[i % kinds.length], 4 + (i % 8), 2.4 * i)
    assert.equal(sim.enemyCount, 64)
    // Keep every trial running long enough for the same sample size.
    for (const foe of sim.enemies) if (foe.active) foe.health = foe.maxHealth = 100000
    sim.player.invulnerable = 60
    const times = []
    const stalls = []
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
      actors.sync(sim, 1 / 60)
      scene.updateMatrixWorld()
      const ms = performance.now() - start
      const cpu = process.threadCpuUsage(before)
      assert.equal(sim.status, 'active')
      if (frame < warmup) continue
      times.push(ms)
      if (ms > budget) stalls.push({ frame, ms, threadMs: (cpu.user + cpu.system) / 1000 })
      low = Math.min(low, sim.enemyCount)
      high = Math.max(high, sim.enemyCount)
    }
    times.sort((a, b) => a - b)
    const at = p => Number(times[Math.ceil(times.length * p) - 1].toFixed(3))
    return { primary, low, high, medianMs: at(0.5), p95Ms: at(0.95), p99Ms: at(0.99), maxMs: at(1),
      overBudget: stalls.length, stalls }
  } finally {
    actors.dispose()
  }
}

console.log(JSON.stringify({ node: process.version, paced, warmup, samples, budget }))
for (const primary of ['sunspike', 'foldbow', 'glassgun']) console.log(JSON.stringify(await measure(primary)))
