import assert from 'node:assert/strict'
import test from 'node:test'
import { ARMS, CombatSim, type CombatOptions } from '../src/combat.ts'
import { isAction } from '../src/fieldActions.ts'
import { heroKit, heroSheet } from '../src/heroKit.ts'
import { Progression, normalizeSave } from '../src/progression.ts'
import { MAX_RANK, pathsFor } from '../src/refinement.ts'
import { bladeCount, bladePassed, REAP_TICKS, reapPassed, reapProgress } from '../src/steel.ts'
import { bladeGeometry, scytheGeometry } from '../src/steelView.ts'

const idle = { moveX: 0, moveY: 0, aimX: 0, aimY: -1, attack: false }
const TURN = Math.PI * 2
function quiet(options: CombatOptions = {}) {
  const sim = new CombatSim({ expedition: true, profileLevel: 6, seed: 5, ...options })
  sim.step(idle)
  for (const e of [...sim['activeEnemies']]) sim['releaseEnemy'](e)
  sim['spawnTimer'] = 1e9
  return sim
}
function foe(sim: CombatSim, x: number, y: number, health = 1000) {
  sim['spawnEnemy']('grunt', 4)
  const e = sim['activeEnemies'].at(-1)!
  Object.assign(e, { x, y, health, maxHealth: health, attackTimer: 99 })
  return e
}

test('a blade meets every bearing once per turn for each blade, whatever the step', () => {
  for (const count of [2, 3, 5, 8])
    for (const bearing of [-3.1, -0.4, 0, 1.2, 3.1]) {
      let hits = 0,
        angle = 0.31
      const steps = 64
      for (let i = 0; i < steps; i++) {
        hits += Number(bladePassed(bearing, angle, TURN / steps, count))
        angle = (angle + TURN / steps) % TURN
      }
      assert.equal(hits, count)
    }
  assert.deepEqual(
    [1, 3, 6, 8].map((r) => bladeCount(r)),
    [2, 3, 4, 5],
  )
  assert.equal(bladeCount(8, 9), 8)
})

test('the scythe passes each bearing inside its sweep once, in both directions, and nothing outside', () => {
  for (const span of [4.1, -4.1, TURN, -TURN])
    for (const share of [0.02, 0.4, 0.97, 1.2]) {
      const from = 2.2
      const bearing = from + span * share
      let hits = 0
      for (let t = 1; t <= REAP_TICKS; t++)
        hits += Number(
          reapPassed(bearing, from, span, reapProgress(t - 1), reapProgress(t) + (t === REAP_TICKS ? 1e-6 : 0)),
        )
      // Past a full circle the bearing is simply an earlier one.
      assert.equal(hits, share <= 1 || Math.abs(span) === TURN ? 1 : 0, span + ' ' + share)
    }
})

test('Spinning Blades cut on the ring, spare what stands beyond it, and rest between turns', () => {
  const sim = quiet({ autoPowers: { blades: 3 } })
  sim['nextPowerTick'].blades = 0
  const near = foe(sim, 2.3, 0)
  const far = foe(sim, 9, 0)
  let cuts = 0,
    resting = 0
  for (let i = 0; i < 600; i++) {
    Object.assign(near, { x: 2.3, y: 0, knockX: 0, knockY: 0, health: 1000 })
    Object.assign(far, { x: 9, y: 0, health: 1000 })
    sim.player.health = sim.player.maxHealth
    sim.step(idle)
    cuts += sim.events.filter((e) => e.type === 'hit' && e.powerId === 'blades' && e.targetId === near.id).length
    assert.ok(!sim.events.some((e) => e.powerId === 'blades' && e.targetId === far.id))
    resting += Number(sim.tick >= sim.blades.until)
  }
  assert.equal(sim.blades.count, 3)
  assert.ok(cuts >= 10 && cuts < 32, String(cuts))
  assert.ok(resting > 60)
})

test('at full rank the blades never rest, and new cards reshape the ring at once', () => {
  const sim = quiet({ autoPowers: { blades: MAX_RANK } })
  sim['nextPowerTick'].blades = 0
  foe(sim, 3, 0)
  for (let i = 0; i < 900; i++) sim.step(idle)
  assert.ok(sim.tick < sim.blades.until)
  const { radius, count } = sim.blades
  sim.cardLevels.span = 3
  sim.cardLevels.split = 1
  sim.step(idle)
  assert.ok(sim.blades.radius > radius)
  assert.equal(sim.blades.count, count + 1)
})

