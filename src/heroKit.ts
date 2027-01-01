import { prepareSpell } from './spells.ts'
import { inlaid, sealFor, type Seal } from './clinic.ts'
import type { PrestigeEvent } from './vaults.ts'
import { fittedGems, gemKind, gemBonus } from './paths.ts'
import { packedGains, type ProvisionId } from './provisions.ts'
import { CombatSim, WEAPON_SPECS, type AmmoId, type CombatOptions, type WeaponId } from './combat.ts'
import { artifactGate, surveyRelics } from './coffer.ts'
import { GEAR, specialistFit, weaponBonuses, weapons } from './equipment.ts'
import { outfit, outfitStats } from './outfit.ts'
import {
  ATTRIBUTE_CAPS,
  ATTRIBUTE_GAINS,
  ATTRIBUTES,
  HERO,
  ITEMS,
  petBuild,
  Progression,
  RARITIES,
  discoveriesFor,
  type Attribute,
  type ProgressionState,
} from './progression.ts'
import { petGift, type PetGift } from './pets.ts'
import { relicPower } from './reliquary.ts'

/**
 * Everything the saved profile brings into a fight. Runs, the camp and the
 * profile page all build Liv here, so the page can never show other numbers
 * than the ones she fights with.
 */
/** A blade taken to the stone before she left. */
type Blade = ReturnType<typeof weaponBonuses>
const honed = (blade: Blade, more: number): Blade =>
  more ? { ...blade, damage: (blade.damage ?? 1) * (1 + more) } : blade

