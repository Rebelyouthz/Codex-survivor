import { Recoil, characterPose, collapsePose, releaseAccent, strikePose } from '../src/characterMotion.ts'
import { WEAPON_SPECS, type WeaponId } from '../src/combat.ts'
import { test } from 'node:test'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { CombatSim, type CombatEvent, type Enemy } from '../src/combat.ts'
import { BREEDS, SPECIES, STANDOFF, arrival, nextBreed, strikes, type Breed } from '../src/bestiary.ts'
import { LIMB, planDemise } from '../src/demise.ts'
import { MotionLibrary, Pose, Skeleton } from '../src/motion.ts'
import { NODES, Ragdoll, WHOLE } from '../src/ragdoll.ts'
import { HEADER, PALETTE_ROWS, PALETTE_WIDTH, uploadRows } from '../src/creatureShader.ts'
import { bakeCry, CRIES, cryFor } from '../src/voices.ts'
import { Foes } from '../src/foes.ts'
import { footfall, MANNERS, stance } from '../src/manners.ts'
import { fallStyle } from '../src/reaction.ts'

const idle = { moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack: false }
const media = (name: string) => new URL('../public/media/' + name, import.meta.url)
const library = () => {
  const file = readFileSync(media('bestiary.bin'))
  return new MotionLibrary(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer)
}
const shape = (breed: Breed) => {
  const file = readFileSync(media(breed + '.glb'))
  const json = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString()) as {
    scenes: { extras: { joints: number[][]; parents: number[]; fragments: { l: number; b: number }[] } }[]
  }
  return json.scenes[0].extras
}

function lair(breed: Breed, distance = 3, options = {}) {
  const s = new CombatSim({ route: true, expedition: true, profileLevel: 4, maxHealth: 900, seed: 12, ...options })
  s['spawnTimer'] = 1e6
  s['nextBeast'] = 1e6
  s['nextRift'] = 1e9
  s['spawnEnemy'](SPECIES[breed].kind, distance, 0, breed)
  const e = s.enemies.find((x) => x.active)!
  Object.assign(e, { x: s.player.x + distance, y: s.player.y, attackTimer: 0 })
  return { s, e }
}
const run = (s: CombatSim, seconds: number, each?: (e: CombatEvent) => void, input = idle, tick?: () => void) => {
  for (let i = 0; i < seconds * 60; i++) {
    s.step(input)
    s['spawnTimer'] = 1e6
    if (each) s.events.forEach(each)
    tick?.()
  }
}

test('every breed ships a body, a readable warning and an attack it can reach with', () => {
  const clips = library().clips
  for (const breed of BREEDS) {
    const species = SPECIES[breed]
    const body = shape(breed)
    assert.ok(statSync(media(breed + '.glb')).size < 1_000_000, breed + ' stays under a megabyte')
    assert.ok(body.fragments.length >= 24, breed + ' breaks into segments')
    for (let limb = 0; limb < 6; limb++)
      assert.ok(
        body.fragments.some((f) => f.l === limb),
        breed + ' limb ' + limb,
      )
    assert.ok(clips[species.walk], breed + ' walks')
    assert.ok(species.hint.length < 40)
    assert.ok(STANDOFF[breed] <= 9)
    for (const s of species.strikes) {
      assert.ok(clips[s.clip], breed + ' ' + s.clip)
      assert.ok(s.windup >= 0.4, breed + ' gives the hero time to react')
      if (s.shape === 'leap') assert.ok(s.windup >= 0.8, 'a leap spends its last third in the air')
    }
  }
})

test('a run introduces every breed once, in order, before it repeats itself', () => {
  for (const stage of [1, 2, 3, 4]) {
    let met = 0
    const order: Breed[] = []
    for (let t = 0; t < 400; t += 4) {
      const breed = nextBreed(t, stage, met, 0.99)
      if (!breed) continue
      assert.ok(t >= arrival(breed, stage))
      if (!order.includes(breed)) order.push(breed)
      met |= 1 << BREEDS.indexOf(breed)
    }
    assert.deepEqual([...order].sort(), BREEDS.filter((b) => SPECIES[b].weight && (!SPECIES[b].native || SPECIES[b].stage === stage)).sort())
    for (let i = 1; i < order.length; i++) assert.ok(arrival(order[i], stage) >= arrival(order[i - 1], stage))
  }
  assert.equal(nextBreed(3, 1, 0, 0.5), undefined)
})

