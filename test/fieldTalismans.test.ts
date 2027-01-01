import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DEEDS } from '../src/arsenal.ts'
import { CombatSim, deckCard, type CombatOptions } from '../src/combat.ts'
import { cooldown, earnedCards, isAction, openCards } from '../src/fieldActions.ts'
import { drum, leaves, night, windCharge } from '../src/fieldTalismans.ts'
import { heroKit } from '../src/heroKit.ts'
import { glyph } from '../src/icons.ts'
import { cardMetric } from '../src/presentation.ts'
import { Progression } from '../src/progression.ts'
import type { PathId } from '../src/refinement.ts'
import { lootIcon } from '../src/rewards.ts'

const still = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const press = { ...still, relic: true }
const all = [...openCards, ...earnedCards]
function field(options: CombatOptions = {}) {
  const s = new CombatSim({ seed: 70, profileLevel: 3, expedition: true, ...options })
  s['spawnTimer'] = Infinity
  s.player.x = s.player.y = s.player.invulnerable = 0
  return s
}
function take(s: CombatSim, id: string, branch?: PathId) {
  const level = s['cardLevel'](id)
  const card = { ...deckCard(id)!, level, nextLevel: level + 1 }
  s.status = 'cards'
  s.cardChoices = [card]
  assert.ok(s.chooseCard(id, branch))
  return card
}
function foe(s: CombatSim, x: number, y = 0) {
  assert.ok(s['spawnEnemy']('grunt', 4))
  const e = s['activeEnemies'].at(-1)!
  Object.assign(e, { x, y, attackTimer: 200, health: 10000, maxHealth: 10000 })
  return e
}
const seen = (s: CombatSim, id: string) => s['deck']().eligible.filter(c => c.id === id).length

test('exactly two start open, and each other card enters one hand pool on its own deed, including after reload', () => {
  const starter = field({profileLevel: 1})
  assert.deepEqual(all.filter(c => seen(starter,c.id)).map(c => c.id), ['earthdrum','windboot'])
  starter.passiveSlots = 0
  assert.equal(seen(starter,'earthdrum'), 1)
  assert.equal(seen(starter,'windboot'), 0)
  assert.equal(seen(field({expedition:false}),'earthdrum'), 0)
  for (const { id } of earnedCards) {
    const s = field()
    const { count, goal } = DEEDS.find(d => d.card === id)!
    s['count'](count, goal - 1)
    assert.equal(seen(s,id), 0, id)
    s['count'](count)
    assert.equal(seen(s,id), 1, id)
    const game = new Progression()
    game.finishRun({ outcome: 'death', xp: 0, tally: s.tally, unsealed: s.unsealed })
    const after = field(heroKit(new Progression(game.state)))
    assert.equal(seen(after,id), 1, id)
    after.passiveSlots = 0
    assert.equal(seen(after,id), Number(isAction(id)), id)
  }
})

test('all seven cards have five usable, local routes, real reward art and graded stats', () => {
  assert.equal(new Set(all.map(c => glyph(c.id))).size, 7)
  assert.equal(new Set(all.map(c => lootIcon(c.id))).size, 7)
  for (const {id} of all) {
    const s = field()
    const entry = take(s, id)
    assert.equal(s.passives, Number(!isAction(id)), id)
    assert.match(cardMetric(entry, {}), /\d/, id)
    assert.notEqual(s.tabletMetric(id,1,0),s.tabletMetric(id,1,.4),id)
    const next = { ...entry, level:1, nextLevel:2 }
    const options = s.optionsFor(next, true)
    assert.equal(new Set(options.map(o => o.title)).size, 5, id)
    for (const option of options) {
      const shown = s.tabletFacts(next, undefined, option.id).flat().join(' ')
      assert.doesNotMatch(shown, /undefined|NaN|Infinity/, id)
      assert.ok(s.tabletPath(next, option))
    }
    for (const path of ['p1','p2','p3','p4','p5'] as const) take(s,id,path)
    assert.equal(s['cardLevel'](id),6)
    if (isAction(id)) assert.ok(cooldown(id,4,1) < cooldown(id,4,0))
  }
})

