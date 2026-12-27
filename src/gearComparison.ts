import { fan } from './choke.ts'
import { CombatSim, WEAPON_SPECS } from './combat.ts'
import { specialistFit, weapons } from './equipment.ts'
import { heroKit } from './heroKit.ts'
import { fittedGems, gemKind, gems } from './paths.ts'
import { carried, EQUIPMENT_SLOTS, ITEMS, Progression, RARITIES, type Item, type ProgressionState } from './progression.ts'
import { affordable, PROVISIONS, type ProvisionId } from './provisions.ts'
import { SET_IDS, SETS } from './sets.ts'

/** Find a new grade to inspect, never assume that the higher grade wins.
 * This also runs for the camp badge, so defer combat calculations until the player opens it. */
export function comparisonTarget({ inventory }: ProgressionState) {
  const active = carried(inventory)
  const worn = inventory.items.filter(i => active.has(i.id))
  for (const slot of EQUIPMENT_SLOTS) {
    const current = worn.find(i => i.id === inventory.equipped[slot])
    if (!current) continue
    const candidate = inventory.items.find(
      i => ITEMS[i.kind].slot === slot && !active.has(i.id) && RARITIES.indexOf(i.rarity) > RARITIES.indexOf(current.rarity),
    )
    if (candidate) return candidate
  }
}

function provisions(game: Progression) {
  const { workshop, resources } = game.state
  return game.buildInfo('home').completed ? affordable(workshop.packed, resources) : []
}

function profile(game: Progression, packed: ProvisionId[]) {
  const kit = heroKit(game, 'standard', packed)
  return { kit, stats: new CombatSim({ ...kit, seed: 1 }).standing }
}

type Profile = ReturnType<typeof profile>
type GearChange = {
  label: string
  from: string
  to: string
  delta: string
  better: boolean
}

function reading(label: string, a: number, b: number, digits = 0, unit = '', lower = false): GearChange {
  const suffix = unit === '%' ? '%' : ''
  const from = a.toFixed(digits)
  const to = b.toFixed(digits)
  const delta = Number(to) - Number(from)
  return {
    label,
    from: from + suffix,
    to: to + suffix,
    delta: (delta > 0 ? '+' : delta < 0 ? '−' : '') + Math.abs(delta).toFixed(digits) + (suffix ? ' pp' : unit),
    better: lower ? delta < 0 : delta > 0,
  }
}

const health = (a: number, b: number) => reading('Max HP', a, b, Number.isInteger(a) && Number.isInteger(b) ? 0 : 2)

/** Weapon totals use the same trained, fitted hit as the profile. A shell counts every pellet. */
function weapon(profile: Profile, item: Item) {
  const id = weapons[item.kind]
  const spec = WEAPON_SPECS[id]
  const mod = profile.kit.bonuses[id]
  const pattern = fan(spec.pellets, item.choke)
  return {
    damage: profile.stats.hit(id) * (spec.pellets ? pattern.count * pattern.hit : 1),
    rate: profile.stats.rate * (mod?.speed ?? 1) / spec.cadence,
    capacity: spec.magazine + (mod?.magazine ?? 0),
    spread: spec.spread * pattern.width * (mod?.precision ?? 1) * 360 / Math.PI,
  }
}

/** Preview on a disposable profile with no save callback. Use the actual equip operation
 * so reserve swaps and attached runes behave exactly as they will after Equip. */
