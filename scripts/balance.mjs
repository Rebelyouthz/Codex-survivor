import { CombatSim } from '../src/combat.ts'

// Standalone survival stress test. See pacing.mjs for campaign saves and payouts.
for (const mode of ['circle', 'dodge', 'upgraded']) {
  const stats = []
  const upgraded = mode === 'upgraded'
  for (let seed = 10; seed < 15; seed++) {
    const sim = new CombatSim({
      expedition: true,
      seed,
      maxHealth: upgraded ? 190 : 100,
      attackSpeed: upgraded ? 1.3 : 1,
      damageMultiplier: upgraded ? 1.45 : 1,
    })
    for (let i = 0; i < 60 * 1050 && !['dead', 'victory'].includes(sim.status); i++) {
      if (sim.status === 'cards') {
        const index = upgraded ? [0, 1, 1, 1, 2][sim.level % 5] : 1
        const card = sim.cardChoices[index] ?? sim.cardChoices[0]
        if (!card || !sim.chooseCard(card.id)) throw Error('Invalid hand for ' + mode + '/' + seed)
      }
      if (sim.status === 'chest') sim.closeHaul()
      let aimX = 0,
        aimY = 0,
        distance = Infinity
      for (const e of sim.enemies) {
        if (!e.active) continue
        const squared = (e.x - sim.player.x) ** 2 + (e.y - sim.player.y) ** 2
        if (squared < distance) {
          distance = squared
          aimX = e.x - sim.player.x
          aimY = e.y - sim.player.y
        }
      }
      sim.step({
        aimX,
        aimY,
        moveX: Math.sin(i / 90),
        moveY: Math.cos(i / 90),
        attack: true,
        dash: mode !== 'circle' && sim.rift?.ticks === 6,
        dashX: Math.cos(i / 90),
        dashY: -Math.sin(i / 90),
        special: sim.specialTier === 3,
      })
    }
    if (sim.status !== 'dead' && sim.status !== 'victory') throw Error('Pilot stalled in ' + sim.status)
    stats.push({
      mode,
      seed,
      seconds: Math.round(sim.elapsed),
      outcome: sim.status,
      cause: sim.endReason === 'timeout' ? 'timeout' : sim.fallenTo || '-',
      kills: sim.kills,
      level: sim.level,
    })
  }
  console.table(stats)
}