test('Earth Drum keeps a failed charge, hits in a circle and echoes at the origin after 18 ticks', () => {
  const s = field({ blastBlocked: (_x,_y,_u,v) => v > 1 })
  take(s,'earthdrum')
  take(s,'earthdrum','p4')
  const hidden = foe(s,1,2), far = foe(s,10)
  s['stepAction'](press)
  assert.equal(s.relicCharge,1)
  assert.ok(s.events.some(e => e.type === 'action-miss'))
  const near = foe(s,-2)
  s['stepAction'](press)
  assert.equal(near.health,10000)
  s['stepAction'](still)
  s['stepAction'](press)
  assert.equal(s.relicCharge,0)
  assert.equal(near.knockX, -drum(2).push)
  const first = 10000 - near.health
  assert.ok(first > 0)
  s.player.x = 10
  s.tick = 17
  s['stepForms']()
  assert.equal(10000-near.health,first)
  s.tick++
  s['stepForms']()
  assert.ok(Math.abs((10000-near.health) - first*1.25) < 1e-5)
  assert.equal(hidden.health,10000)
  assert.equal(far.health,10000)
})

test('Nightglass shares spears only after every visible foe is marked, then hits the marked ground', () => {
  const s = field({ blastBlocked: (_x,_y,u) => u < 0 })
  take(s,'nightglass')
  take(s,'nightglass','p4')
  const hidden = foe(s,-2), b = foe(s,6), a = foe(s,2)
  s['stepAction'](press)
  const marks = s.events.filter(e => e.source === 'nightglass' && e.powerPhase === 'cast')
  assert.equal(marks.length, night(2,{p4:1}).count)
  assert.deepEqual(marks.map(e=>e.x), [2,6,2,6])
  a.x = 17
  const arriving = foe(s,2)
  s.tick = 14
  s['stepForms']()
  assert.equal(arriving.health,10000)
  s.tick++
  s['stepForms']()
  assert.ok(arriving.health < 10000)
  assert.equal(b.health,10000)
  assert.equal(a.health,10000)
  assert.equal(hidden.health,10000)
  s['clearForms']()
  s.tick = 100
  s['stepForms']()
  assert.equal(b.health,10000)
})

test('Green Ward absorbs once per contact, leaks excess damage, and a timed expiry never heals', () => {
  const s = field()
  take(s,'greenward')
  take(s,'greenward','p3')
  take(s,'greenward','p4')
  const p = s.player
  p.guard = 0
  p.health -= 30
  const hp = p.health
  s['stepAction'](press)
  assert.equal(s.leafCoverage,1)
  s['hurt'](6,false)
  assert.equal(p.health,hp)
  assert.equal(p.guard,3)
  assert.ok(s.leafCoverage > 0 && s.leafCoverage < 1)
  const fraction = s.leafCoverage
  s['hurt'](6,false)
  assert.equal(s.leafCoverage,fraction)
  p.invulnerable = 0
  s['hurt'](60,false)
  assert.equal(s.leafCoverage,0)
  assert.ok(p.health < hp)
  s.relicCharge = 1
  s['stepAction'](still)
  s['stepAction'](press)
  const before = p.health
  s.tick += leaves(3).ticks
  assert.equal(s.leafCoverage,0)
  assert.equal(p.health,before)
})

