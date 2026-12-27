import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BREEDS, SPECIES, arrival, nextBreed } from '../src/bestiary.ts'
import { CombatSim } from '../src/combat.ts'
import { strikePose } from '../src/characterMotion.ts'
import { Pose } from '../src/motion.ts'
import { restoreStudies } from '../src/attackStudies.ts'
import { GuardPractice } from '../src/guardPractice.ts'
import { yardBook } from '../src/yardBook.ts'
import { Progression } from '../src/progression.ts'
import { journalText } from '../src/fieldJournal.ts'

const breeds = ['lizard', 'draconian'] as const
const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const campaign = () => new CombatSim({ route: true, stage: 2, expedition: true, seed: 12, profileLevel: 4, maxHealth: 900 })

test('stage two discovers the scout and the draconian in the last two bits without losing old sightings', () => {
  const sim = campaign()
  assert.deepEqual(BREEDS.slice(30), breeds)
  let seen = (1 << 30) - 1
  sim['met'] = seen
  for (const id of breeds) {
    const time = SPECIES[id].from
    for (const other of [1,3,4]) assert.equal(arrival(id,other),Infinity)
    assert.notEqual(nextBreed(time-.01,2,seen,.5),id)
    assert.equal(nextBreed(time,2,seen,.5),id)
    sim.tick = Math.ceil(60*time)
    assert.ok(sim['unleash']())
    assert.equal(sim.enemies.filter(e => e.active && e.breed === id).length,1)
    assert.equal(sim.events.filter(e => e.type === 'warning' && e.breed === id).length,1)
    seen |= 1 << BREEDS.indexOf(id)
    assert.equal(sim['met'],seen)
  }
  assert.equal(sim['met'],-1)
  assert.equal(nextBreed(90,2,sim['met'],0),'bones', 'a seen draconian does not force another debut')
  assert.equal(nextBreed(90,2,sim['met'],.99999),'draconian', 'it is still in the weighted pool')
})

function encounter(id: typeof breeds[number], distance: number) {
  const sim = campaign()
  sim['spawnTimer'] = 1e6
  assert.ok(sim['spawnEnemy'](SPECIES[id].kind,distance,0,id))
  const enemy = sim.enemies.find(e => e.active && e.breed === id)!
  Object.assign(enemy,{ x:sim.player.x+distance, y:sim.player.y, attackTimer:0 })
  sim.step(idle)
  const strike = SPECIES[id].strikes[enemy.strike!]
  assert.equal(enemy.telegraph,strike.windup)
  return { sim, enemy, strike }
}

test('the fire breath locks before release and all five fire lanes end on the warning', () => {
  const { sim, enemy, strike } = encounter('draconian',4.5)
  assert.equal(strike.shape,'volley')
  for (let t=0; t<Math.ceil(strike.windup*60); t++) {
    if (t===Math.floor((strike.windup-.2)*60)) sim.player.y += 4
    assert.ok(!sim.projectiles.some(q => q.active && !q.friendly))
    sim.step(idle)
  }
  const fire = sim.projectiles.filter(q => q.active && !q.friendly)
  assert.equal(fire.length,5)
  const bearings = fire.map(q => Math.atan2(-q.vy,-q.vx)).sort((a,b) => a-b)
  for (const [index,shot] of fire.entries()) {
    assert.equal(shot.element,'fire')
    assert.ok(Math.abs(bearings[index]-(index-2)*strike.width)<1e-6)
    const end = Math.hypot(shot.x-enemy.x+shot.vx*shot.life,shot.y-enemy.y+shot.vy*shot.life)+shot.radius
    assert.ok(Math.abs(end-strike.reach)<1e-6)
  }
  for (let t=0; t<75; t++) sim.step(idle)
  assert.equal(sim.player.health,sim.player.maxHealth)
  assert.ok(fire.every(q => !q.active))
})

test('the low dash crosses the lane once, while both close cuts stay planted', () => {
  for (const [id, distance, clip] of [['lizard',3.3,'pounce'],['lizard',1.4,'cut'],['draconian',1.8,'swing']] as const) {
    const { sim, enemy, strike } = encounter(id,distance)
    assert.equal(strike.clip,clip)
    let high = 0, hits = 0
    for (let t=0; t<Math.ceil((strike.windup+strike.recovery)*60)+1; t++) {
      const hp = sim.player.health
      sim.step(idle)
      high = Math.max(high,enemy.z)
      if (sim.player.health < hp) hits++
    }
    assert.equal(hits,1)
    assert.equal(enemy.strike,undefined)
    assert.equal(enemy.z,0)
    if (clip === 'pounce') {
      assert.ok(high > .16 && high < .3)
      assert.ok(enemy.x < sim.player.x)
    } else assert.equal(high,0)
  }
})

test('a dash commits to the exact end of the painted lane, even between ticks', () => {
  const { sim, enemy, strike } = encounter('lizard',3.3)
  const origin = enemy.x
  for (let frame=0; frame<Math.ceil(strike.windup*60); frame++) {
    if (frame === 25) sim.player.y += 4
    sim.step(idle)
  }
  assert.ok(Math.abs(origin-enemy.x-enemy.strikeReach!) < 1e-6)
  assert.equal(sim.player.health,sim.player.maxHealth)
})

test('all four strikes have different windups and contact poses, then release cleanly on either side', () => {
  for (const mirror of [false,true]) {
    const poses = new Set<string>()
    for (const id of breeds) for (const {clip} of SPECIES[id].strikes) {
      for (const at of [.6,1,1.44]) {
        const pose = new Pose()
        strikePose(pose,id,clip,at,1,mirror,1)
        assert.ok(pose.q.every(Number.isFinite))
        if (at > 1) assert.deepEqual(pose.q,new Pose().q)
        else poses.add(JSON.stringify(pose.q))
      }
    }
    assert.equal(poses.size,8)
  }
})

test('the Codex waits for stage two, and Sera keeps each earned melee study distinct', () => {
  const profile = new Progression()
  assert.doesNotMatch(journalText('Codex',profile),/Frill Scout|Draconian/)
  profile.finishRun({ id:'tepe', stage:1, outcome:'victory', xp:0 })
  for (const id of breeds) assert.ok(journalText('Codex',profile).includes(SPECIES[id].hint))
  assert.doesNotMatch(yardBook(profile.state.studies,undefined,false),/data-sketch=/)
  const pages = restoreStudies(breeds.flatMap(breed => SPECIES[breed].strikes.map((_,strike) =>
    ({ move: {type:'strike',breed,strike}, falls:3 }))))
  // Breath is a projectile. Its drill uses the specific fire lane that hit Liv.
  assert.equal(pages.length,3)
  const sketches = new Set<string>()
  for (const page of pages) {
    const sheet = yardBook([page],undefined,false)
    assert.match(sheet,/Low dash|Hook cut|Claw sweep/)
    sketches.add(sheet.match(/<svg.*?<\/svg>/s)![0])
    const practice = new GuardPractice(page.move)
    practice.start()
    for (let frame=0; frame<180 && !practice.result; frame++) {
      if (practice.timing === 'Parry now') practice.guard()
      practice.advance(1/60,() => {})
    }
    assert.equal(practice.result,'parry')
  }
  assert.equal(sketches.size,3)
})
