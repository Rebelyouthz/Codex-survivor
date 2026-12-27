import { test } from 'node:test'
import assert from 'node:assert/strict'
import { arcanaIds, arcaneStats, isArcanum, learnedCards, type Arcanum } from '../src/arcana.ts'
import { CombatSim, deckCard } from '../src/combat.ts'
import { cooldown, isAction } from '../src/fieldActions.ts'
import { heroKit } from '../src/heroKit.ts'
import { cardMetric } from '../src/presentation.ts'
import { Progression, TRAINABLE, VAULT_CARDS } from '../src/progression.ts'
import { lootIcon } from '../src/rewards.ts'
import { spellIds } from '../src/spells.ts'
import { trayEntries } from '../src/tray.ts'

const prepared = { buildings: { hearth: 3, observatory: 4, forge: 4, questboard: 3 }, coins: 660, resources: { essence: 80 } }
const press = { aimX: 1, aimY: 0, moveX: 0, moveY: 0, attack: false, relic: true }
const options = { seed: 70, profileLevel: 3, expedition: true }
const earned = (game: Progression) => game.state.vault.filter(c => isArcanum(c.id)).map(c => c.id).sort()
function pool(game: Progression) {
  const s = new CombatSim({ ...heroKit(game), ...options })
  s.passiveSlots = 0
  return s['deck']().passive.filter(c => isArcanum(c.id)).map(c => c.id).sort()
}

test('study unlocks active cards in the same transaction, outside chest and vault odds', () => {
  const game = new Progression(prepared)
  assert.deepEqual(pool(game), [])
  assert.ok(!VAULT_CARDS.some(isArcanum))
  assert.ok(game.studySpell('electric', 0))
  assert.deepEqual(earned(game), [])
  assert.ok(game.studySpell('electric', 1))
  assert.deepEqual(pool(game), ['boltstep'])
  assert.ok(game.studySpell('fire', 0))
  assert.ok(game.studySpell('ice', 0))
  assert.deepEqual(earned(game), ['boltstep', 'witchfire'])
  assert.ok(game.studySpell('ice', 1))
  assert.ok(game.studySpell('fire', 1))
  assert.deepEqual(pool(game), ['boltstep', 'emberfan', 'rimegate', 'witchfire'])
  for (const id of spellIds) assert.ok(game.studySpell(id, 2))
  assert.ok(game.etchCard('boltstep', 'level'))
  assert.ok(game.etchCard('boltstep', 'prime'))
  assert.ok(game.bindSpell('fire'))
  const saved = new Progression(JSON.parse(JSON.stringify(game.state)))
  assert.deepEqual(earned(saved), [...arcanaIds].sort())
  assert.deepEqual(pool(saved), earned(saved))
  assert.equal(saved.state.vault.find(c => c.id === 'boltstep')?.mod, 'prime')
  assert.equal(saved.state.vault.find(c => c.id === 'boltstep')?.level, 2)
  assert.equal(heroKit(saved).spell?.id, 'fire')
  const legacy = new Progression({ ...saved.state, vault: [] })
  assert.deepEqual(earned(legacy), earned(saved))
  assert.deepEqual(earned(new Progression({ ...saved.state, buildings: {} })), [])
  assert.deepEqual(earned(new Progression({ ...saved.state, workshop: {} })), [])
  saved.reset()
  assert.deepEqual(pool(saved), [])
})

test('a mastered spell book deals every active skill even when the passive row is full', () => {
  const game = new Progression({ ...prepared, workshop: { grimoire: { ranks: { fire: 3, ice: 3, electric: 3 } } } })
  const sim = new CombatSim({ ...heroKit(game), ...options })
  sim.level = 4
  sim.passiveSlots = 0
  const dealt = new Set<string>()
  for (let i = 0; i < 100 && dealt.size < arcanaIds.length; i++) {
    sim['drawCards']()
    for (const card of sim.cardChoices) {
      if (!isArcanum(card.id)) continue
      assert.equal(card.level, 0)
      assert.ok(card.nextLevel >= 1)
      dealt.add(card.id)
    }
  }
  assert.deepEqual([...dealt].sort(), [...arcanaIds].sort())
})

function build(id: Arcanum, branch = true) {
  const sim = new CombatSim({ ...options })
  const def = deckCard(id)!
  sim.player.x = sim.player.y = sim.player.aimY = sim.player.invulnerable = 0
  sim.player.aimX = 1
  sim.player.guard = 0
  for (const [level, path] of ([undefined, 'p1', 'p2', 'p3', 'p4', 'p5'] as const).entries()) {
    const card = { ...def, level, nextLevel: level + 1 }
    sim.status = 'cards'
    sim.cardChoices = [card]
    if (level) assert.equal(new Set(sim.optionsFor(card, true).map(c => c.title)).size, 5)
    assert.doesNotMatch(cardMetric(card, {}, sim), /undefined|NaN|Infinity/)
    assert.doesNotMatch(sim.tabletFacts(card).flat().join(' '), /undefined|NaN|Infinity/)
    assert.ok(sim.chooseCard(id, path))
    if (!branch) break
  }
  return sim
}
function enemy(s: CombatSim, x: number, y: number, hp = 1000) {
  assert.ok(s['spawnEnemy']('grunt', 2, 0))
  const e = s['activeEnemies'].at(-1)!
  Object.assign(e, { x, y, health: hp, maxHealth: hp, attackTimer: 300 })
  return e
}