test('Wind Boots grant a burst on foot before Dash is unlocked, then reward a completed dash', () => {
  const run = { ...still, moveX: 1 }
  const s = field({ profileLevel:1 })
  assert.equal(s.canDash,false)
  take(s,'windboot')
  take(s,'windboot','p5')
  for (let i=0; i<windCharge({p5:1})-1; i++) s['updateMovement'](run,false)
  assert.equal(s['windUntil'],0)
  s['updateMovement'](run,false)
  assert.equal(s['windUntil'],60)
  const older = field()
  take(older,'windboot')
  take(older,'windboot','p4')
  older.player.guard = 4
  older['startDash'](run)
  for (let i=0; i<12; i++) older['updateMovement'](run,false)
  assert.equal(older.player.guard,7)
  assert.equal(older['windUntil'],60)
})

test('Lucky Coin only rolls on eligible manual hits. It cannot reset the mastery cadence', () => {
  const s = field({ skills:['critical'] })
  take(s,'luckycoin')
  take(s,'luckycoin','p5')
  assert.equal(s['fieldLuck'],4)
  const target = foe(s,1)
  s.player.guard = 0
  s['spawnPickup'](0,0,'coin',1)
  Object.assign(s['activePickups'][0]!, {landed:true, z:0})
  s['updatePickups']()
  assert.equal(s['goldUntil'],180)
  const saved = s['coinState']
  s['hit'](target,10,'katana','physical',1,0,'core','spell',{ powerId:'shock' })
  assert.equal(s['coinState'],saved)
  s['coinState']=1
  s['hit'](target,10,'katana','physical',1,0,'core','katana')
  assert.equal(s['cleanHits'],1)
  assert.equal(s.player.guard,2)
  s['cleanHits']=7
  const prior = s['coinState']
  s['hit'](target,10,'katana','physical',1,0,'core','katana')
  assert.equal(s['cleanHits'],0)
  assert.equal(s['coinState'],prior)
})

test('Iron Heart gives its advertised capacity immediately and protects only below its threshold', () => {
  const normal = field(), s = field()
  const hp = s.player.health
  take(s,'ironheart')
  take(s,'ironheart','p1')
  assert.equal(s.player.maxHealth,hp+20)
  assert.equal(s.player.health,s.player.maxHealth)
  normal['hurt'](10,false)
  s['hurt'](10,false)
  assert.ok(Math.abs((hp-normal.player.health)-(hp+20-s.player.health))<1e-7)
  normal.player.invulnerable = s.player.invulnerable = 0
  normal.player.health = s.player.health = 14
  normal['hurt'](10,false)
  s['hurt'](10,false)
  assert.ok(s.player.health > normal.player.health)
})

test('the archive transfers guard, shield and buff clocks in both directions without refills', () => {
  const s = field({ route:true, seed:927, profileLevel:5 })
  take(s,'ironheart')
  take(s,'ironheart','p5')
  take(s,'luckycoin')
  take(s,'greenward')
  s.tick = 311
  s['stepAction'](press)
  for (let i=0; i<3; i++) {
    s['spawnPickup'](0,0,'coin',1)
    Object.assign(s['activePickups'].at(-1)!, {landed:true, z:0, parcel:'gold'})
  }
  s['updatePickups']()
  assert.equal(s['goldUntil'], s.tick + 180)
  assert.equal(s.events.filter(e => e.source === 'luckycoin').length,1)
  Object.assign(s.player, s.vaultSite)
  const inner = s.enterArchive(true)!
  assert.equal(inner.player.maxGuard,s.player.maxGuard)
  assert.equal(inner.player.guard,s.player.guard)
  assert.equal(inner['goldUntil'],180)
  assert.equal(inner.leafCoverage,1)
  inner.tick += 36
  inner.player.guard = 1
  inner.player.invulnerable = 0
  inner['hurt'](6,false)
  assert.ok(inner.leafCoverage > 0 && inner.leafCoverage < 1)
  inner.passage!.wax.fill(false)
  assert.ok(s.leaveArchive(inner))
  assert.equal(s.player.guard,inner.player.guard)
  assert.equal(s['goldUntil'],s.tick + 144)
  assert.equal(s.leafCoverage,inner.leafCoverage)
})