test('the painted shape is the shape that hits', () => {
  const at = (s: Parameters<typeof strikes>[0], x: number, y: number) => strikes(s, x, y, 1, 0, 0.3)
  const [slam, claw] = SPECIES.wendigo.strikes
  assert.ok(at(slam, slam.reach, 0))
  assert.ok(!at(slam, -1, 0), 'a slam in front never reaches behind')
  assert.ok(at(claw, claw.reach, 0) && !at(claw, claw.reach + 0.5, 0) && !at(claw, -1, 0))
  const [scythe] = SPECIES.mantid.strikes
  assert.ok(at(scythe, 3.4, 0.3) && !at(scythe, 3, 1.1))
})

for (const breed of BREEDS)
  test(SPECIES[breed].name + ' warns, strikes, recovers and can be sidestepped', () => {
    const near = Math.min(SPECIES[breed].strikes[0].range, breed === 'grey' ? 5 : 3)
    const { s, e } = lair(breed, near)
    let struck = 0,
      warned = 0
    run(
      s,
      5,
      (event) => {
        if (event.type === 'attack' && event.weapon === 'enemy') {
          struck++
          assert.equal(event.breed, breed)
          assert.ok(event.strike)
        }
      },
      idle,
      () => {
        if (e.telegraph > 0) warned++
      },
    )
    assert.ok(struck > 0, 'attacks')
    assert.ok(warned > 20, 'after a visible warning')
    assert.ok(s.player.health < s.player.maxHealth, 'and hurts someone who stands still')
    // The aim locks before the blow: leaving the painted area in time is always enough.
    const second = lair(breed, near)
    for (let i = 0; i < 60 && second.e.strike === undefined; i++) second.s.step(idle)
    const plan = SPECIES[breed].strikes[second.e.strike!]
    while ((second.e.strikeTime ?? 0) < plan.windup - (plan.shape === 'leap' ? 0.4 : 0.16)) second.s.step(idle)
    second.s.player.y += 4
    second.s.player.x += second.e.x > 0 ? -1 : 1
    const before = second.s.player.health
    run(second.s, 0.35)
    assert.equal(second.s.player.health, before)
  })

test('a parry stops the blow and leaves the attacker reeling', () => {
  const { s, e } = lair('werewolf', 1.6, { skills: ['block'] })
  run(s, 3, undefined, { ...idle, block: true } as typeof idle)
  assert.ok(e.strike !== undefined || e.attackTimer >= 0)
  const second = lair('skeleton', 1.6)
  second.s['maul'](second.e, SPECIES.skeleton, SPECIES.skeleton.strikes[0], -1, 0)
  assert.ok(second.s.player.health < second.s.player.maxHealth)
  const third = lair('skeleton', 1.6)
  third.s.player.blocking = true
  third.s['parryTimer'] = 0.2
  third.e.strike = 0
  third.s['maul'](third.e, SPECIES.skeleton, SPECIES.skeleton.strikes[0], -1, 0)
  assert.equal(third.s.player.health, third.s.player.maxHealth)
  assert.equal(third.e.strike, undefined)
  assert.ok(third.e.stagger! > 0.5)
})

const shoot = (s: CombatSim, e: Enemy, damage: number, weapon: string, zone: string, lever = 0.6) =>
  s['hit'](e, damage, weapon as 'rifle', 'physical', -1, 0, zone as 'arm', weapon, undefined, lever)

test('a heavy blow takes a limb, once per side of the body, and the creature fights on slower', () => {
  const { s, e } = lair('dogman', 6)
  shoot(s, e, e.maxHealth * 0.1, 'rifle', 'arm')
  assert.ok(!e.lostArm, 'a fresh creature keeps its limbs')
  e.health = e.maxHealth * 0.5
  shoot(s, e, e.maxHealth * 0.03, 'smg', 'arm')
  assert.ok(!e.lostArm, 'light rounds never sever')
  shoot(s, e, e.maxHealth * 0.12, 'katana', 'leg', -0.5)
  assert.equal(e.lostLeg, -1)
  assert.ok(e.active)
  assert.equal(s.events.filter((x) => x.type === 'sever' && x.breed === 'dogman').length, 1)
  shoot(s, e, e.maxHealth * 0.12, 'katana', 'leg', 0.5)
  assert.equal(e.lostLeg, -1)
  const whole = lair('dogman', 9)
  e.x = s.player.x + 9
  e.y = s.player.y
  e.stagger = whole.e.stagger = 0
  e.attackTimer = whole.e.attackTimer = 5
  run(s, 1)
  run(whole.s, 1)
  assert.ok(9 - e.x < (9 - whole.e.x) * 0.6, 'a crawler is much slower')
  // The next body in the same slot starts whole.
  s['releaseEnemy'](e)
  s['spawnEnemy']('grunt', 4)
  assert.equal(s.enemies[e.id].breed, undefined)
  assert.ok(!s.enemies[e.id].lostLeg)
})

