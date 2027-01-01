import { test } from 'node:test'
import assert from 'node:assert/strict'
import { campaignFrom } from '../src/campaign.ts'
import { CombatSim, type CombatOptions } from '../src/combat.ts'
import { heroKit } from '../src/heroKit.ts'
import { prepared, Progression } from '../src/progression.ts'
import { HearthWard } from '../src/hearthWard.ts'

function crossing(extra: CombatOptions = {}) {
  const game = new Progression({
    preparation: { hero: false, weapon: false },
    buildings: { hearth: 3, home: 4, stash: 3, forge: 4 },
    hero: { level: 2, skills: ['keen'] },
    blueprints: ['pistol'],
    inventory: {
      items: [{ id: 'p', kind: 'pistol', rarity: 'Common', level: 2, tier: 1, mods: {} }],
      equipped: { ranged: 'p' },
    },
  })
  game.findBlade()
  assert.ok(prepared(game.state))
  return new CombatSim({ ...heroKit(game), campaign: game.state.campaign,
    preparationBlocked: !prepared(game.state), seed: 104, stage: 1,
    route: true, ringbreaker: true, wardenFinales: true, ...extra })
}

test('Stonehenge aid requires both preparations and ends on the first clear', () => {
  assert.ok(crossing().hearthWard)
  assert.ok(crossing({ profileLevel: 4 }).hearthWard, 'earning a level cannot cost Liv protection')
  const outside: CombatOptions[] = [
    { preparationBlocked: true }, { preparationBlocked: undefined }, { trainingOpening: true },
    { stage: 2 }, { ringbreaker: false }, { route: false }, { threat: 1 }, { passage: 'trail' },
    { perimeter: true }, { endless: true }, { campaign: campaignFrom(null, 1) },
    { campaign: campaignFrom({ hero:'sera', hard: true }, 4) },
  ]
  for (const opts of outside) assert.equal(crossing(opts).hearthWard, undefined, JSON.stringify(opts))
})

test('three follow-ups are softened, the fourth lands fully and time expires on the exact tick', () => {
  const ward = new HearthWard()
  assert.equal(ward.wound(20, 1, false), 20)
  assert.equal(ward.charges(1), 3)
  assert.equal(ward.wound(20, 180, false), 5)
  assert.equal(ward.wound(20, 359, true), 10)
  assert.equal(ward.wound(20, 538, true), 10)
  assert.equal(ward.charges(539), 0)
  assert.equal(ward.wound(20, 598, false), 20)
  assert.equal(ward.charges(777), 3)
  assert.equal(ward.charges(778), 0)
  assert.equal(ward.wound(20, 778, true), 20)
})

test('only actual wounds spend or refresh the ward, shields and invulnerability resolve first', () => {
  const s = crossing()
  s.tick = 10000
  const p = s.player, ward = s.hearthWard!
  const hurt = () => {
    const hp = p.health
    s['hurt'](20, false)
    return hp - p.health
  }
  p.invulnerable = 0
  s.storedHealth = 100
  assert.equal(hurt(), 0)
  assert.equal(ward.charges(s.tick), 0)
  p.invulnerable = 0
  const full = hurt()
  assert.ok(full > 0)
  assert.equal(hurt(), 0)
  assert.equal(ward.charges(s.tick), 3)
  s.tick += 50
  p.invulnerable = 0
  assert.ok(Math.abs(hurt() - full / 4) < 1e-8)
  s.tick += 50
  p.invulnerable = 0
  s.storedHealth = 100
  assert.equal(hurt(), 0)
  assert.equal(ward.charges(s.tick), 2)
  assert.equal(ward.charges(s.tick + 130), 0)
})

test('only accepting a level pick heals. No repeated awards, overflow shields or resurrection', () => {
  const s = crossing(), p = s.player
  p.health = 28
  s.xp = s.xpRequired
  s['openCards']()
  const pick = s.cardChoices[0]!
  assert.equal(s.chooseCard('no such card'), false)
  assert.equal(p.health, 28)
  assert.equal(s.chooseCard(pick.id), true)
  assert.equal(p.health, 43)
  assert.equal(s.hearthWard!.recovery(s.tick), 15)
  assert.equal(s.chooseCard(pick.id), false)
  s.hearthWard!.hand(p, s.level, s.tick)
  assert.equal(p.health, 43)
  p.health = p.maxHealth - 1
  const shield = s.storedHealth
  s.hearthWard!.hand(p, s.level + 1, s.tick)
  assert.equal(p.health, p.maxHealth)
  assert.equal(s.hearthWard!.recovery(s.tick), 1)
  assert.equal(s.storedHealth, shield)
  assert.equal(s.hearthWard!.recovery(s.tick + 72), 0)
  p.health = 0
  s.hearthWard!.landmark(p, s.tick)
  assert.equal(p.health, 0)
})