export function heroKit(progression: Progression, ammo: AmmoId = 'standard', packed: readonly ProvisionId[] = []) {
  const bag = packedGains(packed)
  const profile = progression.state
  const { items, equipped } = profile.inventory
  const ranged = items.find((item) => item.id === equipped.ranged)
  const melee = items.find((item) => item.id === equipped.melee)
  const bladeRune = items.find((item) => item.id === melee?.runeId)
  const firearm = weapons[ranged?.kind ?? 'pistol'] ?? 'pistol'
  const mirror = items.find((i) => i.id === profile.inventory.holsters?.mirror)
  const selected = [ranged, items.find((i) => i.id === profile.inventory.holsters?.harness), mirror]
  const weaponElements: CombatOptions['weaponElements'] = {}
  const fitted: CombatOptions['bonuses'] = {}
  for (const item of selected) {
    if (!item) continue
    const id = weapons[item.kind]
    fitted[id] = weaponBonuses(items, item)
    if (specialistFit(items, item, profile.hero.skills)?.active) fitted[id].specialist = true
    const rune = items.find((i) => i.id === item.runeId)
    if (rune?.kind === 'ember-rune') weaponElements[id] = 'fire'
    if (rune?.kind === 'frost-rune') weaponElements[id] = 'ice'
  }
  const bodyStones = Object.values(outfit(profile.inventory)).flatMap(fittedGems)
  function boost(kind: number) {
    const stone = bodyStones.find((id) => gemKind(id) === kind)
    return stone == null ? 0 : gemBonus(stone, false)
  }
  const patterns: CombatOptions['patterns'] = {}
  const stones: CombatOptions['stones'] = {}
  for (const item of [...selected, melee]) {
    if (!item) continue
    if (item.patterns) patterns[weapons[item.kind]] = { ...item.patterns }
    for (const n of fittedGems(item)) {
      const kind = gemKind(n)
      if (kind === 0 || kind >= 3) (stones[weapons[item.kind]] ??= {})[kind] = gemBonus(n, true)
    }
  }
  const attrs = profile.hero.attributes
  const camps = progression.bonuses()
  const friend = profile.pets.find((pet) => pet.assignment === 'expedition')
  const lent = friend && petGift(petBuild(friend))
  const from = (kind: PetGift) => (lent?.kind === kind ? lent.value : 0)
  return {
    afterice: profile.paths.station === 3,
    countercall: profile.paths.kitchen === 3,
    prestige: profile.paths.prestige,
    locks: profile.paths.locks,
    splitAim: profile.paths.split,
    reverse: profile.paths.reverse,
    earn: (event: PrestigeEvent) => progression.earnPrestige(event),
    mirrorStitch: profile.paths.mirror >= 3,
    chalkFracture: profile.paths.archive >= 3,
    expedition: true,
    ownedKinds: items.map((i) => i.kind),
    petCount: profile.pets.length,
    fieldGuns: profile.blueprints
      .filter((k) => ITEMS[k].slot === 'ranged')
      .map((kind) => ({ kind, label: ITEMS[kind].label })),
    profileLevel: profile.hero.level,
    veteranControls: profile.veteranControls,
    discoveries: discoveriesFor(profile),
    trackedPair: profile.workshop.fusion,
    disciplines: profile.disciplines,
    deeds: profile.deeds,
    stations: profile.workshop.stations,
    spell: prepareSpell(profile.workshop.grimoire),
    skills: profile.hero.skills,
    stones,
    bodyGems: [0, 0, boost(2) * 2, boost(3), boost(4), boost(5), boost(6)],
    weaponElements,
    patterns,
    shotChoke: selected.find((i) => i?.kind === 'shotgun')?.choke,
    mirrorWeapon: mirror ? weapons[mirror.kind] : undefined,
    reserveWeapon: profile.reserveWeapon ? weapons[profile.reserveWeapon] : undefined,
    tuning: profile.tuning,
    reach: attrs.reach,
    resonance: attrs.resonance,
    haste: attrs.haste,
    grit: attrs.grit,
    luck: attrs.luck + from('luck') + bag.luck,
    evasion: attrs.evasion + from('evasion'),
    area: attrs.area,
    affliction: attrs.affliction,
    starter: ranged ? firearm : undefined,
    unlockedManuals: profile.blueprints.map((id) => weapons[id]).filter(Boolean),
    // Every weapon, even one drawn as a card mid-run, starts as bare gear; equipped gear carries its upgrades.
    bonuses: {
      ...Object.fromEntries(Object.keys(WEAPON_SPECS).map((id) => [id, weaponBonuses(items)])),
      katana: honed(weaponBonuses(items, melee), bag.blade),
      ...fitted,
    },
    bladeElement: bladeRune?.kind === 'ember-rune' ? 'fire' : bladeRune?.kind === 'frost-rune' ? 'ice' : undefined,
    // Liv starts fragile; the camp, gear, attributes and implants are what make her strong.
    programs: profile.workshop.activePrograms,
    implants: profile.clinic.ranks,
    outfit: inlaid(outfitStats(outfit(profile.inventory)), sealFor(profile.clinic.ranks, profile.clinic.seal)),
    temperHealth: true,
    maxHealth:
      (1 + boost(2) / 100) *
      (boost(0) +
        HERO.health +
        camps.health +
        (Number(!!melee?.mods.guard) + Number(selected.some((i) => i?.mods.guard))) * GEAR.guard +
        attrs.vitality * ATTRIBUTE_GAINS.vitality +
        Math.round(from('health')) +
        bag.health),
    movement: attrs,
    moveSpeed: (1 + boost(1) / 100) * (HERO.speed + camps.speed + attrs.agility * ATTRIBUTE_GAINS.agility + bag.speed),
    rerolls: bag.rerolls,
    damageMultiplier:
      HERO.damage +
      camps.damage +
      attrs.strength * ATTRIBUTE_GAINS.strength +
      attrs.precision * ATTRIBUTE_GAINS.precision +
      RARITIES.indexOf(profile.hero.rarity) * 0.05 +
      from('damage'),
    plummet: profile.hero.level >= artifactGate && profile.coffer.equipped.includes(surveyRelics.plummet),
    band: profile.hero.level >= artifactGate && profile.coffer.equipped.includes(surveyRelics.band),
    needle: profile.hero.level >= artifactGate && profile.coffer.equipped.includes(surveyRelics.needle),
    attuned: camps.power,
    relic: profile.hero.level >= artifactGate ? relicPower(profile.coffer) : undefined,
    pet: friend && petBuild(friend),
    ammo,
    dashMultiplier: 1 + Number(!!melee?.mods.sheath) * 0.16 + Number(profile.hero.skills.includes('dash')) * 0.22,
    attackSpeed: 1 + camps.rate + from('rate') + bag.rate,
  } satisfies CombatOptions
}