test('the scythe reaps a circle of foes once each and finishes the weak, never a Warden', () => {
  const sim = quiet({ autoPowers: { scythe: 1 } })
  sim['nextPowerTick'].scythe = 0
  const ring = [0, 0.8, -0.8].map((a) => foe(sim, Math.cos(a) * 2, Math.sin(a) * 2))
  const weak = foe(sim, 2.4, 0.2, 1000)
  weak.health = 100
  const hits = new Map<number, number>()
  let killed = false
  for (let i = 0; i < 40; i++) {
    sim.step(idle)
    for (const e of sim.events) {
      if (e.powerId !== 'scythe') continue
      if (e.type === 'hit') hits.set(e.targetId!, (hits.get(e.targetId!) ?? 0) + 1)
      if (e.type === 'kill') killed ||= e.targetId === weak.id
    }
  }
  assert.ok(killed)
  for (const e of ring) assert.equal(hits.get(e.id), 1)
})

test('Ghost Step dodges about as often as it says and never twice in one breath', () => {
  const sim = quiet()
  sim.cardLevels.dodge = 8
  assert.ok(Math.abs(sim.dodgeChance - 0.225) < 1e-9)
  let dodged = 0
  const tries = 4000
  for (let i = 0; i < tries; i++) {
    sim.player.invulnerable = 0
    sim.player.health = sim.player.maxHealth
    sim.events.length = 0
    sim['hurt'](4, false, 'grunt', 1, 0)
    if (sim.events.some((e) => e.type === 'sidestep')) {
      dodged++
      assert.equal(sim.player.health, sim.player.maxHealth)
      assert.ok(sim.player.invulnerable > 0.3)
      sim['hurt'](4, false, 'grunt', 1, 0)
      assert.equal(sim.player.health, sim.player.maxHealth)
    }
  }
  assert.ok(Math.abs(dodged / tries - 0.225) < 0.03, String(dodged / tries))
  assert.equal(new CombatSim({ evasion: 99 }).dodgeChance, 0.12)
})

test('a run without the new cards keeps its random stream, health loss and reach', () => {
  const sim = quiet()
  assert.equal(sim.dodgeChance, 0)
  assert.equal(sim.area, 1)
  assert.equal(sim.affliction, 1)
  const before = sim['scatter'].toString()
  sim.player.invulnerable = 0
  sim['hurt'](4, false, 'grunt', 1, 0)
  assert.equal(sim['scatter'].toString(), before)
  assert.equal(sim.dodges, 0)
})

test('wounds drain what the hit left open, faster at first, and can finish a foe', () => {
  const sim = quiet({ starter: 'pistol', unlockedManuals: ['pistol'] })
  sim['pathRanks'].katana = { bleed: 2 }
  const e = foe(sim, 1, 0)
  sim['hit'](e, 50, 'katana', 'physical', 1, 0, 'core', 'katana')
  const open = e.wound!
  assert.ok(open > 25 && open < 40, String(open))
  const after = e.health
  sim.step(idle)
  const first = after - e.health
  for (let i = 0; i < 59; i++) sim.step(idle)
  const second = e.health
  sim.step(idle)
  assert.ok(first > second - e.health)
  for (let i = 0; i < 400; i++) {
    sim.player.health = sim.player.maxHealth
    if (sim.status !== 'active') break
    sim.step(idle)
  }
  assert.ok(!e.wound)
  const weak = foe(sim, 1.2, 0)
  weak.health = 4
  weak.wound = 30
  weak.woundWeapon = 'katana'
  let source: string | undefined
  for (let i = 0; i < 60 && !source; i++) {
    sim.step(idle)
    source = sim.events.find((v) => v.type === 'kill' && v.targetId === weak.id)?.source
  }
  assert.equal(source, 'bleed')
  // The slot is clean for the next foe.
  assert.equal(foe(sim, 5, 5).wound, 0)
})

test('expeditions start with two slots of each kind and the Memory Weave opens three, four and four', () => {
  const fresh = new CombatSim({ expedition: true, profileLevel: 1 })
  assert.deepEqual([fresh.manualSlots, fresh.automaticSlots, fresh.passiveSlots], [2, 2, 2])
  const full = new CombatSim({
    expedition: true,
    profileLevel: 30,
    skills: ['harness', 'sling', 'relay', 'duplex', 'trinity', 'array'],
  })
  assert.deepEqual([full.manualSlots, full.automaticSlots, full.passiveSlots], [3, 4, 4])
})

