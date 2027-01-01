import test from 'node:test'
import assert from 'node:assert/strict'
import { Scene } from 'three'
import { Actors } from '../src/actors.ts'
import { audioClips } from '../src/audioIndex.ts'
import { SPECIES } from '../src/bestiary.ts'
import { cardType } from '../src/cardPortrait.ts'
import { CombatSim, STARTER_CARDS } from '../src/combat.ts'
import { planDemise } from '../src/demise.ts'
import { armElements, earnedArms, fieldArms, isFieldTerrain, openArms, type FieldArm } from '../src/fieldArms.ts'
import { glyph } from '../src/icons.ts'
import { contactWeight } from '../src/impactSound.ts'
import { STARTER_IDS } from '../src/progression.ts'
import { reaction } from '../src/reaction.ts'
import { lootIcon } from '../src/rewards.ts'
import { combatSound } from '../src/sound.ts'

function arena(id: FieldArm, rank = 1, tuned = 0, form = false) {
  const run = new CombatSim({
    seed: 63,
    expedition: true,
    profileLevel: 4,
    autoPowers: { [id]: rank },
    tuning: { [id]: tuned },
  })
  if (form) run['allocations'][id] = { form: true, force: 0, tempo: 0 }
  run.tick = 120
  return run
}
function target(run: CombatSim, x: number, y = 0, health = 5000) {
  run['spawnEnemy']('grunt', 2)
  const foe = run['activeEnemies'].at(-1)!
  Object.assign(foe, { x, y, health, maxHealth: 5000, radius: 0.3 })
  return foe
}
function advance(run: CombatSim, frames: number) {
  for (let i = 0; i < frames; i++) {
    run['updatePowers']()
    run.tick++
  }
  return run.events.filter((e) => e.type === 'hit')
}
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-5, a + ' vs ' + b)

test('two cards start in the first pool, ten use deeds, each owns six upgrade paths', () => {
  const run = new CombatSim({ expedition: true, seed: 53, profileLevel: 1 })
  const ids = run['deck']().powers.map((c) => c.id)
  for (const { id } of openArms) {
    assert.ok(ids.includes(id), id)
    assert.ok(STARTER_IDS.some((k) => k === id) && STARTER_CARDS.some((c) => c.id === id))
  }
  for (const { id } of earnedArms) assert.ok(!ids.includes(id), id)
  assert.equal(openArms.length, 2)
  assert.equal(earnedArms.length, 10)
  for (const card of fieldArms) {
    const { id } = card
    assert.equal(cardType(card), isFieldTerrain(id) ? 'environment' : 'auto')
    assert.notEqual(glyph(id), glyph('unknown'))
    assert.notEqual(lootIcon(id), lootIcon('unknown'))
    const paths = run.optionsFor({ ...card, level: 1, nextLevel: 2 }, true)
    assert.deepEqual(paths.map((p) => p.id).sort(), ['cycle', 'echo', 'focus', 'hunt', 'signature', 'technique'])
    for (const path of paths.filter((p) => ['echo', 'signature', 'technique'].includes(p.id)))
      assert.equal(path.icon, id)
  }
})

test('all eight ranks, circuit bonuses, cast timing and reported damage use the same profile', () => {
  const cues = new Set<string>()
  for (const { id } of fieldArms) {
    let previous = 0
    for (let rank = 1; rank <= 8; rank++) {
      const run = arena(id, rank)
      const preview = run['tabletPower'](id)
      assert.ok(preview.damage > previous, id)
      previous = preview.damage
      advance(run, 2)
      assert.equal(run.fieldStrikes.active.length, 0)
      target(run, 2)
      const hits = advance(run, 60)
      const casts = run.events.filter((e) => e.type === 'power' && e.powerPhase === 'cast')
      assert.equal(casts.length, 1, id)
      const cue = combatSound(casts[0])
      assert.ok(cue && audioClips.includes(cue), id)
      cues.add(cue)
      assert.ok(hits.length && hits.every((e) => e.powerId === id && contactWeight(e) > 0), id)
      if (id === 'ramshead') assert.ok(hits[0].power > previous && hits[0].power <= previous * 1.5)
      else near(hits[0].power, previous)
      assert.equal(preview.interval, Number((run['powerWait'][id] / 60).toFixed(2)) + ' s')
      if (rank !== 1 && rank !== 8) continue
      const tuned = arena(id, rank, 2)
      target(tuned, 2)
      near(advance(tuned, 60)[0].power, hits[0].power * 1.16)
    }
  }
  assert.equal(cues.size, fieldArms.length)
})