export function compareGear(game: Progression, id: string) {
  const { inventory } = game.state
  const find = (key?: string) => inventory.items.find(i => i.id === key)
  const item = find(id)
  if (!item) return
  const slot = EQUIPMENT_SLOTS.find(key => key === ITEMS[item.kind].slot)
  if (!slot) return
  const old = find(inventory.equipped[slot])
  if (old === item) return
  const trial = new Progression(game.state)
  if (!trial.equip(id)) return
  const packed = provisions(game)
  const before = profile(game, packed)
  const after = profile(trial, packed)
  const { stats: a } = before, { stats: b } = after
  const rows = [
    health(a.health, b.health),
    reading('Speed', a.speed, b.speed, 2, ' m/s'),
    reading('Guard', a.guard, b.guard),
    reading('Pickup reach', a.reach, b.reach, 2, ' m'),
    reading('Power', a.damage * 100, b.damage * 100, 2, '%'),
    reading('Attack rate', a.rate * 100, b.rate * 100, 2, '%'),
    reading('Damage over time', a.affliction * 100, b.affliction * 100, 2, '%'),
    reading('Area', a.area * 100, b.area * 100, 2, '%'),
    reading('Dodge', a.dodge * 100, b.dodge * 100, 2, '%'),
    reading('Power cooldown', a.cooldown * 100, b.cooldown * 100, 2, '%', true),
    reading('Better runes', a.luck * 100, b.luck * 100, 2, '%'),
    reading('Dash power', a.dash * 100, b.dash * 100, 1, '%'),
  ]
  if (old && (slot === 'melee' || slot === 'ranged')) {
    const x = weapon(before, old), y = weapon(after, item)
    rows.push(
      reading(slot === 'melee' ? 'Blade strike' : 'Full shot', x.damage, y.damage, 1),
      reading(slot === 'melee' ? 'Swings' : 'Fire rate', x.rate, y.rate, 2, ' /s'),
      reading('Capacity', x.capacity, y.capacity),
      reading('Spread', x.spread, y.spread, 1, '°', true),
    )
  }
  const notes: string[] = []
  if (slot === 'ranged') {
    const active = !!old && !!specialistFit(inventory.items, old, game.state.hero.skills)?.active
    const next = !!specialistFit(inventory.items, item, game.state.hero.skills)?.active
    if (active !== next) notes.push((next ? 'Gain' : 'Lose') + ' Specialist · Central criticals hit the head.')
  }
  for (const set of SET_IDS) {
    const was = before.kit.outfit.sets[set]
    const next = after.kit.outfit.sets[set]
    SETS[set].notes.forEach((effect, index) => {
      const threshold = 2 * (index + 1)
      if ((was >= threshold) !== (next >= threshold))
        notes.push((next > was ? 'Gain ' : 'Lose ') + set + ' ×' + threshold + ' · ' + effect.replace(/^\+/, ''))
    })
  }
  if (old) {
    const rune = find(old.runeId)
    if (rune) notes.push(ITEMS[rune.kind].label + ' stays on ' + ITEMS[old.kind].label + '.')
  }
  const rune = find(item.runeId)
  if (rune) notes.push(ITEMS[rune.kind].label + ' fitted to ' + ITEMS[item.kind].label + '.')
  if (!notes.length) notes.push('No set bonus or rune changes.')
  for (const piece of [old, item]) {
    if (!piece) continue
    const stones = fittedGems(piece).map(n => gems[gemKind(n)])
    if (stones.length) notes.push(ITEMS[piece.kind].label + ' · ' + stones.join(' + '))
  }
  if (packed.length) notes.push('Packed · ' + packed.map(key => PROVISIONS[key].title).join(' + '))
  return { old, rows: rows.filter(row => row.from !== row.to), notes }
}

/** A better plate can improve weapon damage without adding any more health. */
export function guardPreview(game: Progression, base: Item, next: Item) {
  const { inventory } = game.state
  if (!carried(inventory).has(base.id)) return 'Weapon in pack · no change to Max HP'
  const items = inventory.items.map(i => i.id === base.id ? next : i)
  const trial = new Progression({ ...game.state, inventory: { ...inventory, items } })
  const packed = provisions(game)
  const a = profile(game, packed).stats.health, b = profile(trial, packed).stats.health
  const row = health(a, b)
  return 'Max HP ' + row.from + ' → ' + row.to + ' (' + row.delta + ')'
}
