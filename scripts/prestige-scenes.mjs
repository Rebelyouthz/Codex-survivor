// Fixed targets, real projectiles and normal input. No frame interpolation.
const scenes = {
  'twin-grip': [1, 136],
  'rolling-belt': [2, 166],
  crossfire: [3, 137],
  'last-click': [4, 146],
}

export function pairedLesson(CombatSim, id) {
  const [rank, len] = scenes[id]
  const belt = rank === 2,
    split = rank === 3,
    lock = rank === 4
  const s = new CombatSim({
    primary: belt ? 'pistol' : 'smg',
    secondary: belt ? 'smg' : 'pistol',
    loadout: ['smg', 'pistol'],
    prestige: rank,
    splitAim: split,
    seed: 382,
    profileLevel: 5,
    maxHealth: 200,
  })
  for (const marker of s.objectives) marker.phase = 99
  s.spawnTimer = 200
  s.nextRift = 1e5
  s.tick = 2100
  s.player.x = -1.86
  s.player.y = 0
  s.player.aimX = 1
  s.player.aimY = 0
  if (belt || lock) {
    s.magazines.pistol = belt ? 2 : 0
    s.magazines.smg = belt ? 4 : 2
    s.syncWeapon()
  }
  const stands = [[1.82, 0]]
  if (split) stands.push([1.2, -1.92])
  if (rank === 1) stands.push([2.15, 1.51])
  const targets = stands.map(([x, y]) => {
    s.spawnEnemy('grunt', 2)
    const e = s.activeEnemies.at(-1)
    Object.assign(e, { x, y, guise: undefined, health: 1500, maxHealth: 1500, attackTimer: 999 })
    return e
  })
  let swapped = false,
    cycles = 0
  const hits = targets.map(() => -99)
  function step(t) {
    const swap = lock && s.steady && !swapped && t >= 84
    if (swap) swapped = true
    const attack = belt
      ? (t >= 18 && t <= 65) || t === 144
      : lock
        ? t === 19 || t === 90 || t === 103
        : split
          ? [24, 56, 89].includes(t)
          : t === 22 || (t >= 50 && t <= 88)
    s.step({ moveX: 0, moveY: 0, aimX: 1, aimY: 0, attack, swap, reload: lock && s.reloadPhase === 'gold' })
    for (const ev of s.events) {
      if (ev.type === 'loaded') cycles++
      if (ev.type === 'hit') {
        const i = targets.findIndex((e) => e.id === ev.targetId)
        if (i !== -1) hits[i] = t
      }
    }
    for (const [i, e] of targets.entries()) {
      e.x = stands[i][0]
      e.y = stands[i][1]
      e.knockX = e.knockY = 0
    }
  }
  return {
    s,
    len,
    step,
    wide: true,
    cover: false,
    pull: false,
    rank,
    targets,
    hits,
    get cycles() {
      return cycles
    },
  }
}

// Burn in only values from this exact take. Pause and slow motion then
// preserve the relationship between the hands, hit markers and counters.
export function pairedHUD(ctx, scene, cam, t, T) {
  const { s, rank, targets, hits, cycles } = scene
  const gold = '#ffdc92',
    teal = '#80f7e1'
  const vignette = ctx.createRadialGradient(320, 180, 118, 320, 180, 362)
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, 'rgba(1,9,16,.68)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, 640, 360)
  const label = (x, y, text, color, size = 15) => {
    ctx.font = 'bold ' + size + 'px sans-serif'
    ctx.fillStyle = color
    ctx.fillText(text, x, y)
  }
  ctx.fillStyle = '#061419ed'
  ctx.beginPath()
  ctx.moveTo(16, 16)
  ctx.lineTo(225, 16)
  ctx.lineTo(213, 52)
  ctx.lineTo(16, 52)
  ctx.fill()
  ctx.fillStyle = gold
  ctx.fillRect(16, 16, 3, 36)
  const rounds = String(s.player.magazine).padStart(2, '0')
  label(31, 40, s.dualSMG ? 'DUAL SMG' : 'PISTOL', gold, 16)
  label(145, 41, rounds, teal, 22)
  label(174, 41, '/ ' + s.player.maxMagazine, '#cedeec', 14)
  for (const [i, e] of targets.entries()) {
    const age = t - hits[i]
    if (age >= 17) continue
    const p = new T.Vector3(e.x, 1.22, e.y).project(cam)
    ctx.save()
    ctx.translate(320 * (1 + p.x), 180 * (1 - p.y))
    ctx.globalAlpha = Math.min(1, (17 - age) / 10)
    ctx.lineWidth = 2.8
    ctx.strokeStyle = i === 0 ? teal : gold
    const r = 6 + age * 0.48
    for (let n = 0; n < 4; n++) {
      ctx.rotate(Math.PI / 2)
      ctx.beginPath()
      ctx.moveTo(r, r)
      ctx.lineTo(r + 7, r + 7)
      ctx.stroke()
    }
    ctx.restore()
  }
  const both = hits.every((h) => h >= 0)
  const steady = Math.max(0, s.steadyUntil - s.tick)
  const text =
    rank === 1
      ? both
        ? 'TWIN FIRE    /    +35% arc'
        : 'PAIRS    ' + s.volleys + ' / 6'
      : rank === 2
        ? 'PISTOL   ' +
          s.magazines.pistol +
          '     ·     SMG   ' +
          s.magazines.smg +
          '      /      ' +
          (s.reloadRack ? 'Reloading both' : cycles ? 'Reloaded' : 'Hold fire')
        : rank === 3
          ? both
            ? 'CROSSFIRE    /    2 targets hit'
            : 'SPLIT AIM    /    2 targets'
          : steady
            ? 'STEADY    ' + (steady / 60).toFixed(2) + ' s'
            : s.steadyUntil
              ? 'STEADY    /    Complete'
              : s.perfectReloads || s.reloadPhase === 'lock'
                ? 'PERFECT    /    Swap next'
                : 'RELOAD    /    Tap in gold'
  ctx.font = 'bold 16px sans-serif'
  const w = Math.ceil(ctx.measureText(text).width) + 32
  ctx.fillStyle = '#031219df'
  ctx.fillRect(320 - w / 2, 300, w, 39)
  label(336 - w / 2, 325, text, rank === 4 || both ? gold : teal, 16)
  const meter = (v, color) => {
    ctx.fillStyle = color
    ctx.fillRect(320 - w / 2, 339, w * v, 4)
  }
  if (s.reloadRack) {
    meter(1, '#0e2429')
    if (rank === 4) {
      meter(s.lockLimit, gold)
      meter(0.46, '#0e2429')
    }
    meter(s.reloadProgress, teal)
  } else if (steady) meter(steady / 24, teal)
  else meter(1, '#dfb15d')
}