test('knife volleys split targets, pierced bodies are struck in entry order, no shotgun exploit', () => {
  const run = arena('knifeflight', 4)
  run['pathRanks'].knifeflight = { signature: 1, technique: 1 }
  const back = target(run, 2.38),
    front = target(run, 2)
  const right = target(run, 0, 3),
    left = target(run, 0, -3)
  advance(run, 1)
  assert.equal(run.fieldStrikes.active.length, 4)
  const hits = advance(run, 32)
  assert.deepEqual(hits.map((e) => e.targetId).slice(0, 2), [front.id, back.id])
  assert.deepEqual(new Set(hits.map((e) => e.targetId)), new Set([left.id, right.id, front.id, back.id]))
  assert.ok(hits.every((e) => e.edge === 'knife'))
  assert.equal(hits.length, 4)
})

test('the whip reaches across a moving arc with tip damage and one weaker backhand', () => {
  const run = arena('stormlash', 4, 0, true)
  run['pathRanks'].stormlash = { echo: 1 }
  const base = target(run, 1),
    tip = target(run, 4.2),
    behind = target(run, -1.7)
  const hits = advance(run, 26)
  const first = hits.filter((e) => e.targetId === base.id),
    last = hits.filter((e) => e.targetId === tip.id)
  assert.equal(first.length, 2)
  assert.equal(last.length, 2)
  near(last[0].power, first[0].power * 1.45)
  near(last[1].power, last[0].power * 0.45)
  assert.equal(behind.health, 5000)
  assert.ok(tip.held > 0)
})

test('a short fuse bounces and leaves a delayed second blast, an axe reaches along its cut only', () => {
  const run = arena('fusepot', 4, 0, true)
  run['pathRanks'].fusepot = { technique: 1 }
  const foe = target(run, 4)
  advance(run, 15)
  const shot = run.fieldStrikes.active[0]
  near(shot.z, 0.14)
  advance(run, 1)
  assert.ok(shot.z > 0.14)
  assert.equal(advance(run, 4).length, 0)
  assert.equal(advance(run, 1).length, 1)
  assert.ok(foe.knockX > 0)
  const blasts = advance(run, 11)
  assert.equal(blasts.length, 2)
  near(blasts[1].power, blasts[0].power * 0.4)
  const axe = arena('skyaxe', 4, 0, true)
  const first = target(axe, 4),
    rear = target(axe, 1),
    past = target(axe, 6),
    outside = target(axe, 4, 2.8)
  assert.equal(advance(axe, 28).length, 0)
  const hits = advance(axe, 1)
  assert.deepEqual(new Set(hits.map((e) => e.targetId)), new Set([first.id, rear.id, past.id]))
  assert.equal(outside.health, 5000)
  assert.ok(hits.every((e) => e.edge === 'sweep'))
})

test('arrows retarget between releases, charging horns accelerate, and the second note chills', () => {
  const bow = arena('ghostbow')
  const first = target(bow, 2),
    second = target(bow, 0, 3, 2000)
  assert.equal(advance(bow, 7)[0].targetId, first.id)
  second.health = 7000
  assert.deepEqual(
    advance(bow, 22).map((e) => e.targetId),
    [first.id, second.id],
  )
  const ram = arena('ramshead')
  const nearFoe = target(ram, 1),
    far = target(ram, 5)
  far.kind = 'brute'
  const blows = advance(ram, 28)
  assert.ok(blows[1].power > blows[0].power)
  assert.ok(nearFoe.knockX > far.knockX)
  const harp = arena('glassharp')
  const listener = target(harp, 2)
  const notes = advance(harp, 55)
  assert.equal(notes.length, 2)
  near(notes[1].power, notes[0].power * 0.55)
  assert.ok(listener.chill >= 0.78)
})

test('stone footprints overlap once, whirlwinds spare heavy footing and a hive rejects recycled bodies', () => {
  const rain = arena('stonehail')
  target(rain, 2)
  const middle = target(rain, 2, 0.9)
  const hits = advance(rain, 48)
  assert.equal(hits.filter((e) => e.targetId === middle.id).length, 1)
  const wind = arena('dustdevil', 4, 0, true)
  const light = target(wind, 2, 0.7),
    heavy = target(wind, 2)
  heavy.kind = 'brute'
  advance(wind, 15)
  assert.ok(light.knockY < 0)
  assert.equal(heavy.knockY, 0)
  const hive = arena('waspnest')
  const centre = target(hive, 2),
    reused = target(hive, 2, 1.3)
  advance(hive, 1)
  reused.generation++
  assert.deepEqual(
    advance(hive, 26).map((e) => e.targetId),
    [centre.id],
  )
  assert.equal(centre.statusElement, 'poison')
  assert.equal(reused.health, 5000)
})