test('the king calls its court exactly once and pays like an elite', () => {
  const { s, e } = lair('king', 5)
  shoot(s, e, e.maxHealth * 0.8, 'rifle', 'core')
  const court = () => s.enemies.filter((x) => x.active && x.breed === 'bones').length
  assert.equal(court(), 5)
  shoot(s, e, 10, 'rifle', 'core')
  assert.equal(court(), 5)
  shoot(s, e, 1e4, 'rifle', 'core')
  assert.ok(s.events.some((x) => x.type === 'kill' && x.breed === 'king'))
  assert.ok(s.pickups.some((p) => p.active && p.kind === 'xp' && p.rarity === 4))
})

test('a training run and a plain simulation never meet the bestiary, and a campaign run never overfills', () => {
  const plain = new CombatSim({ seed: 5 })
  for (let i = 0; i < 60 * 90; i++) {
    plain.step({ ...idle, attack: true })
    plain.player.health = plain.player.maxHealth
    if (plain.status === 'cards') plain.chooseCard(plain.cardChoices[0].id)
  }
  assert.ok(plain.enemies.every((e) => !e.breed))
  const s = new CombatSim({ route: true, expedition: true, profileLevel: 4, seed: 5, maxHealth: 9999 })
  const seen = new Set<Breed>()
  let most = 0
  for (let i = 0; i < 60 * 200 && s.status !== 'dead'; i++) {
    if (s.status === 'cards') {
      const c = s.cardChoices[0]
      s.chooseCard(c.id, s.optionsFor(c)[0]?.id)
    }
    if (s.status === 'chest') s.closeHaul()
    // Hold one angle until the crowded field has stopped recruitment.
    // Sweep the other side too, so scheduled debuts get room to enter.
    const a = i * .04
    s.step(i < 105 * 60 ? { ...idle, attack: true }
      : { ...idle, aimX: Math.cos(a), aimY: Math.sin(a), attack: true })
    s.player.health = s.player.maxHealth
    if (i % 30) continue
    let n = 0
    for (const e of s.enemies) if (e.active && e.breed) (n++, seen.add(e.breed))
    most = Math.max(most, n)
  }
  assert.ok(seen.has('dogman') && seen.has('werewolf') && seen.has('king') && seen.has('bones'))
  assert.ok(most <= 48, 'at most ' + most)
  assert.ok(s.enemies.filter((e) => e.active).length <= 200)
})

const blow = (over: Partial<CombatEvent>) =>
  ({
    type: 'kill',
    x: 0,
    y: 0,
    z: 1,
    dx: 1,
    dy: 0,
    power: 40,
    weapon: 'pistol',
    element: 'physical',
    zone: 'core',
    ...over,
  }) as CombatEvent

