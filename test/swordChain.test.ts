import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CombatSim, WEAPON_SPECS, type CombatOptions } from '../src/combat.ts'
import { swordBeats, swordPeriod, swordTicks } from '../src/swordChain.ts'
import { SwordInput } from '../src/techniques.ts'
import { campaignFrom } from '../src/campaign.ts'

const attack = { moveX:0, moveY:0, aimX:1, aimY:0, attack:true }
const forms = ['fourth', 'fifth', 'crosscut', 'spin'] as const

test('the first phrase takes 2.5 seconds and retains 75% of the old centred power', () => {
  const s = new CombatSim({ primary:'katana' })
  s['spawnTimer'] = Infinity
  const contacts: number[] = []
  const power: number[] = []
  for (let i=0; i<=150; i++) {
    s.step(attack)
    for (const e of s.events) if (e.bladeStep && e.type === 'attack') {
      contacts.push(i)
      power.push(e.power)
    }
  }
  assert.deepEqual(contacts,[0,51,95,150])
  assert.deepEqual(power,[1,.90,1.36,1])
  assert.equal(WEAPON_SPECS.katana.damage, 26 * .75)
  const base = WEAPON_SPECS.katana.damage * power.slice(0,3).reduce((a,b) => a+b)
  assert.ok(Math.abs(base / (26 * (1 + 1.08 + 1.18)) - .75) < 1e-8)
})

test('every learned phrase preserves mean pace and every individual cut respects the ceiling', () => {
  for (let count=3; count<=7; count++) {
    for (const quick of [0,.04,.12]) for (const speed of [1,1.2,1.4,2,4,50,1e6]) {
      const mean = swordTicks(speed, quick)
      const times = swordBeats.slice(0,count).map((_,i) => swordPeriod(i+1, count, mean))
      assert.ok(Math.abs(times.reduce((a,b) => a+b) - count*mean) < 1e-8)
      for (const t of times) assert.ok(60/t <= .65 * 60/18)
    }
    const s = new CombatSim({ primary:'katana', attackSpeed:100, skills:forms.slice(0,count-3) })
    s['spawnTimer'] = Infinity
    let previous = -100, total = 0
    for (let i=0; i<680; i++) {
      s.step(attack)
      for (const e of s.events) if (e.type==='attack' && e.bladeStep) {
        assert.equal(e.bladeStep, total++ % count + 1)
        assert.ok(i - previous >= 28)
        previous = i
      }
    }
    assert.ok(total >= count*2)
  }
})

test('a dodge or a quick weapon swap cannot restart the opening cut early', () => {
  for (const action of ['dash', 'swap'] as const) {
    const s = new CombatSim({primary:'katana', loadout:['katana','pistol'], attackSpeed:8})
    s['spawnTimer'] = Infinity
    s.step(attack)
    const duration = s.events.find(e => e.bladeStep === 1)!.bladePeriod!
    let contact = 0
    for (let i=1;i<110;i++) {
      s.step({...attack, attack:i>4, moveX:1, [action]: i===1 || action==='swap' && i===3})
      if (s.events.some(e => e.bladeStep)) { contact = i; break }
    }
    assert.ok(contact >= Math.round(duration*60) && contact >= 28)
  }
})

test('contact transfers power across the arc, reverses on return and changes height with training', () => {
  function strike(step: number, y=0) {
    const s = new CombatSim({ primary:'katana', seed:22 })
    s['spawnEnemy']('grunt',1.25)
    const e = s.enemies.find(e => e.active)!
    Object.assign(e,{ x:1.2, y, health:1e5, maxHealth:1e5 })
    s['swing'](100,false,false,1,0,'',step)
    return { force:1e5 - e.health, push:e.knockY, zone:s.events.find(a => a.type==='hit')!.zone }
  }
  assert.equal(strike(1).force,100)
  assert.ok(strike(1,.5).force < 100 && strike(1,.5).force > strike(1,-.5).force)
  assert.equal(strike(1,.5).force, strike(2,-.5).force)
  assert.ok(strike(1).push * strike(2).push < 0)
  assert.equal(strike(6).zone,'leg')
  assert.equal(strike(7).zone,'core')
  assert.equal(strike(7,-.5).zone,'head')
})

test('a turn buffered through a heavy cut expires on release or switch and only fires once', () => {
  for (const kind of ['held','released','switched']) {
    const input = new SwordInput()
    input.sample(0,1,0,forms,64)
    input.sample(1,-1,0,forms,63)
    if (kind==='switched') input.reset()
    for (let i=kind==='released' ? 14 : 2; i<=64; i++) input.sample(i,-1,0,forms,64-i)
    assert.equal(input.take(64),kind==='held'?'crosscut':'')
    assert.equal(input.take(64),'')
  }
})

function dry() {
  const s = new CombatSim({primary:'pistol',loadout:['pistol','katana'],
    bonuses:{pistol:{magazine:4,damage:1,speed:1,precision:1}}})
  s['spawnTimer'] = Infinity
  s.player.reserve = s.player.magazine = s['reserves'].pistol = s['magazines'].pistol = 0
  s['attack']()
  assert.equal(s.currentWeapon,'katana')
  return s
}