test('with every passive slot taken only owned passives are offered', () => {
  const sim = quiet({ skills: ['quick'] })
  sim.cardLevels.edge = 1
  sim.cardLevels.stride = 1
  assert.equal(sim.passives, 2)
  const actions = new Set<string>()
  for (let i = 0; i < 80; i++) {
    sim['drawCards'](true)
    for (const c of sim.cardChoices) {
      if (isAction(c.id)) actions.add(c.id)
      else if (c.kind === 'stat' || c.kind === 'weapon') assert.ok(c.level || c.id === 'overdrive', c.id)
    }
  }
  assert.deepEqual([...actions], ['earthdrum'])
})

test('manual weapons can grow open wounds, and each its own way through or into a foe', () => {
  const offered = (id: string) => {
    const seen = new Set<string>()
    for (let seed = 0; seed < 300; seed++)
      for (const p of pathsFor(
        { id, title: id, description: '', rarity: 'Rare', kind: 'manual', level: 2, nextLevel: 3 },
        seed,
        {},
      ))
        seen.add(p.id)
    return seen
  }
  assert.ok(offered('katana').has('lunge') && offered('katana').has('bleed') && !offered('katana').has('through'))
  assert.ok(offered('shotgun').has('slide') && offered('shotgun').has('through'))
  assert.ok(offered('rifle').has('through') && !offered('rifle').has('slide'))
  assert.ok(!offered('rocket').has('through') && offered('rocket').has('bleed'))
})

test('In and out makes each body passed raise the next hit', () => {
  const sim = quiet({ starter: 'rifle', unlockedManuals: ['rifle'] })
  sim['pathRanks'].rifle = { through: 2 }
  const line = [3, 4.2, 5.4].map((x) => foe(sim, x, 0))
  sim['fireFriendly'](0, 20, 'rifle', 'physical')
  const shot = sim['activeProjectiles'].find((p) => p.friendly)!
  Object.assign(shot, { x: 0.5, y: 0, vx: 26, vy: 0 })
  const damage: number[] = []
  for (let i = 0; i < 40; i++) {
    for (const e of line) e.y = 0
    sim.step(idle)
    for (const e of sim.events) if (e.type === 'hit' && e.weapon === 'rifle') damage.push(shot.damage)
  }
  assert.ok(damage.length >= 3)
  assert.ok(damage[1]! > damage[0]! * 0.99)
})

test('a cut carries Liv the last stride forward, but never when she backs away', () => {
  const reach = (moveX: number) => {
    const sim = quiet()
    const e = foe(sim, 2.75, 0)
    sim.player.x = 0
    let hit = false
    for (let i = 0; i < 12; i++) {
      Object.assign(e, { x: 2.75, y: 0 })
      sim.step({ ...idle, moveX, aimX: 1, aimY: 0, attack: i > 5 })
      hit ||= sim.events.some((v) => v.type === 'hit' && v.targetId === e.id)
    }
    return { hit, x: sim.player.x }
  }
  assert.ok(reach(0).x > 0.15)
  assert.ok(reach(-1).x < 0)
})

test('the new attributes reach the fight, the profile page and old saves', () => {
  assert.equal(normalizeSave({ hero: { attributes: { strength: 3 } } }).hero.attributes.evasion, 0)
  const save = structuredClone(new Progression().state)
  save.hero.level = 30
  Object.assign(save.hero.attributes, { evasion: 5, area: 5, affliction: 5 })
  const profile = new Progression(save)
  const sim = new CombatSim({ ...heroKit(profile), seed: 1 })
  assert.ok(Math.abs(sim.dodgeChance - 0.04) < 1e-9)
  assert.ok(Math.abs(sim.area - 1.05) < 1e-9)
  assert.ok(Math.abs(sim.affliction - 1.15) < 1e-9)
  const labels = heroSheet(profile, 'Pistol').flatMap((g) => g.rows.map((r) => r.label))
  for (const label of ['Chance to dodge', 'Area of effect', 'Damage over time', 'Passive slots'])
    assert.ok(labels.includes(label), label)
})

test('the forged shapes are sound: finite, coloured and small enough for a phone', () => {
  for (const shape of [bladeGeometry(), scytheGeometry()]) {
    const at = shape.getAttribute('position')
    assert.ok(at.count > 200 && at.count < 4200, String(at.count))
    for (const v of at.array) assert.ok(Number.isFinite(v))
    assert.equal(shape.getAttribute('color').count, at.count)
    assert.equal(shape.getAttribute('normal').count, at.count)
  }
  assert.equal(ARMS.length, 2)
})