test('deaths follow the weapon, and one weapon has many of them', () => {
  const names = (e: Partial<CombatEvent>, breed: Breed = 'werewolf', distance = 2) => {
    const found = new Set<string>()
    for (let seed = 0; seed < 120; seed++) {
      const d = planDemise(blow(e), SPECIES[breed], seed, distance)
      found.add(d.name)
      for (const c of d.cuts) assert.ok(c.at >= 0 && c.at < 1 && c.limb >= 0 && c.limb < 6)
      assert.ok(Number.isFinite(d.forward + d.up + d.spin + d.tumble) && d.burst >= 0 && d.burst <= 1)
    }
    return found
  }
  const all = new Set<string>()
  for (const weapon of [
    'pistol',
    'smg',
    'machineGun',
    'rifle',
    'shotgun',
    'rocket',
    'katana',
    'sun',
    'storm',
    'frost',
    'prism',
    'harpoon',
    'viper',
    'shard',
  ] as const) {
    const own = new Set<string>()
    // The darts are venom and the shards are ice, whatever is loaded.
    const element = weapon === 'viper' ? 'poison' : weapon === 'shard' ? 'ice' : 'physical'
    for (const zone of ['head', 'arm', 'leg', 'core'] as const)
      for (const n of names({ weapon, zone, element })) own.add(n)
    assert.ok(own.size >= 5, weapon + ' has only ' + [...own])
    own.forEach((n) => all.add(n))
  }
  // A power kills in its own way, whichever gun Liv is holding.
  for (const [powerId, element] of [
    ['quake', 'physical'],
    ['pyre', 'fire'],
    ['orbit', 'ice'],
  ] as const) {
    const own = names({ powerId, element, weapon: 'pistol', source: powerId })
    assert.ok(own.size >= 5, powerId + ' has only ' + [...own])
    assert.deepEqual(own, names({ powerId, element, weapon: 'katana', source: powerId }))
    const falls = new Set(
      Array.from({ length: 40 }, (_, seed) => fallStyle(blow({ powerId, element, source: powerId }), true, seed)),
    )
    assert.ok(falls.size >= 2, powerId + ' older kinds: ' + [...falls])
  }
  assert.ok(all.size >= 40, 'only ' + all.size)
  const heads = Array.from({ length: 60 }, (_, seed) =>
    planDemise(blow({ weapon: 'katana', zone: 'head' }), SPECIES.rake, seed, 1),
  )
  assert.ok(
    heads.some((d) => d.cuts.some((c) => c.limb === LIMB.head)),
    'a blade to the neck can take the head',
  )
  const ice = planDemise(blow({ element: 'ice', source: 'shatter' }), SPECIES.wendigo, 3, 3)
  assert.ok(ice.frost > 0.5 && ice.finish === 'ice')
  const same = [planDemise(blow({}), SPECIES.rake, 9, 3), planDemise(blow({}), SPECIES.rake, 9, 3)]
  assert.deepEqual(same[0], same[1])
})

test('a ragdoll keeps its bones, comes to rest on the ground, and its halves fall apart', () => {
  const body = shape('werewolf')
  const motion = library()
  const skeleton = new Skeleton(body.joints, body.parents, motion.rest)
  const pose = new Pose(),
    turns = new Float32Array(120),
    points = new Float32Array(90)
  motion.sample('prowl', 0.3, pose)
  skeleton.solve(pose, turns, points)
  const doll = new Ragdoll()
  doll.start(skeleton, turns, points, 1, WHOLE)
  const gap = (a: number, b: number) => Math.hypot(...[0, 1, 2].map((k) => doll.p[a * 3 + k] - doll.p[b * 3 + k]))
  const arm = gap(4, 5)
  doll.pushAll(3, 2, 0)
  doll.twist(0, 0.5, 0, 0, 0, -4)
  for (let i = 0; i < 60 * 8; i++) doll.step(1 / 60)
  assert.ok(doll.p.every(Number.isFinite) && doll.points.every(Number.isFinite) && doll.turns.every(Number.isFinite))
  for (let n = 0; n < NODES; n++)
    assert.ok(doll.p[n * 3 + 1] > -0.02 && doll.p[n * 3 + 1] < 0.6, 'particle ' + n + ' rests')
  assert.ok(Math.abs(gap(4, 5) - arm) < arm * 0.15)
  assert.ok(doll.asleep, 'a body at rest costs nothing')
})

test('the pose texture fits WebGL 2 and batches 64 moving 24-joint bodies in three uploads', () => {
  assert.equal(PALETTE_WIDTH & (PALETTE_WIDTH - 1), 0, 'cell() uses a mask and shift')
  assert.ok(PALETTE_WIDTH > 0 && PALETTE_WIDTH <= 2048)
  const capacity = PALETTE_WIDTH * PALETTE_ROWS
  assert.equal(capacity, 36_864, 'same pose capacity and memory budget')
  const crowd = 64 * (HEADER + 24 * 3)
  assert.equal(uploadRows(crowd).length, 3)
  for (const used of [0, 1, 96, PALETTE_WIDTH, PALETTE_WIDTH + 1, 5000, crowd, capacity]) {
    const rows = uploadRows(used)
    let offset = 0
    for (const [start, count] of rows) {
      assert.equal(start, offset)
      assert.equal(count, Math.min(4 * PALETTE_WIDTH, used * 4 - offset))
      offset += count
    }
    assert.equal(offset, used * 4)
  }
})

