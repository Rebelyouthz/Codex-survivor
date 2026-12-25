import { CombatSim } from './combat.ts'
import { weaponBonuses, weapons } from './equipment.ts'
import { gunProfiles, recoilRate } from './gunProfiles.ts'
import { fittedGems, gemBonus, gemKind } from './paths.ts'
import { recipe } from './patterns.ts'
import { ITEMS, type Item, type ProgressionState } from './progression.ts'

export type PartSlot = 'barrel' | 'magazine'
type Choice = { item: Item; slot: PartSlot; items: readonly Item[]; label: string }
export function rangeChoices(state: ProgressionState): Choice[] {
  const { items, equipped } = state.inventory
  const result: Choice[] = []
  for (const slot of ['barrel', 'magazine'] as const) {
    for (const item of items) {
      const plan = recipe(item.kind, slot)
      if (!plan || plan.required > state.paths.dies || !item.mods[slot]) continue
      result.push({
        item,
        items,
        slot,
        label:
          ITEMS[item.kind].label +
          ' · ' +
          item.rarity +
          ' ' +
          item.level +
          (item.id === equipped.ranged ? ' · Equipped' : '') +
          (item.patterns?.[slot] ? ' · Tuned' : ''),
      })
    }
    // A standard comparison stays available after unlocking the drawing, even when the last part is salvaged.
    const kind = slot === 'barrel' ? 'pistol' : 'shotgun'
    if (state.paths.dies < recipe(kind, slot)!.required) continue
    const part: Item = { kind: slot, level: 1, tier: 1, rarity: 'Common', id: 'part', mods: {} }
    const item: Item = { ...part, kind, id: 'loan', mods: { [slot]: part.id } }
    result.push({ item, slot, items: [item, part], label: ITEMS[kind].label + ' · Sample' })
  }
  return result
}

export type Volley = { tick: number; angles: number[]; ammo: number }
export type RangeResult = {
  volleys: Volley[]
  damage: number[]
  capacity: number
  recoilMs: number
}

/** Yield between ticks so a long burst can be measured without blocking the menu. */
export function* measurePart(choice: Choice, tuned: boolean, dry: boolean, seed: number): Generator<void, RangeResult> {
  const { item, items, slot } = choice
  const id = weapons[item.kind]
  if (!recipe(item.kind, slot) || !item.mods[slot] || id === 'sun' || id === 'storm' || id === 'katana')
    throw new Error('Unsupported weapon')
  const patterns = { ...item.patterns }
  if (tuned) patterns[slot] = true
  else delete patterns[slot]
  const stones: Record<number, number> = {}
  for (const n of fittedGems(item)) stones[gemKind(n)] = gemBonus(n, true)
  const { sim, targets, step } = CombatSim.firingLane(id, seed, dry, {
    bonuses: { [id]: weaponBonuses(items, { ...item, patterns }) },
    patterns: { [id]: patterns },
    stones: { [id]: stones },
    shotChoke: item.kind === 'shotgun' ? item.choke : undefined,
  })
  const capacity = sim.player.magazine
  const volleys: Volley[] = []
  for (let i = 0; i < 240; i++) {
    yield
    step(volleys.length)
    if (sim.events.some((e) => e.type === 'attack' && e.weapon === id)) {
      const angles: number[] = []
      for (let j = sim.nextProjectile(0); j >= 0; j = sim.nextProjectile(j + 1)) {
        const shot = sim.projectiles[j]
        if (shot.bornTick === sim.tick && shot.weapon === id) angles.push(Math.atan2(shot.vy, shot.vx))
      }
      volleys.push({ tick: sim.tick, angles, ammo: sim.player.magazine })
    }
    if (volleys.length === 3 && !sim.projectileCount) break
  }
  if (volleys.length !== 3 || sim.projectileCount || volleys.some((v) => !v.angles.length))
    throw new Error('Incomplete burst')
  return {
    capacity,
    volleys,
    damage: targets.map((t) => t.maxHealth - t.health),
    recoilMs: (1000 * Math.log(10)) / recoilRate(gunProfiles[id].settle, sim.training.steady),
  }
}
