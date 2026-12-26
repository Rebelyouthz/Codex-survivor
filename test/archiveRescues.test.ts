import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CombatSim, VAULT, type CombatOptions } from '../src/combat.ts'
import { worth } from '../src/deal.ts'
import { outfitStats } from '../src/outfit.ts'
import { ITEMS } from '../src/progression.ts'
import { piecesOf } from '../src/sets.ts'

const barrow = piecesOf('Barrow').map((kind) => ({
  id: kind, kind, rarity: 'Common' as const, level: 1, tier: 1, mods: {},
}))
const kit: CombatOptions = {
  route: true,
  expedition: true,
  maxHealth: 113,
  skills: ['shelter'],
  outfit: outfitStats(Object.fromEntries(barrow.map((item) => [ITEMS[item.kind].slot, item]))),
}

// The 143 HP control case from plan 3.0, with a Common first pick of Second Wind.
function expedition(options = kit) {
  const run = new CombatSim(options)
  const card = { ...VAULT.find((c) => c.id === 'second-wind')!, rarity: 'Common' as const, level: 0, nextLevel: 1 }
  run.status = 'cards'
  run.cardChoices = [{ ...card, worth: worth(card) }]
  assert.ok(run.chooseCard(card.id))
  Object.assign(run.player, run.vaultSite)
  return run
}

function lethal(run: CombatSim) {
  run.player.invulnerable = 0
  run['hurt'](10000, false)
  return run.player.health
}

function phase(run: CombatSim, id: string) {
  return run.readClock(id, { phase: 'steady', left: 0, total: 1 }).phase
}

test('spending all three rescues before descent makes the first lethal hit in the Archive final', () => {
  const run = expedition()
  assert.deepEqual([run.player.health, lethal(run), lethal(run), lethal(run)], [143, 36, 39, 72])
  assert.deepEqual(
    run.events
      .filter((e) => (e.type === 'surge' && e.message) || e.type === 'garb')
      .map((e) => e.message ?? e.source),
    ['Last Breath', 'Second Wind', 'refusal'],
  )
  const inside = run.enterArchive(true)!
  assert.equal(phase(inside, 'second-wind'), 'spent')
  assert.equal(phase(inside, 'garb'), 'spent')
  assert.equal(lethal(inside), 0)
  assert.ok(run.leaveArchive(inside))
  assert.equal(run.status, 'dead')
  assert.equal(run.endReason, 'defeat')
  assert.equal(run.player.health, 0)
  assert.equal(run.chalkFracture, false)
  assert.equal(run.leaveArchive(inside), false)

  const next = expedition()
  assert.deepEqual([lethal(next), lethal(next), lethal(next)], [36, 39, 72])
})

test('a failed Archive returns spent rescues and preserves an unused Barrow', () => {
  const run = expedition()
  assert.equal(run.enterArchive(false), undefined)
  assert.equal(lethal(run), 36)
  const inside = run.enterArchive(true)!
  assert.equal(lethal(inside), 39)
  assert.equal(run.leaveArchive(inside), false)
  inside.passage!.wax = [false, false, true]
  assert.ok(run.leaveArchive(inside))
  assert.equal(phase(run, 'second-wind'), 'spent')
  assert.equal(phase(run, 'garb'), 'ready')
  assert.equal(lethal(run), 72)
  assert.equal(lethal(run), 0)
})

test('all rescues spent below stay spent after crossing the Archive gate', () => {
  const run = expedition()
  const inside = run.enterArchive(true)!
  assert.deepEqual([lethal(inside), lethal(inside), lethal(inside)], [36, 39, 72])
  inside.passage!.crossed = true
  assert.ok(run.leaveArchive(inside))
  assert.ok(run.chalkFracture)
  assert.equal(phase(run, 'garb'), 'spent')
  assert.equal(lethal(run), 0)
})

test('interrupted Archive setup leaves the entrance usable without restoring Last Breath', () => {
  let interrupted = false
  const run = expedition({
    ...kit,
    get seed() {
      if (interrupted) throw Error('interrupted')
      return 25
    },
  })
  assert.equal(lethal(run), 36)
  interrupted = true
  assert.throws(() => run.enterArchive(true), /interrupted/)
  interrupted = false
  const inside = run.enterArchive(true)!
  assert.ok(inside)
  assert.equal(lethal(inside), 39)
})
