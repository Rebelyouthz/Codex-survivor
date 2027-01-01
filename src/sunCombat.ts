import { SWORD_POWER, swordBeats, swordSide, swordTransfer } from './swordChain.ts'
import { canJump, JUMP_METRES, JUMP_CARRY } from './electric.ts'
import { isFieldWeapon } from './fieldWeapons.ts'
import { MAX_PASSES, remainingEnergy } from './penetration.ts'
import { fan, cuts } from './choke.ts'
import { Prestige } from './vaults.ts'
import { WEAPON_SPECS, type CombatOptions, type WeaponId, type ElementId } from './combat.ts'
import { planDemise } from './demise.ts'
import { SUN_FOOT } from './sunGuard.ts'
import type { SunEnemy } from './sunBody.ts'

/** Travel starts at the muzzle. Both the damage and the visible impact
 * must switch on the same side of each weapon's threshold. */
export function sunTravel(distance: number) {
  return Math.max(0, distance - .42)
}

export function sunPayload(weapon: WeaponId, distance: number) {
  if (weapon === 'thornjack') return sunTravel(distance) >= 5
  if (weapon === 'sunjaw') return sunTravel(distance) <= 2.4
}

export const sunHealth = {
  falcon: 112, bast: 68, cult: 68, jackal: 68, priest: 112, oracle: 112, king: 530,
  warden: 68, sobek: 98, scribe: 82, ibis: 82,
} as const satisfies Record<SunEnemy, number>
export const finishFraction = 0.05
export const sunWaves: readonly (readonly SunEnemy[])[] = [
  ['bast', 'warden', 'jackal'],
  ['falcon', 'sobek', 'scribe', 'bast'],
  ['king'],
  ['jackal', 'oracle'],
]

// The west canal and east fire lanes keep the same hall budget and two
// casters. Sobek takes 30 HP from the new caster, never from the boss room.
const canalHall = ['ibis', 'sobek', 'priest', 'bast'] as const
export function sunHall(route: number): readonly SunEnemy[] {
  return route === 1 ? canalHall : sunWaves[1]
}

/** A highlighted annulus leaves a safe eye. The boundary uses the same radius as the warning. */
export const SUN_EYE = 0.46
export function sunContact(distance: number, radius: number, annulus: boolean) {
  return distance < radius + SUN_FOOT && (!annulus || distance > radius * SUN_EYE)
}

/** The guard commits to the warned spot, stopping within blade reach. */
export function jackalStep(u: number, contact: number) {
  const part = Math.max(0, Math.min(1, (u - contact + 0.24) / 0.24))
  return part * part * (3 - 2 * part)
}
const dualPower = 0.9
const twinPower = 0.75
// The temple has its own health scale. A centred opening phrase keeps
// 75% of the former 29 + 29 + 49 before equipment bonuses.
const bladePower = (29 + 29 + 49) * SWORD_POWER / swordBeats.slice(0,3).reduce((sum,b) => sum + b.weight,0)

// The chamber estimate only credits direct hits at 7 m. Round up per target
// before allowing for 80% accuracy. The finishing move consumes no ammunition.
function chamberRounds(slot: SunRack['active']) {
  const cost = slot.dual ? 2 : 1
  const damage = slot.damage(true, false, 7) * (slot.dual ? 2 * dualPower : slot.twin ? 1 + twinPower : 1)
  let hits = 0
  for (const role of sunWaves[2]) {
    const hp = sunHealth[role] * (role === 'king' ? 1 - finishFraction : 1)
    hits += Math.ceil(hp / damage)
  }
  return cost * Math.ceil(hits / 0.8)
}