/** The ranged weapon Liv takes along, or the pistol she would pick up first. */
export function sidearm(progression: Progression): WeaponId {
  const { items, equipped } = progression.state.inventory
  return weapons[items.find((item) => item.id === equipped.ranged)?.kind ?? 'pistol'] ?? 'pistol'
}

export const standing = (progression: Progression) => new CombatSim({ ...heroKit(progression), seed: 1 }).standing

export type Reading = {
  icon: string
  label: string
  from: number
  to: number
  /** How to write the number. */
  text: (value: number) => string
  /** Smaller is better, as with damage taken or waiting. */
  lower?: boolean
}
export type ReadingGroup = { title: string; rows: Reading[] }

const whole = (v: number) => String(Math.round(v))
const tenth = (v: number) => (Math.round(v * 10) / 10).toFixed(1)
const percent = (v: number) => Math.round(v * 1000) / 10 + '%'
const seconds = (v: number) => v.toFixed(2) + ' s'
const meters = (v: number) => v.toFixed(2) + ' m'
const pace = (v: number) => v.toFixed(2) + ' m/s'

/** Preview just the body circuit, including tempered HP, sprint scaling and
 * the combined Luck cap. The work is deferred until a player touches a seal. */
export function sealPreview(progression: Progression, choice?: Seal): Reading[] {
  const { inventory, clinic } = progression.state
  const kit = heroKit(progression)
  const before = new CombatSim({ ...kit, seed: 1 }).standing
  const body = inlaid(outfitStats(outfit(inventory)), sealFor(clinic.ranks, choice))
  const after = new CombatSim({ ...kit, outfit: body, seed: 1 }).standing
  const readings = [
    { icon: 'heart', label: 'Health', from: before.health, to: after.health, text: whole },
    { icon: 'agility', label: 'Speed', from: before.speed, to: after.speed, text: pace },
    { icon: 'tempo', label: 'Attack rate', from: before.rate, to: after.rate, text: percent },
    { icon: 'luck', label: 'Better runes', from: before.luck, to: after.luck, text: percent },
  ]
  return readings.filter(row => change(row))
}

/** Liv on her first night next to Liv today, stat for stat. */
export function heroSheet(progression: Progression, gunName: string): ReadingGroup[] {
  const now = standing(progression)
  const then = standing(new Progression())
  const gun = sidearm(progression)
  const row = (
    icon: string,
    label: string,
    pick: (s: typeof now) => number,
    text: Reading['text'],
    lower?: boolean,
  ): Reading => ({ icon, label, from: pick(then), to: pick(now), text, lower })
  return [
    {
      title: 'Attack',
      rows: [
        // Counted from her first night, so the page starts at a plain 100 %.
        row('strength', 'Damage', (s) => s.damage / then.damage, percent),
        row('katana', 'Blade strike', (s) => s.hit('katana'), tenth),
        row(
          gun === 'machineGun' ? 'machinegun' : gun === 'rocket' ? 'launcher' : gun,
          gunName + ' shot',
          (s) => s.hit(gun),
          tenth,
        ),
        row('tempo', 'Attack rate', (s) => s.rate, percent),
        row('span', 'Area of effect', (s) => s.area, percent),
        row('linger', 'Damage over time', (s) => s.affliction, percent),
        row(
          'surge',
          'Special charge per kill',
          (s) => s.charge,
          (v) => v.toFixed(2),
        ),
      ],
    },
    {
      title: 'Survival',
      rows: [
        row('heart', 'Health', (s) => s.health, whole),
        row('guard', 'Guard', (s) => s.guard, whole),
        row(
          'brace',
          'Guard recovery',
          (s) => s.guardRecovery,
          (v) => Number(v.toFixed(2)) + ' /s',
        ),
        row('grit', 'Damage taken', (s) => s.taken, percent, true),
        row('dodge', 'Chance to dodge', (s) => s.dodge, percent),
      ],
    },
    {
      title: 'Movement',
      rows: [
        row('agility', 'Run speed', (s) => s.speed, pace),
        row('stride', 'Time to full speed', (s) => s.takeoff, seconds, true),
        row('wake', 'Time to stop', (s) => s.stopping, seconds, true),
        row('slip', 'Time to turn', (s) => s.turning, seconds, true),
        row('reachblade', 'Speed sideways', (s) => s.strafe, percent),
        row('gather', 'Speed backwards', (s) => s.retreat, percent),
        row('dash', 'Dash power', (s) => s.dash, percent),
      ],
    },
    {
      title: 'Field',
      rows: [
        row('reach', 'Pickup reach', (s) => s.reach, meters),
        row('haste', 'Power cooldown', (s) => s.cooldown, percent, true),
        row('luck', 'Luck · better runes', (s) => s.luck, percent),
        row('wide-draw', 'Manual weapon slots', (s) => s.manualSlots, whole),
        row('field', 'Automatic power slots', (s) => s.automaticSlots, whole),
        row('apex', 'Passive slots', (s) => s.passiveSlots, whole),
        row('second-look', 'Redraws per run', (s) => s.rerolls, whole),
      ],
    },
  ]
}

