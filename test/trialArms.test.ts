import test from 'node:test'
import assert from 'node:assert/strict'
import { Mesh } from 'three'
import { CombatSim, deckCard } from '../src/combat.ts'
import { CHALLENGES, Progression, VAULT_CARDS } from '../src/progression.ts'
import { heroKit } from '../src/heroKit.ts'
import { cardType, portraitMarkup } from '../src/cardPortrait.ts'
import { TRIAL_ARMS, isTrialTerrain, trialManuals, trialPowers, trialElements, trialSpecial, trialSpecs } from '../src/trialArms.ts'
import { castTrial, trialProfile } from '../src/trialPowers.ts'
import { powerWeight } from '../src/refinement.ts'
import { buildGun } from '../src/gunModels.ts'
import { gunProfiles } from '../src/gunProfiles.ts'
import { combatSound } from '../src/sound.ts'
import { audioClips } from '../src/audioIndex.ts'
import { trayEntries } from '../src/tray.ts'

const still = {moveX:0,moveY:0,aimX:1,aimY:0,attack:false}
function station(s: CombatSim, x: number, y: number, health = 1000) {
  assert.ok(s['spawnEnemy']('grunt',4))
  const e = s['activeEnemies'].at(-1)!
  Object.assign(e,{x,y,health,maxHealth:health,attackTimer:999})
  return e
}

test('every challenge arm is gated by a distinct claimed prize and has proper art and class', () => {
  const claimed = CHALLENGES.flatMap(g=>g.prize.kind === 'arm' ? [g.id] : [])
  assert.equal(claimed.length, 30)
  const vault = TRIAL_ARMS.map(({id,rarity})=>({id,rarity}))
  const forged = new Progression({vault})
  const earned = new Progression({vault,ledger:{claimed}})
  for (const [label,game] of [['locked',forged],['earned',earned]] as const) {
    const sim = new CombatSim({...heroKit(game), unlockedManuals:trialManuals.map(c=>c.id)})
    const {manuals,powers} = sim['deck']()
    for (const arm of TRIAL_ARMS) {
      const owned = label === 'earned'
      assert.equal(game.state.vault.some(c=>c.id === arm.id),owned,arm.id)
      assert.equal([...manuals,...powers].filter(c=>c.id === arm.id).length,Number(owned),arm.id)
    }
  }
  for (const type of ['manual','auto','environment']) assert.equal(TRIAL_ARMS.filter(c=>cardType(c)===type).length,10)
  for (const arm of TRIAL_ARMS) {
    assert.equal(CHALLENGES.filter(g=>g.prize.kind==='arm' && g.prize.id===arm.id).length,1)
    assert.equal(deckCard(arm.id),arm)
    assert.ok(!VAULT_CARDS.some(c=>c===String(arm.id)))
    assert.match(portraitMarkup(arm.id),/scene-1[56]/)
    assert.equal(cardType(arm)==='environment',isTrialTerrain(arm.id))
  }
})

test('a claimed card survives reload and can be drawn, equipped and fired', () => {
  const game = new Progression({ledger:{hunt:{sidearm:60}}})
  assert.equal(game.claimChallenge('cinder'),true)
  assert.equal(game.claimChallenge('cinder'),false)
  const sim = new CombatSim(heroKit(new Progression(game.state)))
  const def = sim['deck']().manuals.find(c=>c.id==='cinderlock')!
  sim.status = 'cards'
  sim.cardChoices = [sim['offer'](def)]
  assert.ok(sim.chooseCard(def.id))
  assert.equal(sim.currentWeapon,def.id)
  assert.ok(trayEntries(sim,false).some(x=>x.id===def.id && x.title===def.title))
  assert.equal(sim.player.magazine,trialSpecs.cinderlock.magazine)
})