test('only an automatic fallback can draw the refilled gun, after the cut and before a real reload', () => {
  const s = dry()
  s['refillAmmo'](.5)
  for (let i=0;i<50;i++) s.step(attack)
  assert.equal(s.currentWeapon,'katana')
  s.step(attack)
  assert.equal(s.currentWeapon,'pistol')
  assert.equal(s.player.magazine,0)
  assert.ok(s.player.reloadTimer>0)
  const reserve = s.player.reserve
  for (let i=0;i<50;i++) s.step({...attack,attack:false})
  assert.equal(s.player.magazine,16)
  assert.equal(s.player.reserve,reserve-16)
  for (const manual of [true,false]) {
    const other = dry()
    if (manual) other['equip']('katana')
    other['reserves'].pistol = manual ? 54 : 15
    for (let i=0;i<115;i++) other.step(attack)
    assert.equal(other.currentWeapon,'katana')
  }
})

test('the first seal ward weakens after a broken seal and respects the difficulty of the surface', () => {
  function loss(opts: CombatOptions, broken = false) {
    const s = new CombatSim({seed:401,passage:'archive',...opts})
    if (broken) s.passage!.wax[0] = false
    const hp = s.player.health
    s['hurt'](20,false)
    return hp - s.player.health
  }
  assert.ok(loss({}) < loss({}, true))
  const unguarded = loss({stage:2})
  assert.ok(loss({}, true) < unguarded)
  assert.equal(loss({threat:1}), unguarded)
  assert.equal(loss({campaign:campaignFrom({hero:'sera',hard:true},4)}), unguarded)
})

test('executing an elite can never shorten the current regular stroke', () => {
  for (const attackSpeed of [1,100]) {
    const s = new CombatSim({primary:'katana', skills:['execution'], attackSpeed})
    s['spawnTimer'] = Infinity
    s.step(attack)
    const gap = Math.round(s.events.find(e => e.bladeStep === 1)!.bladePeriod!*60)
    s['spawnEnemy']('brute',1.25)
    const e = s.enemies.find(a => a.active)!
    Object.assign(e,{x:1.2,y:0,health:1})
    s.step({...attack,special:true})
    assert.ok(!e.active)
    assert.equal(s.player.specialCooldown,.38)
    for (let i=2;i<gap;i++) {
      s.step(attack)
      assert.ok(!s.events.some(a => a.bladeStep))
    }
    s.step(attack)
    assert.equal(s.events.find(a=>a.type==='attack')?.bladeStep,2)
  }
})

test('the weapon panel follows real contacts through a wrap, release and manual swap', () => {
  const s = new CombatSim({ primary:'katana',loadout:['katana','pistol'],skills:forms })
  s['spawnTimer'] = Infinity
  assert.equal(s.bladeIndex,0)
  assert.equal(s.bladeLabel,'7 CUTS')
  const labels:string[]=[]
  for (let i=0;i<350;i++) {
    s.step(attack)
    const ev=s.events.find(e => e.type==='attack')
    if (ev) {
      labels.push(s.bladeLabel)
      assert.equal(s.bladeIndex,ev.bladeStep)
      assert.equal(s.readiness,0)
    }
  }
  assert.deepEqual(labels,['OPEN','RETURN','RISE','CATCH','THRUST','SWEEP','CLEAVE'])
  s.step(attack)
  assert.equal(s.bladeIndex,1)
  for (let i=0;i<76;i++) s.step({...attack,attack:false})
  assert.equal(s.bladeIndex,0)
  assert.equal(s.readiness,1)
  s.step(attack)
  assert.equal(s.bladeIndex,1)
  s.step({...attack,attack:false,swap:true})
  assert.equal(s.bladeIndex,0)
})

test('single-stick targeting uses the real next arc and includes the edge of a large body', () => {
  const idle = {...attack,attack:false}
  function target(skills: CombatOptions['skills']) {
    const s = new CombatSim({primary:'katana',oneHand:true,skills})
    s['spawnTimer']=Infinity
    s['spawnEnemy']('grunt',1.7)
    const foe=s.enemies.find(e=>e.active)!
    Object.assign(foe,{x:2.4+foe.radius,y:0,health:1000,maxHealth:1000,held:20})
    return {s,foe}
  }
  const base=target([])
  base.s.step(idle)
  assert.equal(base.s.bladeIndex,0)
  const long=target(['reachblade'])
  long.s.step(idle)
  assert.equal(long.s.bladeIndex,1)
  assert.ok(long.foe.health<1000)
  const {s,foe}=target(forms)
  for(let i=0;i<220 && s.bladeIndex<4;i++) {
    Object.assign(foe,{x:s.player.x+1.6,y:s.player.y,knockX:0,knockY:0})
    s.step(idle)
  }
  assert.equal(s.bladeIndex,4)
  const hp=foe.health
  for(let i=0;i<70 && s.bladeIndex<5;i++) {
    Object.assign(foe,{x:s.player.x+3.3,y:s.player.y,knockX:0,knockY:0})
    s.step(idle)
  }
  assert.equal(s.bladeIndex,5)
  assert.ok(foe.health<hp)
})

test('one hand can recover a dry gun while the target remains beyond sword reach', () => {
  const s = new CombatSim({primary:'pistol',loadout:['pistol','katana'],oneHand:true})
  s.player.reserve=s.player.magazine=s['reserves'].pistol=s['magazines'].pistol=0
  s['attack']()
  s['spawnTimer']=Infinity
  s['spawnEnemy']('grunt',6)
  const foe=s.enemies.find(e=>e.active)!
  Object.assign(foe,{x:7,y:0,held:20})
  s['refillAmmo'](.5)
  for(let i=0;i<60;i++)s.step({...attack,working:true})
  assert.equal(s.currentWeapon,'katana')
  s.step({...attack,attack:false})
  assert.equal(s.currentWeapon,'pistol')
  assert.ok(s.player.reloadTimer>0)
})