export function sunKit(kit: CombatOptions) {
  const gun = kit.starter && kit.starter !== 'katana' ? kit.starter : 'pistol'
  const spec = WEAPON_SPECS[gun]
  const bonus = (id: WeaponId) =>
    Math.max(0.92, Math.min(1.52, Math.sqrt((kit.damageMultiplier ?? 1) * (kit.bonuses?.[id]?.damage ?? 1))))
  const period = Math.max(
    0.08,
    spec.cadence / Math.min(1.25, (kit.bonuses?.[gun]?.speed ?? 1) * (kit.attackSpeed ?? 1)),
  )
  const loaded = kit.weaponAmmo?.[gun] ?? kit.ammo
  const ammo = !loaded || loaded === 'standard' ? kit.weaponElements?.[gun] : loaded
  const element: ElementId =
    gun === 'needler' ? 'poison' :
    gun === 'frost' || gun === 'slugger'
      ? 'ice'
      : gun === 'arcfork' || gun === 'storm' || gun === 'prism'
        ? 'electric'
        : gun === 'flame' || gun === 'sun' || gun === 'flaregun' || gun === 'sunjaw'
          ? 'fire'
          : ammo === 'fire' || ammo === 'ice' || ammo === 'poison' || ammo === 'electric'
            ? ammo
            : 'physical'
  // Giza carries the weapon bench loadout, not run-card ranks. A cartridge
  // conducts once to its nearest neighbour instead of splashing the room.
  const jump = element === 'electric' && canJump(gun) ? JUMP_CARRY : 0
  const spread = spec.pellets > 1
  const die = gun === 'shotgun' ? (kit.shotChoke ?? 'echo') : 'echo'
  const pattern = fan(spec.pellets, die)
  const field = isFieldWeapon(gun)
  // Giza resolves a shot immediately against a distance-sorted line. Preserve
  // the field weapon's body budget and compound loss over that single line.
  const native = gun === 'thornjack' ? 1 : gun === 'railgun' ? 3 : gun === 'crossbow' || gun === 'chakram' ? 2 : 0
  const passes = field
    ? Math.min(MAX_PASSES, native + Number(ammo === 'armor') + Number(!!kit.patterns?.[gun]?.barrel))
    : 0
  const carry: number[] = []
  for (let i = 0; i < passes; i++)
    carry.push((carry[i - 1] ?? 1) * (gun === 'chakram' ? 1 : remainingEnergy(i + 1)))
  const width = pattern.width * (kit.bonuses?.[gun]?.precision ?? 1)
  const power =
    Math.min(61, Math.max(41, (0.55 * spec.damage * spec.pellets) / spec.cadence)) * spec.cadence * bonus(gun)
  return {
    gun,
    jump,
    round: loaded ?? 'standard',
    period,
    element,
    blade: kit.bladeElement ?? 'physical',
    spread,
    width,
    pellets: pattern.count,
    traces: spread ? (field || gun === 'shotgun' ? pattern.count : 3) : 1,
    carry,
    health: Math.round(Math.min(165, Math.max(100, kit.maxHealth ?? 100))),
    damage(bullet: boolean, step: number | false, distance: number, precision = 1, angle = 0) {
      if (!bullet) {
        const n = step || 1
        const share = swordTransfer(n, swordSide(n) * Math.sin(angle), Math.cos(angle), n === 5 ? 'stab' : '')
        return bladePower * swordBeats[n - 1].weight * share *
          bonus('katana') * (kit.skills?.includes('keen') ? 1.14 : 1)
      }
      const fraction = spread ? Math.max(0.39, Math.min(1, 1.3 - distance * 0.086 * width * precision)) : 1
      const extra = sunPayload(gun, distance) ? (gun === 'sunjaw' ? 1.35 : 1.4) : 1
      return power * extra * (spread ? (cuts[die].power * Math.ceil(pattern.count * fraction)) / pattern.count : 1)
    },
    secondary(distance: number, dot: number, fromFirst: number) {
      if (gun === 'flaregun') return fromFirst <= 1.65 ? .4 : 0
      if (gun === 'rocket' || gun === 'mortar') return fromFirst < 3.6 ? 0.8 - fromFirst * 0.15 : 0
      if (!jump && element === 'electric' && fromFirst < JUMP_METRES) return 0.43
      if (spread && distance < 8 && dot > Math.cos(spec.spread * width)) return 0.44
      if (!field && (gun === 'rifle' || gun === 'prism' || ammo === 'armor') && dot > 0.996) return 0.68
      return 0
    },
  }
}

// Temple targeting is independent of expedition hunts. A later cut in the
// death animation must not change the original flash or reaction.
const targets = {
  core: { zone: 'core', part: 'body' },
  arm: { zone: 'arm', part: 'right' },
  leg: { zone: 'leg', part: 'legL' },
  head: { zone: 'head', part: 'head' },
} as const
export function sunTarget(weapon: WeaponId, combo: number, execute = false, edge = 0) {
  if (execute) return targets.head
  if (weapon !== 'katana') return targets.core
  if (combo === 3 || combo === 6 || (combo === 1 && edge < -.54)) return targets.leg
  if (combo === 5) return targets.core
  if (combo === 7) return edge > .24 ? targets.head : targets.core
  if (combo === 4 || edge > .62) return targets.head
  return combo === 1 || edge < -.46 ? targets.arm : targets.core
}

export function sunDamage(foe: { hp: number; max: number }, damage: number, boss: boolean, execute = false) {
  const threshold = foe.max * finishFraction
  // Only a king already in the finish window accepts an execution. During
  // that window a second ordinary hit cannot spend the remaining HP.
  const inWindow = boss && foe.hp <= threshold
  if (foe.hp <= 0 || execute !== inWindow) return
  const remaining = execute ? 0 : Math.max(0, foe.hp - damage)
  const opensFinish = boss && !execute && remaining <= threshold
  const hp = opensFinish ? Math.max(1, remaining) : remaining
  return { hp, opensFinish, trauma: (foe.hp - hp) / foe.max }
}