test('all challenge models, barrels, hot volleys and specials use the ordinary ammunition and hit pipeline', () => {
  for (const {id} of trialManuals) {
    const {length,width} = gunProfiles[id]
    const {model,action,magazine} = buildGun(id,length,width)
    assert.ok(action.children.length && magazine.children.length,id)
    let triangles = 0
    model.traverse(o=>{
      if (!(o instanceof Mesh)) return
      const geometry = o.geometry
      assert.ok(geometry.index && geometry.attributes.position.array.every(Number.isFinite))
      triangles += geometry.index.count / 3
    })
    assert.ok(triangles>=1000 && triangles<18000,id+' '+triangles)
    const s = new CombatSim({primary:id,seed:14})
    s['spawnTimer'] = 999
    const e = station(s,s.player.x+2.6,s.player.y)
    const spec = trialSpecs[id]
    s.step({...still,attack:true})
    assert.equal(s.projectileCount,spec.pellets,id)
    assert.equal(s.player.magazine,spec.magazine-1,id)
    for (const p of s['activeProjectiles']) {
      assert.equal(p.element,trialElements[id] ?? 'physical')
      assert.equal(p.hitsRemaining,id==='keelbolt' ? 3 : id==='glacerifle' ? 2 : 1)
    }
    for (let i=0;i<8;i++) s.step(still)
    assert.ok(e.health < 1000,id)
    const burst = new CombatSim({primary:id})
    burst['special'](still)
    assert.equal(burst.projectileCount,trialSpecial(id,1).count,id)
    assert.equal(burst.player.magazine,spec.magazine)
    const last = id==='cinderlock' ? .8 : id==='veindrinker' ? .44 : 0
    const dps = spec.damage * spec.pellets * (1 + last/spec.magazine) /
      (spec.cadence + spec.reload/spec.magazine)
    assert.ok(dps>=44 && dps<=72,id+' '+dps)
  }
})

test('the fire pistol splits the final round without charging for the extra sparks', () => {
  for (const sig of [0,1]) {
    const s = new CombatSim({primary:'cinderlock'})
    s['magazines'].cinderlock = s.player.magazine = 1
    s['pathRanks'].cinderlock = {signature:sig}
    s.step({...still,attack:true})
    assert.equal(s.projectileCount,3+2*sig)
    assert.equal(s.player.magazine,0)
  }
})

test('automatic and ground cards keep their own hit credit, sound and preview clock', () => {
  for (const {id} of trialPowers) {
    const s = new CombatSim({seed:17,autoPowers:{[id]:2}})
    s['spawnTimer'] = 999
    s['nextPowerTick'][id] = 0
    assert.equal(castTrial(id,2,s['ground']),0,'no empty casts')
    station(s,s.player.x+1.5,s.player.y)
    s.step(still)
    const cast = s.events.find(e=>e.type === 'power' && e.powerId === id && e.powerPhase === 'cast')
    assert.ok(cast,id)
    assert.ok(audioClips.includes(combatSound(cast)!),id)
    const impact = s.events.find(e=>e.type === 'hit' && e.powerId === id)
    assert.ok(impact,id)
    assert.equal(impact.element,trialElements[id],id)
    const p = trialProfile(id,powerWeight(2),1,false,false,0,0,0,false)
    assert.equal(s['powerWait'][id],p.wait,id)
    assert.equal(s['nextPowerTick'][id],s.tick+p.wait,id)
    assert.ok(trayEntries(s,false).some(x=>x.id===id && x.kind==='auto'))
  }
})

test('overlapping roots and stars never double-charge a hit. Thunderhead forks to fresh foes in decreasing steps', () => {
  const s = new CombatSim({seed:7})
  const x = s.player.x, y = s.player.y
  const heavy = station(s,x+2,y,1000), small = station(s,x+2.6,y,500), far = station(s,x+8,y,400)
  const log: [number,number][] = []
  const g = s['ground']
  g.strike = (e,damage) => { log.push([e.id,damage]) }
  castTrial('thunderhead',5,g)
  assert.deepEqual(log.map(([id])=>id),[heavy.id,small.id])
  assert.equal(log[1][1],log[0][1]*.9)
  log.length = 0
  g.form = () => true
  far.x = x+2.8
  castTrial('twinfall',1,g)
  assert.equal(log.length,3)
  assert.equal(log[0][1],(33+7.5)*1.45)
  log.length = 0
  castTrial('briarwell',1,g)
  assert.equal(log.length,3)
  assert.ok(small.knockX<0 && small.held>0)
})