/** +1 better, -1 worse, 0 the same once written out. */
export function change(row: Reading) {
  if (row.text(row.from) === row.text(row.to)) return 0
  return row.to > row.from !== !!row.lower ? 1 : -1
}

export type AttributeReading = {
  label: string
  now: number
  next: number
  points: number
  cap: number
  full: boolean
  text: (value: number) => string
}
/** What one more point in each attribute does to the body she fights with. */
export function attributeSheet(progression: Progression): Record<Attribute, AttributeReading> {
  const points = progression.state.hero.attributes
  const raise = (ids: readonly Attribute[]) => {
    const state = structuredClone(progression.state) as ProgressionState
    for (const id of ids) state.hero.attributes[id]++
    return standing(new Progression(state))
  }
  const now = standing(progression)
  // Strength and Precision both move damage, so one of them is weighed on its own.
  const next = raise(ATTRIBUTES.filter((id) => id !== 'precision'))
  const sharp = raise(['precision'])
  type Body = typeof now
  const of: Record<Attribute, readonly [string, (s: Body) => number, (v: number) => string]> = {
    strength: ['Damage', (s) => s.damage / HERO.damage, percent],
    precision: ['Damage', (s) => s.damage / HERO.damage, percent],
    area: ['Area of effect', (s) => s.area, percent],
    affliction: ['Damage over time', (s) => s.affliction, percent],
    resonance: ['Special charge per kill', (s) => s.charge, (v) => v.toFixed(2)],
    vitality: ['Health', (s) => s.health, whole],
    grit: ['Damage taken', (s) => s.taken, percent],
    evasion: ['Chance to dodge', (s) => s.dodge, percent],
    haste: ['Power cooldown', (s) => s.cooldown, percent],
    reach: ['Pickup reach', (s) => s.reach, meters],
    luck: ['Better runes', (s) => s.luck, percent],
    agility: ['Run speed', (s) => s.speed, pace],
    acceleration: ['Time to full speed', (s) => s.takeoff, seconds],
    braking: ['Time to stop', (s) => s.stopping, (v) => v.toFixed(3) + ' s'],
    steering: ['Time to turn', (s) => s.turning, seconds],
    strafe: ['Speed sideways', (s) => s.strafe, percent],
    retreat: ['Speed backwards', (s) => s.retreat, percent],
  }
  return Object.fromEntries(
    ATTRIBUTES.map((id) => {
      const [label, pick, text] = of[id]
      const cap = ATTRIBUTE_CAPS[id] ?? Infinity
      const reading: AttributeReading = {
        label,
        now: pick(now),
        next: pick(id === 'precision' ? sharp : next),
        points: points[id],
        cap,
        full: points[id] >= cap,
        text,
      }
      return [id, reading]
    }),
  ) as Record<Attribute, AttributeReading>
}