test('all five skills have one active badge, five paths and a finite cast with no passive tax', () => {
  assert.equal(learnedCards.length, 5)
  assert.equal(new Set(arcanaIds.map(lootIcon)).size, 5)
  for (const id of arcanaIds) {
    assert.ok(isAction(id) && TRAINABLE.includes(id))
    assert.notEqual(lootIcon(id), lootIcon('unknown'))
    const sim = build(id)
    assert.equal(sim.action, id)
    assert.equal(sim.passives, 0)
    assert.ok(!trayEntries(sim, false).some(c => c.id === id))
    assert.equal(sim.pathRank(id, 'p5'), 1)
    assert.ok(cooldown(id, 6, 1) < cooldown(id, 6))
    const victim = enemy(sim, 2, 0)
    sim['stepAction'](press)
    assert.equal(sim.relicCharge, 0)
    assert.equal(sim.events.filter(e => e.type === 'power' && e.source === id).length, 1)
    assert.ok(victim.health < 1000)
    sim.relicCharge = 1
    const h = victim.health
    sim['stepAction'](press)
    assert.equal(victim.health, h)
  }
})

test('blocked spells retain their charge and the blink cannot bypass cover or the arena boundary', () => {
  for (const id of arcanaIds) {
    const sim = build(id)
    enemy(sim, 2, 0)
    sim['origin'].blastBlocked = () => true
    sim['stepAction'](press)
    assert.equal(sim.relicCharge, 1)
    assert.equal(sim.player.x, 0)
  }
  const blink = build('boltstep')
  blink.player.x = blink.arenaRadius - 2
  blink['stepAction'](press)
  assert.equal(blink.player.x, blink.arenaRadius - 2)
  assert.equal(blink.relicCharge, 1)
})

test('aimed fan burns only the sector, while Storm Step shocks a lane and snaps to the displayed landing', () => {
  const fan = build('emberfan')
  const near = enemy(fan, 3, 0), behind = enemy(fan, -1, 0), wide = enemy(fan, 1, 3)
  fan['stepAction'](press)
  assert.equal(near.statusElement, 'fire')
  assert.ok(near.statusTime >= 1.59)
  assert.equal(wide.health, 1000)
  assert.equal(behind.health, 1000)
  const step = build('boltstep')
  const lane = enemy(step, 3, 0), outside = enemy(step, 3, 2.5)
  step['stepAction'](press)
  assert.equal(step.player.x, arcaneStats('boltstep', 1, 1).reach)
  assert.equal(lane.statusElement, 'electric')
  assert.equal(outside.health, 1000)
  assert.ok(step.player.invulnerable >= .27)
})

test('Ice Gate pins ordinary foes and chills bosses, Blood Lantern heals once per drained life', () => {
  const freeze = build('rimegate')
  const boss = enemy(freeze, 2, 0), rear = enemy(freeze, -2, 0)
  boss.kind = 'boss'
  freeze['stepAction'](press)
  assert.ok(boss.chill > 1 && !boss.held)
  assert.ok(rear.held > 1)
  assert.equal(freeze.player.guard, 6)
  const siphon = build('witchfire')
  siphon.player.health = siphon.player.maxHealth - 30
  const crowd = [700, 500, 300, 900, 600, 800].map((hp, i) => enemy(siphon, 1, .2 * i, hp))
  const hp = siphon.player.health
  siphon['stepAction'](press)
  assert.deepEqual(crowd.map(e => e.health < e.maxHealth), [true, true, true, false, true, false])
  assert.equal(siphon.events.find(e => e.source === 'witchfire')?.drains?.length, 4)
  assert.ok(Math.abs((siphon.player.health - hp) - 4 * arcaneStats('witchfire', siphon['weight']('witchfire'), 1, 1, 1, 1).bonus) < 1e-8)
})

test('Zenith locks the highest current HP, scales its centre separately and checks splash from that point', () => {
  const s = build('starfall')
  const near = enemy(s, 1, 0), centre = enemy(s, 7, 0, 1700)
  const edge = enemy(s, 7, 1.5), cover = enemy(s, 7, -1.5)
  s['origin'].blastBlocked = (x, _, tx, ty) => x === 7 && ty < 0
  s['stepAction'](press)
  assert.equal(near.health, 1000)
  assert.equal(cover.health, 1000)
  assert.ok(edge.health < 1000)
  assert.ok(Math.abs((1700 - centre.health) / (1000 - edge.health) - 1.7) < 1e-8)
})