test('every species has its own voice, loud enough, clean at both ends and quick to bake', () => {
  // Time on the processor, so a busy machine does not count against it.
  const started = process.cpuUsage()
  const rms = new Set<string>()
  for (const breed of BREEDS)
    for (const cry of CRIES) {
      const samples = bakeCry(breed, cry, 22050)
      let sum = 0,
        peak = 0,
        turns = 0
      for (let i = 1; i < samples.length; i++) {
        sum += samples[i] * samples[i]
        peak = Math.max(peak, Math.abs(samples[i]))
        if (samples[i] > 0 !== samples[i - 1] > 0) turns++
      }
      const level = Math.sqrt(sum / samples.length)
      assert.ok(Number.isFinite(sum) && peak > 0.5 && peak <= 1, breed + ' ' + cry + ' peak ' + peak)
      assert.ok(level > 0.02, breed + ' ' + cry + ' is audible: ' + level)
      assert.ok(Math.abs(samples[0]) < 0.05 && Math.abs(samples[samples.length - 1]) < 0.05, 'no click')
      rms.add(turns + ':' + level.toFixed(3))
    }
  assert.equal(rms.size, BREEDS.length * CRIES.length)
  assert.deepEqual(bakeCry('rake', 'death', 22050, 1), bakeCry('rake', 'death', 22050, 1))
  assert.equal(cryFor({ type: 'kill' }), undefined)
  assert.equal(cryFor({ type: 'kill', breed: 'king' }), 'death')
  assert.ok(process.cpuUsage(started).user < 4_000_000)
})

test('a planted foot never slides and every gait closes its loop', () => {
  for (const run of [0, 0.5, 1]) {
    const ground = stance(run)
    const a = footfall(0.1 * ground, run).reach,
      b = footfall(0.3 * ground, run).reach,
      c = footfall(0.5 * ground, run).reach
    assert.ok(Math.abs(a - b - (b - c)) < 1e-9)
    const end = { ...footfall(0.99999, run) },
      start = { ...footfall(0, run) }
    for (const k of ['reach', 'rise', 'roll'] as const) assert.ok(Math.abs(end[k] - start[k]) < 0.01, k)
  }
  assert.ok(MANNERS.grunt.length >= 4 && MANNERS.brute.length >= 3)
})

test('each weapon has several falls for the older kinds and every one of them settles on the ground', () => {
  const all = new Set<string>()
  for (const weapon of [
    'pistol',
    'smg',
    'machineGun',
    'rifle',
    'shotgun',
    'rocket',
    'katana',
    'sun',
    'prism',
    'harpoon',
  ] as const) {
    const own = new Set<string>()
    for (const zone of ['head', 'arm', 'leg', 'core'] as const)
      for (let seed = 0; seed < 40; seed++) own.add(fallStyle(blow({ weapon, zone, source: weapon }), true, seed))
    assert.ok(own.size >= 2, weapon + ' ' + [...own])
    own.forEach((n) => all.add(n))
  }
  for (const n of ['topple', 'riddle', 'corkscrew', 'flip']) assert.ok(all.has(n), n)
  const foes = new Foes(8, 4)
  const kinds = [0, 1, 2, 4]
  for (const pose of ['topple', 'riddle', 'corkscrew', 'flip', 'flail', 'slam', 'kneel', 'sweep'] as const)
    for (const kind of kinds)
      for (const age of [0.01, 0.2, 0.6, 2]) {
        for (const m of foes.batches) m.count = 0
        const body = { kind, life: 5, age, slot: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, heading: 1, facing: 0, seed: 7 }
        const rest = { size: 1, blood: true, missing: null, scarX: 0, scarY: 0, scars: 0, pose, lift: 1.2, turn: 0.4 }
        foes.fallen({ ...body, ...rest }, age, true)
        for (const m of foes.batches)
          for (let i = 0; i < m.count; i++) {
            const y = m.instanceMatrix.array[i * 16 + 13]
            assert.ok(Number.isFinite(y) && y > -0.35 && y < 4, pose + ' ' + m.name + ' at ' + age + ': ' + y)
            // Nobody lies dead with a hand in the air.
            if (age === 2 && m.name === 'foe-claw') assert.ok(y < 0.85, pose + ' hand rests: ' + y)
          }
      }
  foes.dispose()
})

