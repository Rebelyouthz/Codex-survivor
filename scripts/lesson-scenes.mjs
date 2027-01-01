import { lessons } from '../src/lessons.ts'
import { pairedLesson } from './prestige-scenes.mjs'
import { PINE_STRENGTH, LANDING } from '../src/timber.ts'
// Fixed 60 Hz simulation. Never sample the render machine's wall clock.
export function setup(CombatSim, id) {
  if (['twin-grip', 'rolling-belt', 'crossfire', 'last-click'].includes(id)) return pairedLesson(CombatSim, id)
  // A gesture belongs in the buffer just before its actual contact. The
  // same frame drives the in-game seek control and the recording fixture.
  const linked = ['fourth', 'fifth', 'crescendo', 'crosscut', 'spin', 'risingcut', 'plunge'].includes(id)
  const contact = linked ? lessons[id][0] : 0
  const guard = ['block', 'counter', 'mirror'].includes(id)
  const dash = ['dash', 'wake', 'slide', 'backdraft', 'drawcut', 'rush', 'afterimage', 'slip'].includes(id)
  const cover = ['forester', 'splinter', 'salvage', 'quarry'].includes(id)
  const pull = ['gather', 'lodestone'].includes(id)
  const prop = { broken: -1, damage: 0 }
  const gun = cover || ['dual-wield', 'piercer', 'fragment', 'backlash', 'carousel', 'quick', 'harness'].includes(id)
  const powers = {
    'storm-tide': { waterfall: 1, lightning: 1 },
    firestorm: { aura: 1, meteor: 1 },
    shatterpoint: { lightning: 1, waterfall: 1 },
    ignition: { meteor: 2 },
    aurora: { aura: 2 },
    conduct: { lightning: 1 },
    thermal: { meteor: 1 },
  }[id]
  const skills = [
    id,
    ...(cover ? ['forester'] : []),
    ...(id === 'quarry' ? ['splinter', 'salvage'] : []),
    ...(id === 'lodestone' ? ['gather'] : []),
    ...(guard ? ['block'] : []),
    ...(['fifth', 'crosscut', 'plunge'].includes(id) ? ['fourth'] : []),
    ...(id === 'spin' ? ['fourth', 'fifth', 'crosscut'] : []),
    ...(id === 'backdraft' ? ['drawcut'] : []),
  ]
  const s = new CombatSim({
    primary: gun ? (id === 'fragment' ? 'shotgun' : 'pistol') : 'katana',
    secondary: 'smg',
    dashMultiplier: id === 'dash' ? 1.22 : 1,
    profileLevel: 5,
    expedition: !gun,
    route: true,
    seed: 42,
    maxHealth: 200,
    skills,
  })
  s.spawnTimer = 200
  s.nextRift = 1e5
  s.tick = 2100
  for (const k in s.activePowerLevels) s.activePowerLevels[k] = 0
  s.player.x = dash ? -1.9 : gun ? -2.25 : -0.96
  s.player.aimX = 1
  s.player.aimY = 0
  if (id === 'finisher') s.charge = 8
  if (id === 'carousel') {
    s.magazines.pistol = s.player.magazine = 1
    s.magazines.smg = 3
    s.magazines.shotgun = 0
  }
  s.caches.length = s.chests.length = 0
  if (linked) s.traps.length = 0 // keep field props off the training floor
  const enemy = (x, y = 0, kind = 'brute', hp = 240, cd = 8) => {
    s.spawnEnemy(kind, 2)
    const e = s.activeEnemies.at(-1)
    // These are the practice.mjs straw targets. Keep their cylindrical
    // hit area even when borrowing the health and timing of a heavy foe.
    Object.assign(e, { x, y, guise: undefined, practiceDummy: true, attackTimer: cd, health: hp, maxHealth: Math.max(hp, 200) })
    return e
  }
  if (id === 'block') s.tick = 2400
  if (powers) {
    s.cardLevels[id] = 1
    let i = 0
    for (const [k, v] of Object.entries(powers)) {
      s.cardLevels[k] = s.activePowerLevels[k] = v
      s.nextPowerTick[k] = s.tick + 18 + 32 * i++
    }
    const main = enemy(1.09, 0)
    if (['shatterpoint', 'thermal', 'conduct'].includes(id)) {
      Object.assign(main, { statusTime: 2, statusElement: id === 'conduct' ? 'fire' : 'ice' })
      if (id === 'shatterpoint') s.nextPowerTick.waterfall += 150
    }
    if (id !== 'thermal') enemy(-2.51, 0.65)
    if (id === 'storm-tide' || id === 'conduct') enemy(2.56, -0.52)
  } else if (cover) {
    s.traceScenery = (x, y, nx, ny, power) => {
      if (prop.broken >= 0 || x > 0 || nx <= 0 || Math.abs(y) > 0.35) return
      prop.damage += power
      if (prop.damage >= PINE_STRENGTH) prop.broken = s.tick
      return -x / (nx - x)
    }
    if (id === 'salvage') s.player.guard = 20
    else if (id === 'forester') enemy(2.94)
    else {
      enemy(1.34, 0.97)
      enemy(2.47, -1.06)
    }
  } else if (pull) {
    s.player.x = 0
  } else if (id === 'shelter') {
    s.player.health = 2
    enemy(1, 0.14, 'ram', 125, 0.34)
  } else if (id === 'backlash') {
    const bug = s.hatch('gorefly', 2.5, 0)
    s.flies.enter(bug, 0, Math.PI)
    s.flies.flying = 1
    bug.health = bug.maxHealth = 65
  } else if (guard) {
    if (id === 'block') Object.assign(enemy(2.05, 0, 'wing', 125, 0), { z: 1 })
    else enemy(1, 0.14, 'ram', 125, 0.34)
  } else if (dash) {
    if (id === 'wake') {
      enemy(-0.52, 0.62)
      enemy(-3, -0.57)
    }
    if (id === 'backdraft') enemy(0.24, 0.91)
    if (['backdraft', 'drawcut'].includes(id)) enemy(2.56, -0.1)
  } else if (gun) {
    if (id === 'piercer') {
      enemy(0.2)
      enemy(2.2)
    } else if (id === 'fragment') {
      enemy(2, 0.68)
      enemy(2, -0.68)
    } else enemy(2, 0, id === 'backlash' ? 'wing' : 'brute')
  } else {
    const first = enemy(
      id === 'iaido' ? 2.78 : id === 'reachblade' ? 2.68 : 0.87,
      0,
      // A regular dummy has the same airtime as a standard foe. The heavy
      // dummy settles before a follow-up can demonstrate an aerial catch.
      linked ? 'grunt' : 'brute',
      id === 'finisher' ? 78 : id === 'execution' ? 44 : 270,
    )
    if (id === 'cautery') {
      first.statusTime = 2
      first.statusElement = 'fire'
      s.player.health -= 20
    }
    if (['spin', 'crosscut', 'crescendo'].includes(id)) enemy(-2.39, 0.18)
  }
  const len = linked ? contact + 58 :
    {
      backlash: 179,
      forester: 153,
      shelter: 140,
      carousel: 175,
      quick: 132,
      block: 125,
      mirror: 121,
      counter: 133,
      afterimage: 130,
    }[id] || 100
  function step(t) {
    if (pull && t === 0)
      for (let i = 0; i < 6; i++) {
        const a = (i - 2.5) * 0.39,
          d = s.attractRadius + 0.39
        s.spawnPickup(Math.cos(a) * d, Math.sin(a) * d, 'xp', 1)
        Object.assign(s.activePickups.at(-1), { landed: true, bounces: 1, vx: 0, vy: 0, vz: 0, z: 0.12 })
      }
    if (id === 'slip' && t === 19) s.spawnProjectile(6.7, 0, 0.68, -1, 0, 19, 13, false, 'enemy', 'fire', 0.15, 2, 1)
    let a = 0
    if (id === 'spin') a = Math.PI * 2 * Math.max(0, Math.min(1, (t - contact + 16) / 16))
    if (id === 'crosscut' && t >= contact - 10) a = Math.PI
    if (id === 'risingcut' && t >= contact - 11 && t < contact - 7) a = -Math.PI / 2
    if (id === 'plunge' && t >= contact - 11 && t < contact - 7) a = Math.PI / 2
    const stop = linked ? contact + 1 :
      {
        carousel: 59,
        backlash: 36,
        'dual-wield': 46,
      }[id] || 22
    const attack =
      id === 'backlash'
        ? t === 19 || t === 139
        : id === 'forester'
          ? t === 19 || t === 34 || t === 49
          : pull || id === 'shelter'
            ? false
            : id === 'quick'
              ? t === 19 || t === 111
              : id === 'harness'
                ? t === 19 || t === 60
                : guard
                  ? id === 'counter' && t >= 61 && t < 69
                  : !powers && !dash && !['finisher', 'execution'].includes(id) && t >= 19 && t < stop
    s.step({
      reload: id === 'quick' && t === 34,
      swap: id === 'harness' && t === 37,
      aimX: Math.cos(a),
      aimY: Math.sin(a),
      attack,
      moveX: pull && t > 13 && t < 34 ? 0.62 : id === 'rush' && t > 34 && t < 80 ? 0.55 : 0,
      moveY: 0,
      special: ['execution', 'finisher'].includes(id) && t === 24,
      block: guard && t >= (id === 'block' ? 55 : id === 'mirror' ? 45 : 50) && t < (id === 'block' ? 72 : 60),
      dash: dash && (t === 22 || (id === 'afterimage' && t === 70)),
      dashX: t >= 70 ? -1 : 1,
      dashY: 0,
      dashPower: 1,
    })
    if (prop.broken >= 0 && s.tick - prop.broken === Math.ceil(LANDING * 60)) s.timberImpact(0, 0, 1, 0, 3.55)
  }
  return {
    s,
    len,
    step,
    cover,
    prop,
    linked,
    coverFrame: linked ? contact + 4 : undefined,
    pull,
    wide:
      pull ||
      ['iaido', 'reachblade'].includes(id) ||
      !!powers ||
      dash ||
      gun ||
      ['crosscut', 'spin', 'crescendo'].includes(id),
  }
}