test('each field weapon uses a distinct impulse and varied fatal motion independent of the held weapon', () => {
  const impulses = new Set<string>()
  for (const { id } of fieldArms) {
    const event = {
      type: 'kill',
      weapon: 'pistol',
      powerId: id,
      enemyKind: 'grunt',
      zone: 'core',
      x: 0,
      y: 0,
      z: 0,
      power: 25,
      dx: 1,
      dy: 0,
      element: armElements[id],
    } as const
    impulses.add(JSON.stringify(reaction(event)))
    const names = new Set<string>()
    for (let i = 1; i < 30; i++) {
      const sample = { ...event, targetId: i }
      const plan = planDemise(sample, SPECIES.lizard, i, 1)
      names.add(plan.name)
      assert.deepEqual(plan, planDemise({ ...sample, weapon: 'katana' }, SPECIES.lizard, i, 1))
    }
    assert.ok(names.size >= 2, id)
  }
  assert.equal(impulses.size, fieldArms.length)
})

test('new strokes share active mesh queues and release all flights and prey when a passage starts', () => {
  const scene = new Scene()
  const actors = new Actors(scene)
  try {
    const count = scene.children.length
    for (const [id, mesh] of Object.entries(actors['armModels'])) {
      const shape = mesh.geometry
      const vertices = shape.getAttribute('position').count
      assert.ok(vertices > 0 && vertices <= 3000, id + ' fits a 1,000-triangle mobile budget')
      for (const key of ['position', 'normal', 'aTint', 'aLit']) {
        const attribute = shape.getAttribute(key)
        assert.equal(attribute.count, vertices, id + ' ' + key)
        assert.ok(attribute.array.every(Number.isFinite), id + ' ' + key)
      }
    }
    for (const { id } of fieldArms) {
      const run = arena(id, 5, 3, true)
      target(run, 3)
      target(run, 4, 1)
      advance(run, id === 'waspnest' ? 12 : 4)
      assert.ok(run.fieldStrikes.active.length, id)
      for (const b of actors['batches']) b.count = 0
      actors['drawFieldArms'](run)
      assert.ok(
        actors['batches'].some((b) => b.count > 0),
        id,
      )
      for (const b of actors['batches'])
        for (let i = 0; i < 16 * b.count; i++) assert.ok(Number.isFinite(b.instanceMatrix.array[i]), id)
      run['clearForms']()
      assert.equal(run.fieldStrikes.active.length, 0)
      assert.equal(scene.children.length, count)
    }
  } finally {
    actors.dispose()
  }
})

test('a moving whip follows Liv but thrown blades stay on their original trajectory', () => {
  const whip = arena('stormlash', 5, 0, true)
  const knives = arena('knifeflight', 4)
  for (const run of [whip, knives]) {
    target(run, 4)
    advance(run, 1)
    run.player.x = 0.47
    run.player.y = -0.83
    advance(run, 3)
  }
  const cord = whip.fieldStrikes.active[0]
  near(cord.ox, whip.player.x)
  near(cord.oy, whip.player.y)
  near(Math.hypot(cord.x - cord.ox, cord.y - cord.oy), cord.p.reach)
  const knife = knives.fieldStrikes.active[0]
  near(knife.ox, 0)
  near(knife.y, 0)
  assert.ok(knife.x > 1)
})

test('the first valid contact can change the sector without carrying attacks or claiming the next body', () => {
  for (const { id } of fieldArms) {
    const run = arena(id, 6, 0, true)
    target(run, 1.8)
    target(run, 2, 0.19)
    const ground = run['ground']
    let hits = 0
    ground.strike = () => {
      hits++
      run['clearForms']()
      run.status = 'victory'
    }
    advance(run, 1)
    for (let t = 0; t < 60 && ground.live; t++) run.fieldStrikes.step(ground)
    assert.equal(hits, 1, id)
    assert.equal(run.fieldStrikes.active.length, 0, id)
    assert.ok(
      run.fieldStrikes['free'].every((f) => !f.prey),
      id,
    )
  }
})

test('Storm Heron banks back along one flight lane. Salt Spires claim shared targets only once',()=>{
  for (const form of [false,true]) {
    const bird=arena('stormheron',1,0,form)
    const strongest=target(bird,4,0,6000)
    const missed=target(bird,0,2)
    const crossed=target(bird,2)
    const hits=advance(bird,55)
    assert.deepEqual(hits.map(e=>e.targetId),[crossed.id,strongest.id,strongest.id,crossed.id])
    assert.equal(missed.health,5000)
    near(hits[2].power,hits[1].power*(form?.8:.45))
    assert.ok(hits[0].dx>0 && hits[3].dx<0)
    const salt=arena('saltspire',1,0,form)
    const centre=target(salt,2)
    const outside=target(salt,2,1.37)
    const spikeHits=advance(salt,55)
    assert.deepEqual(spikeHits.map(e=>e.targetId),[centre.id,outside.id])
    near(centre.held,form?.95:.45)
    assert.equal(salt.fieldStrikes.active.length,0)
  }
})
