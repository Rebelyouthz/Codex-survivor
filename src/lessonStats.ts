import { value } from './cardMetrics.ts'
import { CombatSim, WEAPON_SPECS } from './combat.ts'
import { openingRank } from './etching.ts'
import { heroKit, sidearm } from './heroKit.ts'
import { ITEMS, type Progression } from './progression.ts'
import { GUARD_TIME, MIRROR_GUARD_TIME } from './guardTrace.ts'
import { MAX_RANK } from './refinement.ts'
import { SKILLS, type Skill } from './talents.ts'

const change = (a: number, b: number) => value(a) + ' → ' + value(b)

// One standing per tree visit. Rebuild after purchases. Keep the rest of the
// player's equipment, research, implants and skills equal on both sides.
export function lessonStats(game: Progression) {
  const kit = heroKit(game)
  const gun = sidearm(game)
  const sim = new CombatSim({ ...kit, seed: 1 })
  const stats = sim.standing
  const blade = stats.hit('katana')
  const known = (key: Skill) => kit.skills.includes(key)
  const readings = new Map<Skill, string | undefined>()

  function compare(id: Skill) {
    // When locked, compare the point just before learning this node with the
    // point just after. Include the missing prerequisites on both sides.
    const missing = new Set<Skill>()
    function requireParents(key: Skill) {
      for (const parent of SKILLS[key].requires) {
        if (known(parent) || missing.has(parent)) continue
        missing.add(parent)
        requireParents(parent)
      }
    }
    requireParents(id)
    // Constructor-derived stats (including tempered weapon damage) need a
    // fresh simulation. Cache the text only, never another set of combat pools.
    function pair(read: (s: CombatSim) => number) {
      const skills = [...kit.skills.filter((k) => k !== id), ...missing]
      const before = !known(id) && !missing.size ? sim : new CombatSim({ ...kit, seed: 1, skills })
      const after = known(id) ? sim : new CombatSim({ ...kit, seed: 1, skills: [...skills, id] })
      return change(read(before), read(after))
    }
    function added(total: number, gain: number) {
      const base = total - (known(id) ? gain : 0)
      return change(base, base + gain)
    }
    switch (id) {
      case 'keen':
        return 'First cut · ' + pair((s) => s.standing.hit('katana')) + ' damage'
      case 'finisher':
        return !known(id) && !kit.veteranControls && kit.profileLevel < 3
          ? 'Unlock Special now · 8 charge for lift → thrust'
          : '8 charge · Special → lift → thrust'
      case 'mirror':
        return 'Parry window · ' + (GUARD_TIME * 1000) + ' → ' + (MIRROR_GUARD_TIME * 1000) + ' ms'
      case 'reachblade':
      case 'iaido': {
        const reach = 1 + 0.4 * (stats.area - 1)
        const base = 2.08 * reach + (id === 'iaido' && known('reachblade') ? 0.48 : 0)
        return 'Reach · ' + change(base, base + (id === 'iaido' ? 0.6 * reach : 0.48)) + ' m'
      }
      case 'dash':
      case 'slide': {
        const ticks = known('slide') ? 14 : 11
        const power = stats.dash + (missing.has('dash') ? 0.22 : 0) - (id === 'dash' && known('dash') ? 0.22 : 0)
        const base = power * 17 / 60
        const range = id === 'slide' ? change(11 * base, 14 * base) : change(ticks * base, ticks * (base + 0.22 * 17 / 60))
        const early = id === 'dash' && !known(id) && !kit.veteranControls && kit.profileLevel < 2
        return (early ? 'Unlock Dash now · ' : 'Full dash · ') + range + ' m'
      }
      case 'brace':
        return 'Guard per second · ' + pair((s) => s.standing.guardRecovery)
      case 'shelter':
        return 'Revive · ' + Math.ceil(stats.health / 4) + ' of ' + stats.health + ' HP'
      case 'gather':
      case 'lodestone':
        return 'Pickup radius · ' + pair((s) => s.standing.reach) + ' m'
      case 'surge':
        return 'Charge per kill · ' + added(stats.charge, 0.35)
      case 'pulse':
      case 'array':
        return '2 s base timer · ' + pair((s) => 2 * s.standing.cooldown) + ' s'
      case 'relay':
      case 'duplex':
        return 'Auto slots · ' + (kit.veteranControls ? '6 (veteran)' : pair((s) => s.standing.automaticSlots))
      case 'trinity':
        return 'Passive slots · ' + (kit.veteranControls ? 'Unlimited (veteran)' : pair((s) => s.standing.passiveSlots))
      case 'second-look':
        return 'Redraws · ' + added(stats.rerolls, 1)
      case 'sling': {
        // The weapon school's carry perk applies to base reserve before Back sling.
        const ammo = WEAPON_SPECS[gun].reserve
        const base = sim.study?.skills[gun]?.carry ? Math.ceil(ammo * 1.15 - 1e-8) : ammo
        const { items, equipped } = game.state.inventory
        const title = ITEMS[items.find(item => item.id === equipped.ranged)?.kind ?? 'pistol'].label
        return title + ' reserve · ' + change(base, Math.ceil(base * 1.12))
      }
      case 'critical':
        return 'Blade · hit 8 · ' + change(blade, blade * 1.5)
      case 'supercrit':
        return 'Blade · critical 2 · ' + change(blade * 1.5, blade * 2)
      case 'megacrit':
        return 'Blade · critical 4 · ' + change(blade * 2, blade * 3)
      case 'aurora':
      case 'ignition': {
        const key = id === 'aurora' ? 'aura' : 'meteor'
        // These are starter powers, not vault discoveries.
        return 'First pick · rank ' + change(openingRank(key, 0, 1, []), openingRank(key, 0, 1, [id]))
      }
      case 'fuse':
      case 'apex': {
        const rank = id === 'apex' ? MAX_RANK : 1
        const damage = pair((s) => parseFloat(s.tabletMetric('aura', rank, 0)!))
        return 'Rune Guard ' + rank + ' · ' + damage + ' per pulse'
      }
    }
  }

  return (key: Skill) => {
    if (!readings.has(key)) readings.set(key, compare(key))
    return readings.get(key)
  }
}