export function sunDeath(
  weapon: WeaponId,
  element: ElementId,
  combo: number,
  dir: number,
  heading: number,
  boss: boolean,
  distance: number,
  seed: number,
  conducted = false,
  edge = 0,
  responseVariant?: number,
) {
  const slash = weapon === 'katana' && !boss && combo
  const side = slash ? -swordSide(combo) * (.44 + .39 * Math.abs(edge)) : Math.sin(dir - heading)
  const { zone } = sunTarget(weapon, combo, boss, edge)
  return planDemise(
    {
      type: 'kill',
      source: conducted ? 'round-arc' : slash && combo === 3 ? 'launch' : undefined,
      bladeCut: slash ? combo === 3 ? 'rising' : combo === 5 ? 'stab' : undefined : undefined,
      responseVariant,
      targetId: seed,
      x: 0,
      y: 0,
      z: 0,
      power: 1,
      dx: Math.sin(dir),
      dy: Math.cos(dir),
      weapon,
      element,
      zone,
      eccentricity: side,
      bladeStep: combo,
    },
    { height: boss ? 3.6 : 1.9, inside: 'blood' },
    seed,
    distance,
  )
}

export const finishSeconds = 3.65
const settleSeconds = 0.36
// Require release after the opening, so holding fire cannot choose a finisher.
export function finishInput(age: number, armed: boolean, blade: boolean, shot: boolean) {
  if (age >= finishSeconds) return 'miss'
  if (age < settleSeconds || !armed) return
  if (blade) return 'blade'
  if (shot) return 'shot'
}

// Touch events can both land between two fixed updates. Once the attack
// that opened the duel is released, keep the first new tap through the zoom.
export class SunFinishWindow {
  age = 0
  armed = false
  retrying = false
  private pending?: 'blade' | 'shot'
  get left() {
    return Math.max(0, finishSeconds - this.age)
  }
  press(code: string) {
    if (!this.armed || this.pending) return
    if (code === 'KeyJ' || code === 'KeyF') this.pending = 'blade'
    else if (code === 'KeyK') this.pending = 'shot'
  }
  blur() {
    this.pending = undefined
    this.armed = false
  }
  tick(dt: number, blade: boolean, shot: boolean) {
    if (!this.armed) {
      if (blade || shot) return
      this.armed = true
    }
    if (blade || shot) this.press(blade ? 'KeyJ' : 'KeyK')
    // An input on the last displayed frame still counts.
    const action = finishInput(this.age, this.armed, this.pending === 'blade', this.pending === 'shot')
    if (action) return action
    this.age += dt
    if (this.age >= finishSeconds) {
      this.age = 0
      this.retrying = true
      this.blur()
      return 'miss'
    }
  }
}

/** Two deliberate inputs. The first sets a path. The second follows the
 * step into the king's guard. Neither a held trigger nor a retry can carry
 * an old press over the cut. Actions run in seconds even at 30 Hz. */
export class SunExecution {
  private input = new SunFinishWindow()
  phase: 'choose' | 'close' | 'aim' | 'strike' = 'choose'
  choice?: 'blade' | 'shot'
  shotTime = 0
  elapsed = 0
  aimTime = 0
  get prompt() { return this.phase === 'choose' || this.phase === 'aim' ? this.input : undefined }
  get speed() {
    if (this.prompt) return .16
    const toHit = Math.abs(this.elapsed - (this.choice === 'blade' ? .87 : .78))
    const s = Math.min(1, toHit / .14)
    return .32 + .68 * s * s * (3 - 2*s)
  }
  press(code: string) { this.prompt?.press(code) }
  blur() { this.input.blur() }
  tick(dt: number, blade: boolean, gun: boolean) {
    this.shotTime += dt
    if (this.phase === 'strike') {
      this.elapsed += dt * this.speed
      return
    }
    if (this.phase === 'close') {
      this.elapsed = Math.min(.31, this.elapsed + dt)
      if (this.elapsed >= .31) {
        this.phase = 'aim'
        this.input = new SunFinishWindow()
        // A held trigger must be released. Otherwise capture the very
        // first press between this frame and the next simulation tick.
        this.input.tick(0, blade, gun)
      }
      return
    }
    if (this.phase === 'aim') {
      this.aimTime += dt
      // End on the planted front boot, before the launch. Timing out
      // cannot pull Liv back to the start of the approach.
      this.elapsed = .31 + .04 * (1 - Math.exp(-this.aimTime * 2.4))
    }
    const action = this.input.tick(dt, blade, gun)
    if (!action || action === 'miss') return
    if (this.phase === 'choose') {
      this.choice = action
      this.phase = 'close'
    } else if (action === this.choice) this.phase = 'strike'
    else this.input.blur()
  }
}