test('a creature waits outside until its body can be drawn, and the king keeps his turn', () => {
  const asked = new Set<Breed>()
  let open = false
  const profile = { maxHealth: 1e6, damageMultiplier: 1, speedMultiplier: 1 }
  const sim = new CombatSim({
    seed: 11,
    stage: 1,
    route: true,
    ...profile,
    profileLevel: 5,
    creatureReady: (breed: Breed) => {
      asked.add(breed)
      return open
    },
  } as never)
  const breeds = () => sim.enemies.filter((e) => e.active && e.breed).length
  const play = (seconds: number) => {
    for (let i = 0; i < seconds * 60; i++) {
      sim.player.health = sim.player.maxHealth
      if (sim.status === 'cards') sim.chooseCard(sim.cardChoices[0]!.id)
      sim.step(idle as never)
    }
  }
  play(70)
  assert.ok(asked.size > 0, 'the view is asked')
  assert.equal(breeds(), 0, 'nobody steps in without a body')
  open = true
  play(6)
  assert.ok(breeds() > 0, 'they come as soon as they can be drawn')
})

test('regional encounters, one Cantor per run with a sealed champion chest', () => {
  for (const stage of [1, 2, 3, 4]) {
    const natives = BREEDS.filter(b => SPECIES[b].native && Number.isFinite(arrival(b, stage)))
    assert.equal(natives.length, [2, 4, 2, 3][stage - 1])
    assert.ok(natives.every(b => SPECIES[b].stage === stage))
  }
  for (let i = 0; i < 1000; i++) assert.notEqual(nextBreed(999, 4, -1, i / 1000), 'cantor')
  const { s, e } = lair('cantor', 5, { stage: 4 })
  shoot(s, e, 1e5, 'rifle', 'core')
  assert.equal(s.chests.length, 1)
  assert.equal(s.chests[0].source, 'champion')
})

test('all manual weapons drive distinct recoil on every native body, with finite death impulses', () => {
  for (const breed of BREEDS.filter(b => SPECIES[b].native)) {
    const profiles = new Set<string>()
    const recoil = new Recoil()
    for (const weapon of Object.keys(WEAPON_SPECS) as WeaponId[]) {
      const event = blow({weapon, breed, source: weapon})
      recoil.read(event, breed)
      profiles.add(JSON.stringify(recoil))
      for (const element of ['fire','electric','poison','physical','ice'] as const) {
        const hit = {...event,element}
        recoil.read(hit, breed)
        const plan = planDemise(hit,SPECIES[breed],31,3)
        releaseAccent(plan,breed)
        assert.ok([plan.spin,plan.forward,plan.up,plan.tumble,plan.hold,...Object.values(recoil)].every(Number.isFinite))
      }
    }
    assert.equal(profiles.size, Object.keys(WEAPON_SPECS).length)
    recoil.read(blow({powerId:'lightning',element:'electric'}),breed)
    assert.ok(recoil.reach < 0 && recoil.lock === 1)
    recoil.read(blow({weapon:'pistol',element:'electric'}),breed)
    assert.ok(recoil.reach > 0 && recoil.lock < 1)
  }
})

const travellers = ['ashmaw'] as const
test('the demon joins the regional discovery mask', () => {
  assert.ok(BREEDS.length <= 32, 'widen the encounter mask before adding a 33rd species')
  for (const id of travellers) {
    const {from, stage} = SPECIES[id]
    const sim = new CombatSim({ route: true, stage, expedition: true, profileLevel: 4, seed: 33 })
    const unseen = ~(1 << BREEDS.indexOf(id))
    sim['met'] = unseen
    sim.tick = Math.ceil(from * 60)
    assert.notEqual(nextBreed(from - .01, stage, unseen, .5), id)
    assert.equal(sim['unleash'](), true)
    assert.equal(sim['met'], -1)
    assert.ok(sim.enemies.some(e => e.active && e.breed === id))
    assert.ok(sim.events.some(e => e.type === 'warning' && e.breed === id))
    for (const other of [1,2,3,4]) if (other !== stage) assert.equal(arrival(id, other), Infinity)
  }
})

