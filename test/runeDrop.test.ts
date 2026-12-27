import test from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim } from '../src/combat.ts'
import { dropHz, RuneDrop } from '../src/runeDrop.ts'

test('pickup pitch uses the credited amount before the hand opens and resets after choosing', () => {
  const sim = new CombatSim({ seed: 33 })
  const collect = (amount: number) => {
    sim['spawnPickup'](sim.player.x, sim.player.y, 'xp', amount)
    sim['activePickups'][0]!.landed = true
    sim['updatePickups']()
    return sim.events.at(-1)!.xpFill
  }
  const first = collect(1)!
  assert.equal(first, 1 / sim.xpRequired)
  assert.equal(collect(sim.xpRequired - 1), 1)
  sim['openCards']()
  assert.ok(sim.chooseCard(sim.cardChoices[0].id))
  assert.ok(collect(1)! < first)
  for (let n = 1; n <= 100; ++n) assert.ok(dropHz(n / 100) > dropHz((n - 1) / 100))
  assert.equal(dropHz(2), dropHz(1))
  assert.ok(dropHz(1) / dropHz(0) > 10)
})

test('10,000 rapid drops keep only one future voice and still finish on the highest pitch', () => {
  let voices = 0, last = -1, finalHz = 0
  const param = { cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {},
    exponentialRampToValueAtTime(n: number) { if (n > 1) finalHz = n } }
  const ctx = {
    currentTime: 0,
    createGain() { return { gain: param, connect() {} } },
    createOscillator() {
      ++voices
      return { context: ctx, frequency: param, connect: (node: GainNode) => node, stop() {},
        start(at: number) { assert.ok(at - last >= 0.04499 && at - ctx.currentTime <= 0.04501); last = at } }
    },
  }
  const drop = new RuneDrop()
  for (let i = 0; i < 10_000; ++i) {
    ctx.currentTime = i / 10_000
    drop.play(ctx as unknown as AudioContext, {} as GainNode, i / 9999)
  }
  assert.ok(voices <= 24)
  assert.equal(finalHz, dropHz(1))
})