test('the first stair pays once on waking the guardian and again only on crossing it', () => {
  const s = crossing(), p = s.player
  const door = s.objectives[3]!
  s.objectives[0].complete = true
  s.kills = s.passageGoal(door)
  s.tick = 9500
  Object.assign(p, { x: door.x, y: door.y, health: 9 })
  s['guardPassage']()
  assert.equal(s.guardian!.mode, 'rise')
  assert.equal(p.health, 39)
  s['guardPassage']()
  assert.equal(p.health, 39)
  assert.equal(s.interact(), false)
  s.guardian!.mode = 'dead'
  Object.assign(p, { x: door.x, y: door.y })
  door.progress = door.target - 1
  assert.equal(s.interact(), true)
  assert.equal(p.health, 85)
  s.tick++
  assert.equal(s.interact(), false)
  assert.equal(p.health, 85)
  assert.equal(s.phase, 2)
})

test('the last point protected by Blood Moon cannot prime, spend or extend a ward', () => {
  const s = crossing()
  s.rite.id = 'bloodmoon'
  const p = s.player, ward = s.hearthWard!
  s.tick = 10000
  p.health = 1
  p.invulnerable = 0
  s['hurt'](20, false)
  assert.equal(ward.charges(s.tick), 0)
  p.invulnerable = 0
  p.health = 2
  s['hurt'](20, false)
  assert.equal(p.health, 1)
  assert.equal(ward.charges(s.tick), 3)
  s.tick += 90
  p.invulnerable = 0
  s['hurt'](20, false)
  assert.equal(ward.charges(s.tick), 3)
  assert.equal(ward.charges(s.tick + 90), 0)
})

test('one first-clear reserve floor on duel entry respects selection, higher stock and chamber', () => {
  for (const kind of ['brute','boss'] as const) for (const threat of [0,1]) for (const reserve of [0,100]) {
    const s = crossing({threat})
    s['reserves'].pistol = reserve
    const loaded = s['magazines'].pistol
    assert.ok(s['beginDuel'](kind,6))
    assert.equal(s.currentWeapon,'katana')
    assert.equal(s['reserves'].pistol,threat ? reserve : Math.max(reserve,81))
    assert.equal(s['magazines'].pistol,loaded)
    s['reserves'].pistol = 2
    for (let i=0;i<10;i++) s.step({moveX:0,moveY:0,aimX:1,aimY:0,attack:false})
    assert.equal(s['reserves'].pistol,2)
  }
})

test('the prepared first crossing absorbs 30% before armour without spending a follow-up charge', () => {
  function loss(preparationBlocked: boolean, force = 20) {
    const s = crossing({preparationBlocked})
    s.tick = 10000
    const hp = s.player.health
    s.player.invulnerable = 0
    s['hurt'](force, false)
    if (!preparationBlocked) assert.equal(s.hearthWard!.charges(s.tick), 3)
    return hp - s.player.health
  }
  assert.ok(Math.abs(loss(false) / loss(true) - .7) < 1e-8)
  assert.ok(Math.abs(loss(false,40) - loss(true,28)) < 1e-8)
})

test('only the first choice on a sealed Stonehenge trip comes at 18 XP', () => {
  const early = crossing({preparationBlocked:true})
  const press = {moveX:0,moveY:0,aimX:1,aimY:0,attack:false}
  assert.equal(early.xpRequired,18)
  early.xp = 17
  early.step(press)
  assert.equal(early.status,'active')
  early.xp += 1
  early.step(press)
  assert.equal(early.status,'surge')
  for(let i=0;i<180 && !early.cardChoices.length;i++) early.step(press)
  assert.ok(early.chooseCard(early.cardChoices[0]!.id))
  assert.equal(early.xp,0)
  assert.equal(early.level,2)
  assert.equal(early.xpRequired,160)
  assert.equal(early.hearthWard,undefined)
  assert.ok(early.preparationBlocked)
  assert.equal(crossing().xpRequired,30)
  assert.equal(crossing({preparationBlocked:true,trainingOpening:true}).xpRequired,12)
  for(const opt of [{threat:1},{ringbreaker:false},{campaign:campaignFrom(null,1)}])
    assert.equal(crossing({...opt,preparationBlocked:true}).xpRequired,30)
})