test('the demon braces on separate feet with both claws free and three different windups', () => {
  const clips = library()
  const windups = new Set<string>()
  for (const id of travellers) {
    const {joints, parents} = shape(id)
    const skeleton = new Skeleton(joints, parents, clips.rest)
    const turns = new Float32Array(joints.length * 4)
    const points = new Float32Array(joints.length * 3)
    const pose = new Pose()
    for (let frame=0; frame<60; frame++) {
      clips.sample('stand',frame/60,pose)
      characterPose(pose,id,frame/60,0,0,0,1)
      skeleton.solve(pose,turns,points)
      assert.ok(points[22*3+2] - points[18*3+2] > .11, id)
      assert.ok(points[9*3+2] < -.11 && points[14*3+2] > .11, id)
    }
    for (const {clip} of SPECIES[id].strikes) {
      const windup = new Pose()
      const contact = clips.clips[clip].contact
      strikePose(windup,id,clip,contact*.6,contact,false,1)
      windups.add(JSON.stringify(windup.q))
      for (const mirror of [false,true]) {
        const finish = new Pose()
        strikePose(finish,id,clip,contact+.45,contact,mirror,1)
        assert.deepEqual(finish.q, new Pose().q)
      }
    }
    const fall = new Pose()
    collapsePose(fall,id,.65)
    const other = new Pose()
    collapsePose(other, 'goatman', .65)
    assert.notDeepEqual(fall.q, other.q)
  }
  assert.equal(windups.size, 3)
})

test('Meshy rigs keep weighted limbs, the demon jaw and each cult weapon attached at both distances', async () => {
  await MeshoptDecoder.ready
  for (const id of BREEDS.filter(b => b !== 'mothman')) for (const name of [id+'.glb', id+'.small.glb']) {
    const file = readFileSync(media(name))
    const end = 20 + file.readUInt32LE(12)
    const glb = JSON.parse(file.subarray(20, end).toString())
    const {fragments, joints} = glb.scenes[0].extras
    assert.equal(joints.length, ['devil','reptile','draconian','lizard'].includes(id) ? 28 : 24)
    assert.equal(glb.meshes.length, 2)
    for (const mesh of glb.meshes) {
      function unpack(key: string) {
        const attr = glb.accessors[key==='indices' ? mesh.primitives[0].indices : mesh.primitives[0].attributes[key]]
        const ext = glb.bufferViews[attr.bufferView].extensions.EXT_meshopt_compression
        const bytes = new Uint8Array(ext.count * ext.byteStride)
        const offset = end + 8 + ext.byteOffset
        MeshoptDecoder.decodeGltfBuffer(bytes,ext.count,ext.byteStride,file.subarray(offset,offset+ext.byteLength),ext.mode)
        return bytes
      }
      const parts = new Uint16Array(unpack('_PART').buffer)
      const index = new Uint16Array(unpack('indices').buffer)
      for (let t=0;t<index.length;t+=3) {
        const owner = parts[4*index[t]+1]
        assert.equal(parts[4*index[t+1]+1],owner,name+' split triangle')
        assert.equal(parts[4*index[t+2]+1],owner,name+' split triangle')
      }
      const bones = unpack('JOINTS_0'), weights = unpack('WEIGHTS_0')
      const regions = new Set<number>()
      let jaw = 0
      const grip = new Set<number>()
      assert.equal(parts.length, weights.length)
      assert.ok(bones.every(j => j < joints.length))
      for (let i=0;i<parts.length;i+=4) {
        assert.equal(weights[i] + weights[i+1] + weights[i+2] + weights[i+3], 255)
        assert.equal(fragments[parts[i+1]].l, parts[i])
        regions.add(parts[i])
        if (parts[i+3] === 0x6000) jaw++
        else if (parts[i+3] && id !== 'ashmaw') {
          assert.equal(parts[i],LIMB.armR)
          assert.equal(bones[i],14)
          assert.equal(weights[i],255)
          grip.add(parts[i+1])
        }
      }
      if (joints.length===28) for (let j=24;j<28;j++) assert.ok(bones.some((b,i)=>b===j && weights[i]>128))
      assert.equal(regions.size, 6)
      if (id === 'ashmaw') assert.ok(jaw > 10)
      else if (SPECIES[id].armed) assert.equal(grip.size,1,name+' must keep its weapon in one piece')
    }
  }
})
