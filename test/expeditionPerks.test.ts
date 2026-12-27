import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, type CardChoice } from '../src/combat.ts'
import { DEEDS } from '../src/arsenal.ts'
import { EXPEDITION_PERKS, type ExpeditionPerk } from '../src/expeditionPerks.ts'
import { Progression } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { type PathId } from '../src/refinement.ts'
import { FieldWork } from '../src/field.ts'
import { keepOut, RELIQUARY } from '../src/campLayout.ts'
import { fieldPins } from '../src/expeditionMap.ts'
import { artifactGate } from '../src/coffer.ts'

function arena() {
  const sim = new CombatSim({ seed: 51, expedition: true, profileLevel: 6, starter: 'pistol', unlockedManuals: ['pistol'] })
  sim['spawnTimer'] = 1e9
  for (const foe of [...sim['activeEnemies']]) sim['releaseEnemy'](foe)
  return sim
}
function take(s: CombatSim, id: ExpeditionPerk, path?: PathId) {
  const level = s.cardLevels[id] ?? 0
  const c: CardChoice = {...EXPEDITION_PERKS.find(c => c.id === id)!, level, nextLevel: level+1}
  s['take'](c, path)
}
const still = {moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false}

test('earned perks enter a compatible hand only after the deed, persist, and have five upgrade paths', () => {
  for (const c of EXPEDITION_PERKS) {
    const s = arena()
    const { count, goal } = DEEDS.find(d => d.card === c.id)!
    const seen = (run: CombatSim) => run['deck']().eligible.filter(x => x.id === c.id).length
    s['count'](count, goal-1)
    assert.equal(seen(s), 0)
    s['count'](count)
    assert.equal(seen(s), 1, c.id)
    s['count'](count)
    assert.equal(s.unsealed.filter(id => id === c.id).length, 1)
    const game = new Progression()
    game.finishRun({outcome:'death',xp:0,tally:s.tally,unsealed:s.unsealed})
    const after = new Progression(game.state)
    const restored = new CombatSim({...heroKit(after), expedition:true, starter:'pistol', unlockedManuals:['pistol']})
    assert.equal(seen(restored), 1, c.id)
    take(s, c.id)
    const options = s.optionsFor({...c,level:1,nextLevel:2})
    assert.equal(options.length, 5)
    assert.ok(s.tabletMetric(c.id, 1, .2))
    assert.notEqual(s.tabletMetric(c.id, 1, 0), s.tabletMetric(c.id, 1, .2))
  }
  const swordOnly = new CombatSim({expedition:true,profileLevel:1})
  swordOnly['count']('bullets',260)
  assert.ok(!swordOnly['deck']().eligible.some(c => c.id === 'rapid-fire'))
})

test('magnet pulse latches only loose XP once, leaves a coin, and returns after the exact cooldown', () => {
  const s = arena()
  const {x,y} = s.player
  const send = (kind: 'xp' | 'coin') => {
    s['spawnPickup'](x+s.attractRadius+2,y,kind,1)
    const item = s['activePickups'].at(-1)!
    item.landed = true
    return item
  }
  const coin = send('coin'), a = send('xp'), b = send('xp')
  s['updatePickups']()
  assert.ok(!a.claimed)
  take(s, 'magnet-pill')
  take(s, 'magnet-pill', 'p4')
  s['updatePickups']()
  assert.equal(s.events.filter(e => e.type === 'magnet').length,1)
  assert.ok(a.claimed && b.claimed && !coin.claimed)
  const c = send('xp')
  s.tick += 419
  s['updatePickups']()
  assert.ok(!c.claimed)
  s.tick++
  s['updatePickups']()
  assert.ok(c.claimed && !coin.claimed)
})

test('the two attack perks affect only their own actual attack timers and previews', () => {
  for (const weapon of ['pistol','katana'] as const) {
    const run = (perk?: ExpeditionPerk) => {
      const s = arena()
      s.player.weapon = weapon
      if (perk) take(s, perk)
      let n = 0
      for (let i=0;i<240;i++) {
        s.player.magazine = 6
        s.step({...still,attack:true})
        if (s.events.some(e => e.type === 'attack' && e.weapon === weapon)) n++
      }
      return {n, rate:s['tabletWeapon'](weapon).rate}
    }
    const base=run()
    const faster=run(weapon === 'pistol' ? 'rapid-fire' : 'blade-rush')
    assert.ok(faster.n>base.n && faster.rate>base.rate,JSON.stringify({weapon,base,faster}))
    assert.deepEqual(run(weapon === 'pistol' ? 'blade-rush' : 'rapid-fire'),base)
  }
})

test('Rooted really pays for recovery in walking speed, and each banked ward stops only one incoming blow', () => {
  const s = arena(), other=arena()
  take(s,'heartseed')
  take(s,'heartseed','p1')
  s.player.health -= 30
  const before = s.player.health
  for (let i=0;i<60;i++) for (const sim of [s,other]) sim.step({...still,moveX:1})
  assert.ok(Math.abs(s.player.health-before-1.32)<1e-6)
  assert.ok(Math.abs(s['moveVX']/other['moveVX']-.95)<1e-6)
  take(s,'heartseed','p2')
  const hp = s.player.health
  s.player.invulnerable=0
  s['hurt'](16,false)
  assert.equal(s.player.health,hp)
  s.player.invulnerable=0
  s['hurt'](16,false)
  assert.ok(s.player.health<hp)
})

test('a locked reliquary has no pin or invisible collision', () => {
  const s = new CombatSim({perimeter:true})
  const field = new FieldWork(true)
  const pin = (level:number) => fieldPins(s,field,undefined,undefined,level).some(p => p.label === 'Reliquary')
  assert.equal(pin(artifactGate-1), false)
  assert.equal(pin(artifactGate), true)
  const p = {x:RELIQUARY.x, y:RELIQUARY.z}
  const start = {...p}
  keepOut(p,()=>0,false)
  assert.deepEqual(p,start)
  keepOut(p,()=>0,true)
  assert.notDeepEqual(p,start)
})