export class SunRack {
  slots: ReturnType<typeof this.pack>[]
  private cacheTaken = false
  private supplied = false
  slot = 0
  reload = 0
  get reloadProgress() {
    return this.reload ? 1 - this.reload / WEAPON_SPECS[this.active.gun].reload : 0
  }
  volley = 0
  prestige: Prestige
  constructor(gear: CombatOptions) {
    this.prestige = new Prestige(gear.prestige, gear.locks, gear.splitAim, gear.reverse, gear.earn)
    this.slots = [this.pack(gear)]
    for (const gun of [
      gear.skills?.includes('harness') && gear.reserveWeapon,
      gear.mirrorStitch && gear.mirrorWeapon,
    ]) {
      if (
        gun &&
        gun !== 'katana' &&
        !this.slots.some((s) => s.gun === gun) &&
        (!gear.unlockedManuals || gear.unlockedManuals.includes(gun))
      )
        this.slots.push(this.pack({ ...gear, starter: gun }))
    }
  }
  private pack(gear: CombatOptions) {
    const kit = sunKit(gear)
    const spec = WEAPON_SPECS[kit.gun]
    const max = spec.magazine + (gear.bonuses?.[kit.gun]?.magazine ?? 0)
    const dual = kit.gun === 'smg' && !!gear.prestige
    const twin = kit.gun === 'pistol' && gear.skills?.includes('dual-wield')
    return {
      ...kit,
      rail: !!gear.patterns?.[kit.gun]?.barrel,
      indexed: !!gear.patterns?.[kit.gun]?.magazine,
      opening: 0,
      precision: 1,
      sunBonus: (gear.stones?.[kit.gun]?.[0] ?? 0) / 100,
      period: dual ? (kit.period * 0.15) / spec.cadence : kit.period,
      max,
      ammo: max,
      reserve: spec.reserve,
      dual,
      twin,
    }
  }
  get active() {
    return this.slots[this.slot]
  }
  get empty() {
    return this.slots.every((g) => !g.ammo && !g.reserve)
  }
  useBlade(blade: boolean, fire: boolean) {
    return blade || (fire && this.empty)
  }
  openCache() {
    if (this.cacheTaken) return 0
    this.cacheTaken = true
    this.active.reserve += this.active.max
    return this.active.max
  }
  supplyChamber() {
    if (this.supplied) return 0
    this.supplied = true
    // One allowance per expedition. Credit other guns in fractions of the
    // room they can cover. Cache rounds already belong to the live reserve.
    const gun = this.active
    const budget = chamberRounds(gun)
    let remaining = budget - gun.ammo - gun.reserve
    for (const other of this.slots) {
      if (other !== gun) remaining -= ((other.ammo + other.reserve) * budget) / chamberRounds(other)
    }
    const added = Math.max(0, Math.ceil(remaining))
    gun.reserve += added
    return added
  }
  step(dt: number) {
    if (this.reload) {
      this.reload = Math.max(0, this.reload - dt)
      if (!this.reload)
        for (const g of this.slots) {
          const n = Math.min(g.max - g.ammo, g.reserve)
          g.ammo += n
          g.reserve -= n
        }
    }
    if (!this.active.ammo && !this.reload) {
      const n = this.slots.length
      for (let offset = 1; offset < n; offset++) {
        const next = (this.slot + n + (this.prestige.reverse ? -offset : offset)) % n
        if (this.slots[next].ammo > 0) {
          this.slot = next
          this.active.opening = this.active.indexed ? 2 : 0
          return
        }
      }
      const first = this.prestige.reverse
        ? this.slots.indexOf([...this.slots].reverse().find((g) => g.reserve > 0)!)
        : this.slots.findIndex((g) => g.reserve > 0)
      if (first >= 0) {
        this.slot = first
        this.reload = WEAPON_SPECS[this.active.gun].reload
      }
    }
  }
  fire() {
    const gun = this.active
    if (!gun.ammo || this.reload) return
    gun.precision = gun.opening > 0 ? 0.65 : 1
    if (gun.opening > 0) gun.opening--
    const two = gun.dual && gun.ammo >= 2
    const boost = gun.max - gun.ammo < Math.ceil(gun.max / 3) ? 1 + gun.sunBonus : 1
    gun.ammo -= two ? 2 : 1
    if (!gun.ammo) this.prestige.empty(gun.gun)
    const right = (gun.dual ? dualPower : 1) * boost,
      left = (two ? dualPower : gun.twin ? twinPower : 0) * boost
    return { right, left, arc: left && this.prestige.rank && ++this.volley % 6 === 0 ? 0.35 * (right + left) : 0 }
  }
}

// Browser clocks often alternate 16.6 and 16.7 ms at 60 Hz. Keep the
// original elapsed time but avoid running an entire extra pose for 0.03 ms.
export function sunSteps(seconds: number) {
  return Math.ceil((seconds * 1000) / 17)
}
