export type WeaponId = 'katana' | 'pistol' | 'shotgun' | 'machineGun' | 'rocket'
export type ElementId = 'physical' | 'fire' | 'ice' | 'poison' | 'electric'
export type AmmoId = 'standard' | 'hollow' | 'armor' | ElementId
export type RunStatus = 'active' | 'cards' | 'dead' | 'victory'
export type EnemyKind = 'grunt' | 'shooter' | 'brute' | 'boss'
export type HitZone = 'head' | 'core' | 'arm' | 'leg'
export type EventType = 'attack' | 'hit' | 'kill' | 'hurt' | 'parry' | 'dash' | 'explosion'
  | 'reload' | 'pickup' | 'objective' | 'checkpoint' | 'phase' | 'special'

export interface InputFrame {
  moveX: number
  moveY: number
  aimX: number
  aimY: number
  attack: boolean
  dash?: boolean
  dashX?: number
  dashY?: number
  dashPower?: number
  block?: boolean
  special?: boolean
  specialX?: number
  specialY?: number
  reload?: boolean
  swap?: boolean
  interact?: boolean
}

export interface CombatOptions {
  seed?: number
  stage?: number
  endless?: boolean
  duration?: number
  maxHealth?: number
  damageMultiplier?: number
  moveSpeed?: number
  primary?: WeaponId
  secondary?: WeaponId
  ammo?: AmmoId
  attackSpeed?: number
  dashMultiplier?: number
  element?: ElementId
  pet?: boolean
}

export interface Player {
  x: number
  y: number
  z: number
  health: number
  maxHealth: number
  aimX: number
  aimY: number
  radius: number
  guard: number
  maxGuard: number
  dashCooldown: number
  specialCooldown: number
  invulnerable: number
  magazine: number
  maxMagazine: number
  reserve: number
  reloadTimer: number
  weapon: WeaponId
  blocking: boolean
}
export interface CombatPet {
  x: number
  y: number
  z: number
  flash: number
}
export interface Enemy {
  id: number
  active: boolean
  x: number
  y: number
  z: number
  radius: number
  health: number
  maxHealth: number
  kind: EnemyKind
  flash: number
  telegraph: number
  attackTimer: number
  liftSpeed: number
  knockX: number
  knockY: number
  statusTime: number
  statusElement: ElementId
}
export interface Projectile {
  id: number
  active: boolean
  x: number
  y: number
  z: number
  vx: number
  vy: number
  radius: number
  friendly: boolean
  weapon: WeaponId | 'enemy'
  element: ElementId
  damage: number
  life: number
  hitsRemaining: number
  previousTarget: number
}
export interface Pickup {
  id: number
  active: boolean
  x: number
  y: number
  kind: 'xp' | 'scrap' | 'ore' | 'health'
  value: number
}
export interface CombatEvent {
  type: EventType
  x: number
  y: number
  z: number
  dx: number
  dy: number
  power: number
  weapon: WeaponId | 'enemy'
  element: ElementId
  zone: HitZone
  enemyKind?: EnemyKind
  message?: string
}
export interface CombatObjective {
  id: string
  label: string
  x: number
  y: number
  kind: 'rune' | 'ore' | 'relay'
  progress: number
  target: number
  complete: boolean
}
export interface CardChoice {
  id: string
  title: string
  description: string
  level: number
  nextLevel: number
}

interface WeaponSpec {
  damage: number
  cadence: number
  magazine: number
  reserve: number
  reload: number
  velocity: number
  pellets: number
  spread: number
}

export const WEAPON_SPECS: Readonly<Record<WeaponId, WeaponSpec>> = {
  katana: { damage: 31, cadence: 0.30, magazine: 0, reserve: 0, reload: 0, velocity: 0, pellets: 0, spread: 0 },
  pistol: { damage: 27, cadence: 0.2, magazine: 12, reserve: 108, reload: 0.72, velocity: 36, pellets: 1, spread: 0.025 },
  shotgun: { damage: 11, cadence: 0.52, magazine: 5, reserve: 48, reload: 1.15, velocity: 31, pellets: 7, spread: 0.24 },
  machineGun: { damage: 13, cadence: 0.075, magazine: 36, reserve: 252, reload: 1.24, velocity: 40, pellets: 1, spread: 0.13 },
  rocket: { damage: 105, cadence: 0.76, magazine: 2, reserve: 18, reload: 1.3, velocity: 19, pellets: 1, spread: 0.015 },
}

const CARDS = [
  { id: 'edge', title: 'Skärpa', description: '+18 % vapenskada. Nivå 3 ger genomborrande eld och längre katanasvep.' },
  { id: 'tempo', title: 'Stridstempo', description: '+13 % attackhastighet. Nivå 3 ger snabbare omladdning.' },
  { id: 'stride', title: 'Fassteg', description: '+9 % rörelsefart och kortare dashcooldown.' },
  { id: 'vital', title: 'Livskärna', description: '+18 maxhälsa och återställ 24 hälsa.' },
  { id: 'field', title: 'Resonansfält', description: 'Plocka upp fynd längre bort. Nivå 3 laddar eld med elektricitet.' },
  { id: 'stock', title: 'Fältförråd', description: 'Fyll på ammunition och förläng specialens skadebonus.' },
] as const

const ENEMIES: Record<EnemyKind, { radius: number; health: number; move: number; damage: number; xp: number }> = {
  grunt: { radius: 0.45, health: 44, move: 2.15, damage: 13, xp: 8 },
  shooter: { radius: 0.45, health: 39, move: 1.45, damage: 11, xp: 11 },
  brute: { radius: 0.72, health: 135, move: 1.34, damage: 25, xp: 17 },
  boss: { radius: 1.28, health: 860, move: 1.75, damage: 28, xp: 140 },
}
const STEP = 1 / 60
const TWO_PI = 2 * Math.PI
const CHECKPOINTS = new Set([1, 2, 4, 5, 7, 10])

function limit(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function finite(value: number, fallback: number) {
  return Number.isFinite(value) ? value : fallback
}

function collisionTime(x: number, y: number, dx: number, dy: number, tx: number, ty: number, radius: number) {
  const mx = x - tx
  const my = y - ty
  const distance = mx * mx + my * my - radius * radius
  if (distance <= 0) return 0
  const velocity = dx * dx + dy * dy
  const toward = mx * dx + my * dy
  if (velocity === 0 || toward > 0) return Infinity
  const discriminant = toward * toward - velocity * distance
  if (discriminant < 0) return Infinity
  const time = (-toward - Math.sqrt(discriminant)) / velocity
  return time <= 1 ? time : Infinity
}

function createEnemy(id: number): Enemy {
  return {
    id, active: false, x: 0, y: 0, z: 0, radius: 0, health: 0, maxHealth: 0,
    kind: 'grunt', flash: 0, telegraph: 0, attackTimer: 0, liftSpeed: 0,
    knockX: 0, knockY: 0, statusTime: 0, statusElement: 'physical',
  }
}

function createProjectile(id: number): Projectile {
  return {
    id, active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, radius: 0,
    friendly: false, weapon: 'enemy', element: 'physical', damage: 0, life: 0,
    hitsRemaining: 0, previousTarget: -1,
  }
}

function createPickup(id: number): Pickup {
  return { id, active: false, x: 0, y: 0, kind: 'xp', value: 0 }
}

export class CombatSim {
  readonly player: Player
  readonly pet: CombatPet | null
  readonly enemies = Array.from({ length: 256 }, (_, id) => createEnemy(id))
  readonly projectiles = Array.from({ length: 2048 }, (_, id) => createProjectile(id))
  readonly pickups = Array.from({ length: 256 }, (_, id) => createPickup(id))
  readonly events: CombatEvent[] = []
  readonly objectives: CombatObjective[]
  readonly securedLoot = { scrap: 0, ore: 0, essence: 0 }
  readonly cardLevels: Record<string, number> = {}
  readonly stage: number
  readonly endless: boolean
  readonly duration: number
  readonly arenaRadius = 21

  status: RunStatus = 'active'
  phase = 1
  tick = 0
  score = 0
  combo = 0
  multiplier = 1
  level = 1
  xp = 0
  xpRequired = 24
  cardChoices: CardChoice[] = []

  private randomState: number
  private readonly primary: WeaponId
  private readonly secondary: WeaponId
  private readonly ammo: AmmoId
  private readonly baseElement: ElementId
  private readonly baseMoveSpeed: number
  private readonly baseDamage: number
  private readonly baseAttackSpeed: number
  private readonly baseDashMultiplier: number
  private readonly magazines: Record<WeaponId, number>
  private readonly reserves: Record<WeaponId, number>
  private readonly eventPool: CombatEvent[] = []
  private readonly enemyFree: number[] = this.enemies.map((enemy) => enemy.id).reverse()
  private readonly projectileFree: number[] = this.projectiles.map((projectile) => projectile.id).reverse()
  private readonly pickupFree: number[] = this.pickups.map((pickup) => pickup.id).reverse()
  private readonly activeEnemies: Enemy[] = []
  private readonly activeProjectiles: Projectile[] = []
  private readonly activePickups: Pickup[] = []
  private spawnTimer = 0
  private attackTimer = 0
  private chainTimer = 0
  private lastSource = ''
  private parryTimer = 0
  private counterTimer = 0
  private dashTimer = 0
  private dashVX = 0
  private dashVY = 0
  private moveVX = 0
  private moveVY = 0
  private petTimer = 0
  private bossSpawned = false
  private bossExposed = 0
  private heldDash = false
  private heldSpecial = false
  private heldBlock = false
  private heldReload = false
  private heldSwap = false
  private katanaChain = 0
  private lastObjectiveTick = -1
  private runeDamage = 0
  private runeMove = 0

  constructor(options: CombatOptions = {}) {
    this.randomState = (options.seed ?? 732123) >>> 0 || 732123
    this.stage = limit(Math.floor(finite(options.stage ?? 1, 1)), 1, 3)
    this.endless = options.endless ?? false
    this.duration = Math.max(3, finite(options.duration ?? 1800, 1800))
    this.primary = options.primary ?? 'katana'
    this.secondary = options.secondary ?? (this.primary === 'pistol' ? 'katana' : 'pistol')
    this.ammo = options.ammo ?? 'standard'
    this.baseElement = options.element ?? 'physical'
    this.baseMoveSpeed = Math.max(0, finite(options.moveSpeed ?? 5.2, 5.2))
    this.baseDamage = Math.max(0, finite(options.damageMultiplier ?? 1, 1))
    this.baseAttackSpeed = Math.max(0.1, finite(options.attackSpeed ?? 1, 1))
    this.baseDashMultiplier = limit(finite(options.dashMultiplier ?? 1, 1), 0.4, 2.2)
    this.pet = options.pet ? { x: -0.75, y: 0.65, z: 0.18, flash: 0 } : null
    this.magazines = {
      katana: WEAPON_SPECS.katana.magazine, pistol: WEAPON_SPECS.pistol.magazine,
      shotgun: WEAPON_SPECS.shotgun.magazine, machineGun: WEAPON_SPECS.machineGun.magazine,
      rocket: WEAPON_SPECS.rocket.magazine,
    }
    this.reserves = {
      katana: WEAPON_SPECS.katana.reserve, pistol: WEAPON_SPECS.pistol.reserve,
      shotgun: WEAPON_SPECS.shotgun.reserve, machineGun: WEAPON_SPECS.machineGun.reserve,
      rocket: WEAPON_SPECS.rocket.reserve,
    }
    const health = Math.max(1, finite(options.maxHealth ?? 100, 100))
    this.player = {
      x: 0, y: 0, z: 0, health, maxHealth: health, aimX: 1, aimY: 0, radius: 0.38,
      guard: 70, maxGuard: 70, dashCooldown: 0, specialCooldown: 0, invulnerable: 0,
      magazine: this.magazines[this.primary], maxMagazine: this.magazines[this.primary],
      reserve: this.reserves[this.primary], reloadTimer: 0, weapon: this.primary, blocking: false,
    }
    const objectiveLabels = [
      ['Runsten', 'Kalkåder', 'Tidsrelä'],
      ['Prismasten', 'Glasmalm', 'Spegelrelä'],
      ['Ekosten', 'Isotopåder', 'Ankarrelä'],
    ][this.stage - 1] ?? ['Runsten', 'Kalkåder', 'Tidsrelä']
    this.objectives = [
      { id: 'rune', label: objectiveLabels[0] ?? 'Runsten', kind: 'rune', x: -7, y: -4, progress: 0, target: 126, complete: false },
      { id: 'ore', label: objectiveLabels[1] ?? 'Malm', kind: 'ore', x: 8, y: 4, progress: 0, target: 72, complete: false },
      { id: 'relay', label: objectiveLabels[2] ?? 'Relä', kind: 'relay', x: 4, y: -11, progress: 0, target: 162, complete: false },
    ]
  }

  get elapsed() { return this.tick / 60 }
  get currentWeapon() { return this.player.weapon }

  step(input: InputFrame): void {
    this.events.length = 0
    if (this.status !== 'active') return
    this.tick += 1
    this.advanceTimers()
    this.updateAim(input)
    if (input.swap && !this.heldSwap) this.swap()
    this.updateGuard(Boolean(input.block))
    if (input.dash && !this.heldDash) this.startDash(input)
    this.updateMovement(input)
    if (input.reload && !this.heldReload) this.startReload()
    if (input.special && !this.heldSpecial) this.special(input)
    if (input.attack && !this.player.blocking) this.attack()
    this.heldDash = Boolean(input.dash)
    this.heldSpecial = Boolean(input.special)
    this.heldBlock = Boolean(input.block)
    this.heldReload = Boolean(input.reload)
    this.heldSwap = Boolean(input.swap)
    if (input.interact) this.interact()
    this.updatePacing()
    this.updateEnemies()
    if (this.status !== 'active') return
    this.updateProjectiles()
    if (this.status !== 'active') return
    this.updatePickups()
    if (this.pet) this.updatePet(this.pet)
    if (this.status === 'active' && this.xp >= this.xpRequired) this.openCards()
  }

  chooseCard(id: string): boolean {
    if (this.status !== 'cards') return false
    const choice = this.cardChoices.find((card) => card.id === id)
    if (!choice) return false
    this.cardLevels[id] = choice.nextLevel
    if (id === 'vital') {
      this.player.maxHealth += 18
      this.player.health = Math.min(this.player.maxHealth, this.player.health + 24)
    }
    if (id === 'stock') this.refillAmmo(0.32)
    this.cardChoices = []
    this.status = 'active'
    return true
  }

  interact(): boolean {
    if (this.status !== 'active' || this.lastObjectiveTick === this.tick) return false
    const objective = this.objectives.find((item) => !item.complete
      && Math.hypot(item.x - this.player.x, item.y - this.player.y) <= 1.75)
    if (!objective) return false
    this.lastObjectiveTick = this.tick
    objective.progress += 1
    if (objective.progress < objective.target) return true
    objective.complete = true
    if (objective.kind === 'rune') {
      this.runeDamage = 0.2
      this.runeMove = 0.35
      this.securedLoot.essence += 2
    } else if (objective.kind === 'ore') {
      this.securedLoot.ore += 8
    } else {
      this.bossExposed = 1
      this.securedLoot.scrap += 16
      this.refillAmmo(0.5)
    }
    this.addScore(140, 'objective')
    this.emit('objective', objective.x, objective.y, 0, 140, 0, 0, this.currentWeapon, 'electric', 'core', undefined, objective.label)
    return true
  }

  private random() {
    this.randomState ^= this.randomState << 13
    this.randomState ^= this.randomState >>> 17
    this.randomState ^= this.randomState << 5
    return (this.randomState >>> 0) / 4294967296
  }

  private cardLevel(id: string) { return this.cardLevels[id] ?? 0 }

  private emit(
    type: EventType, x: number, y: number, z: number, power = 1, dx = 0, dy = 0,
    weapon: WeaponId | 'enemy' = this.currentWeapon, element: ElementId = 'physical',
    zone: HitZone = 'core', enemyKind?: EnemyKind, message?: string,
  ) {
    const index = this.events.length
    if (index >= 512) return
    const event = this.eventPool[index] ?? { type, x, y, z, dx, dy, power, weapon, element, zone }
    event.type = type
    event.x = x
    event.y = y
    event.z = z
    event.power = power
    event.dx = dx
    event.dy = dy
    event.weapon = weapon
    event.element = element
    event.zone = zone
    event.enemyKind = enemyKind
    event.message = message
    this.eventPool[index] = event
    this.events.push(event)
  }

  private advanceTimers() {
    const player = this.player
    player.invulnerable = Math.max(0, player.invulnerable - STEP)
    player.dashCooldown = Math.max(0, player.dashCooldown - STEP)
    player.specialCooldown = Math.max(0, player.specialCooldown - STEP)
    this.attackTimer = Math.max(0, this.attackTimer - STEP)
    this.parryTimer = Math.max(0, this.parryTimer - STEP)
    this.counterTimer = Math.max(0, this.counterTimer - STEP)
    this.chainTimer = Math.max(0, this.chainTimer - STEP)
    if (this.chainTimer === 0 && this.combo !== 0) {
      this.combo = 0
      this.multiplier = 1
    }
    if (player.reloadTimer <= 0) return
    player.reloadTimer = Math.max(0, player.reloadTimer - STEP)
    if (player.reloadTimer > 0) return
    const weapon = this.currentWeapon
    const amount = Math.min(player.maxMagazine - player.magazine, this.reserves[weapon])
    this.magazines[weapon] += amount
    this.reserves[weapon] -= amount
    this.syncWeapon()
  }

  private updateAim(input: InputFrame) {
    const x = finite(input.aimX, 0)
    const y = finite(input.aimY, 0)
    const magnitude = Math.hypot(x, y)
    if (magnitude < 0.05) return
    this.player.aimX = x / magnitude
    this.player.aimY = y / magnitude
  }

  private updateGuard(block: boolean) {
    const player = this.player
    player.blocking = block && player.guard > 0 && this.dashTimer <= 0
    if (player.blocking && !this.heldBlock) this.parryTimer = 0.115
    if (!player.blocking) player.guard = Math.min(player.maxGuard, player.guard + STEP * 23)
  }

  private startDash(input: InputFrame) {
    const player = this.player
    if (player.dashCooldown > 0) return
    let x = finite(input.dashX ?? input.moveX, 0)
    let y = finite(input.dashY ?? input.moveY, 0)
    let magnitude = Math.hypot(x, y)
    if (magnitude < 0.1) {
      x = player.aimX
      y = player.aimY
      magnitude = 1
    }
    const velocity = limit(finite(input.dashPower ?? 1, 1), 0.72, 1.35) * this.baseDashMultiplier * 17
    this.dashVX = x / magnitude * velocity
    this.dashVY = y / magnitude * velocity
    this.dashTimer = 0.17
    player.invulnerable = Math.max(player.invulnerable, 0.18)
    player.dashCooldown = Math.max(0.37, 0.92 - 0.065 * this.cardLevel('stride'))
    player.blocking = false
    this.attackTimer = Math.min(this.attackTimer, 0.075)
    this.emit('dash', player.x, player.y, 0, 1, x / magnitude, y / magnitude)
  }

  private updateMovement(input: InputFrame) {
    const player = this.player
    if (this.dashTimer > 0) {
      player.x += this.dashVX * STEP
      player.y += this.dashVY * STEP
      this.dashTimer = Math.max(0, this.dashTimer - STEP)
    } else {
      const x = finite(input.moveX, 0)
      const y = finite(input.moveY, 0)
      const length = Math.max(1, Math.hypot(x, y))
      const speed = (this.baseMoveSpeed * (1 + 0.09 * this.cardLevel('stride')) + this.runeMove)
        * (player.blocking ? 0.57 : 1)
      this.moveVX += (x / length * speed - this.moveVX) * 0.38
      this.moveVY += (y / length * speed - this.moveVY) * 0.38
      player.x += this.moveVX * STEP
      player.y += this.moveVY * STEP
    }
    const length = Math.hypot(player.x, player.y)
    const limitRadius = this.arenaRadius - player.radius
    if (length <= limitRadius) return
    player.x *= limitRadius / length
    player.y *= limitRadius / length
  }

  private syncWeapon() {
    const weapon = this.currentWeapon
    this.player.magazine = this.magazines[weapon]
    this.player.maxMagazine = WEAPON_SPECS[weapon].magazine
    this.player.reserve = this.reserves[weapon]
  }

  private swap() {
    this.player.weapon = this.currentWeapon === this.primary ? this.secondary : this.primary
    this.player.reloadTimer = 0
    this.attackTimer = Math.min(this.attackTimer, 0.09)
    this.katanaChain = 0
    this.syncWeapon()
  }

  private startReload() {
    const player = this.player
    const weapon = this.currentWeapon
    if (weapon === 'katana' || player.reloadTimer > 0 || player.reserve <= 0 || player.magazine >= player.maxMagazine) return
    player.reloadTimer = WEAPON_SPECS[weapon].reload * (this.cardLevel('tempo') >= 3 ? 0.75 : 1)
    this.emit('reload', player.x, player.y, player.z, player.reloadTimer)
  }

  private refillAmmo(fraction: number) {
    for (const id of [this.primary, this.secondary]) {
      const spec = WEAPON_SPECS[id]
      this.reserves[id] = Math.min(spec.reserve, this.reserves[id] + Math.ceil(spec.reserve * fraction))
    }
    this.syncWeapon()
  }

  private get damageScale() {
    return this.baseDamage * (1 + 0.18 * this.cardLevel('edge') + this.runeDamage)
  }

  private get attackElement(): ElementId {
    if (this.currentWeapon !== 'katana' && (this.ammo === 'fire' || this.ammo === 'ice'
        || this.ammo === 'poison' || this.ammo === 'electric')) return this.ammo
    if (this.baseElement === 'physical' && this.cardLevel('field') >= 3) return 'electric'
    return this.baseElement
  }

  private attack() {
    const player = this.player
    if (this.attackTimer > 0 || player.reloadTimer > 0) return
    const weapon = this.currentWeapon
    const spec = WEAPON_SPECS[weapon]
    if (weapon !== 'katana' && player.magazine <= 0) {
      this.startReload()
      return
    }
    this.attackTimer = spec.cadence / (this.baseAttackSpeed * (1 + 0.13 * this.cardLevel('tempo')))
    const counter = this.counterTimer > 0
    this.counterTimer = 0
    this.emit('attack', player.x, player.y, 0.95, counter ? 1.7 : 1, player.aimX, player.aimY, weapon, this.attackElement)
    const damage = spec.damage * this.damageScale * (counter ? 1.65 : 1)
    if (weapon === 'katana') {
      this.katanaChain = (this.katanaChain + 1) % 3
      this.swing(damage, counter || this.katanaChain === 0, false)
      return
    }
    this.magazines[weapon] -= 1
    this.syncWeapon()
    const angle = Math.atan2(player.aimY, player.aimX)
    for (let i = 0; i < spec.pellets; i += 1) {
      const offset = spec.pellets > 1 ? (i / (spec.pellets - 1) - 0.5) * 2 : 0
      const spread = (offset + (this.random() - 0.5) * (spec.pellets > 1 ? 0.22 : 0.8)) * spec.spread
      this.fireFriendly(angle + spread, damage, weapon, this.attackElement)
    }
  }

  private special(input: InputFrame) {
    const player = this.player
    if (player.specialCooldown > 0) return
    player.specialCooldown = Math.max(2.8, 6.35 - this.cardLevel('stock') * 0.24)
    this.attackTimer = Math.max(this.attackTimer, 0.2)
    const weapon = this.currentWeapon
    const element = this.attackElement
    const swipeX = finite(input.specialX ?? 0, 0)
    const swipeY = finite(input.specialY ?? 0, 0)
    const swipeLength = Math.hypot(swipeX, swipeY)
    const aimX = swipeLength > 0.05 ? swipeX / swipeLength : player.aimX
    const aimY = swipeLength > 0.05 ? swipeY / swipeLength : player.aimY
    this.emit('special', player.x, player.y, 0.9, 2.2, aimX, aimY, weapon, element)
    const damage = WEAPON_SPECS[weapon].damage * this.damageScale * (1 + this.cardLevel('stock') * 0.08)
    if (weapon === 'katana') {
      this.swing(damage * 1.8, true, true, aimX, aimY)
      return
    }
    const angle = Math.atan2(aimY, aimX)
    const spread = weapon === 'rocket' ? 0.16 : 0.34
    const count = weapon === 'rocket' ? 3 : 7
    for (let index = 0; index < count; index += 1) {
      this.fireFriendly(angle + (index / (count - 1) - 0.5) * spread, damage * 0.82, weapon, element)
    }
  }

  private swing(damage: number, launch: boolean, special: boolean, aimX = this.player.aimX, aimY = this.player.aimY) {
    const player = this.player
    const radius = (special ? 3.4 : 2.08) + (this.cardLevel('edge') >= 3 ? 0.46 : 0)
    for (let index = this.activeEnemies.length - 1; index >= 0; index -= 1) {
      const enemy = this.activeEnemies[index]
      if (!enemy?.active) continue
      const dx = enemy.x - player.x
      const dy = enemy.y - player.y
      const distance = Math.hypot(dx, dy)
      if (distance > radius + enemy.radius) continue
      const facing = distance < 0.01 ? 1 : (dx * aimX + dy * aimY) / distance
      if (facing < (special ? -0.5 : 0.16)) continue
      const directionX = distance > 0.01 ? dx / distance : aimX
      const directionY = distance > 0.01 ? dy / distance : aimY
      const descending = enemy.z > 0.12 && enemy.liftSpeed < 0
      const finisher = special && enemy.kind !== 'boss' && enemy.health <= enemy.maxHealth * 0.31
      const zone = finisher || descending ? 'head' : launch ? 'leg' : (this.katanaChain === 1 ? 'arm' : 'core')
      if (launch && enemy.kind !== 'boss') enemy.liftSpeed = enemy.kind === 'brute' ? 3.25 : 6.5
      enemy.knockX = directionX * (special ? 5.8 : 2.0)
      enemy.knockY = directionY * (special ? 5.8 : 2.0)
      this.hit(enemy, finisher ? enemy.health + 1 : damage * (descending ? 1.5 : 1), 'katana',
        this.attackElement, directionX, directionY, zone, descending ? 'air' : (launch ? 'launch' : 'katana'))
    }
  }

  private fireFriendly(angle: number, damage: number, weapon: WeaponId, element: ElementId) {
    const player = this.player
    const spec = WEAPON_SPECS[weapon]
    const dx = Math.cos(angle)
    const dy = Math.sin(angle)
    const rocket = weapon === 'rocket'
    this.spawnProjectile(
      player.x + dx * 0.42, player.y + dy * 0.42, rocket ? 0.7 : 0.93, dx, dy, spec.velocity, damage,
      true, weapon, element, rocket ? 0.22 : 0.075, weapon === 'shotgun' ? 0.37 : rocket ? 1.15 : 0.83,
      !rocket && (this.ammo === 'armor' || this.cardLevel('edge') >= 3) ? 2 : 1,
    )
  }

  private spawnProjectile(
    x: number, y: number, z: number, dx: number, dy: number, velocity: number,
    damage: number, friendly: boolean, weapon: WeaponId | 'enemy', element: ElementId,
    radius: number, life: number, hitsRemaining: number,
  ) {
    const id = this.projectileFree.pop()
    if (id === undefined) return
    const projectile = this.projectiles[id]
    if (!projectile) return
    projectile.active = true
    projectile.x = x
    projectile.y = y
    projectile.z = z
    projectile.vx = dx * velocity
    projectile.vy = dy * velocity
    projectile.radius = radius
    projectile.friendly = friendly
    projectile.weapon = weapon
    projectile.element = element
    projectile.damage = damage
    projectile.life = life
    projectile.hitsRemaining = hitsRemaining
    projectile.previousTarget = -1
    this.activeProjectiles.push(projectile)
  }

  private updateProjectiles() {
    const player = this.player
    for (let i = this.activeProjectiles.length - 1; i >= 0; i -= 1) {
      const projectile = this.activeProjectiles[i]
      if (!projectile) continue
      const dx = projectile.vx * STEP
      const dy = projectile.vy * STEP
      projectile.life -= STEP
      if (projectile.friendly) {
        let target: Enemy | undefined
        let first = Infinity
        for (const enemy of this.activeEnemies) {
          if (!enemy.active || projectile.previousTarget === enemy.id) continue
          const time = collisionTime(projectile.x, projectile.y, dx, dy, enemy.x, enemy.y, enemy.radius + projectile.radius)
          if (time < first) {
            first = time
            target = enemy
          }
        }
        if (target) {
          const velocity = Math.hypot(projectile.vx, projectile.vy) || 1
          const directionX = projectile.vx / velocity
          const directionY = projectile.vy / velocity
          if (projectile.weapon === 'rocket') {
            this.explode(projectile, projectile.x + dx * first, projectile.y + dy * first)
          } else {
            const zone = this.random() < 0.13 ? 'head' : (projectile.weapon === 'shotgun' && this.random() < 0.25 ? 'arm' : 'core')
            const ammunitionBonus = this.ammo === 'hollow' && target.kind !== 'brute' && target.kind !== 'boss' ? 1.22 : 1
            this.hit(target, projectile.damage * ammunitionBonus * (zone === 'head' ? 1.22 : 1),
              projectile.weapon, projectile.element, directionX, directionY, zone, projectile.weapon)
          }
          projectile.previousTarget = target.id
          projectile.hitsRemaining -= 1
          if (projectile.hitsRemaining <= 0) {
            this.releaseProjectile(i, projectile)
            continue
          }
        }
      } else {
        const time = collisionTime(projectile.x, projectile.y, dx, dy, player.x, player.y, player.radius + projectile.radius)
        if (time !== Infinity && player.invulnerable <= 0) {
          if (this.parryTimer > 0 && player.blocking) {
            this.parry(projectile.damage)
            projectile.friendly = true
            projectile.vx *= -1.42
            projectile.vy *= -1.42
            projectile.element = 'electric'
            projectile.damage *= 4
            projectile.life = 1
            projectile.hitsRemaining = 1
            continue
          }
          this.hurt(projectile.damage)
          this.releaseProjectile(i, projectile)
          continue
        }
      }
      projectile.x += dx
      projectile.y += dy
      if (projectile.life > 0 && Math.hypot(projectile.x, projectile.y) <= this.arenaRadius + 1) continue
      if (projectile.weapon === 'rocket' && projectile.friendly) this.explode(projectile, projectile.x, projectile.y)
      this.releaseProjectile(i, projectile)
    }
  }

  private releaseProjectile(index: number, projectile: Projectile) {
    projectile.active = false
    this.activeProjectiles.splice(index, 1)
    this.projectileFree.push(projectile.id)
  }

  private explode(projectile: Projectile, x: number, y: number) {
    this.emit('explosion', x, y, 0.25, 2.6, 0, 0, 'rocket', projectile.element)
    for (let index = this.activeEnemies.length - 1; index >= 0; index -= 1) {
      const enemy = this.activeEnemies[index]
      if (!enemy?.active) continue
      const dx = enemy.x - x
      const dy = enemy.y - y
      const distance = Math.hypot(dx, dy)
      if (distance > 2.75 + enemy.radius) continue
      const directionX = dx / Math.max(0.1, distance)
      const directionY = dy / Math.max(0.1, distance)
      enemy.knockX = directionX * 5.1
      enemy.knockY = directionY * 5.1
      this.hit(enemy, projectile.damage * limit(1 - distance * 0.2, 0.32, 1), 'rocket',
        projectile.element, directionX, directionY, distance < 1 ? 'core' : 'leg', 'explosion')
    }
  }

  private updatePacing() {
    const phaseDuration = this.endless ? 120 : this.duration / 3
    const phase = Math.min(3, Math.floor(this.elapsed / phaseDuration) + 1)
    if (phase !== this.phase) {
      this.phase = phase
      this.emit('phase', 0, 0, 0, phase, 0, 0, this.currentWeapon, 'physical', 'core', undefined, 'Ny sektor')
    }
    const minute = this.tick / 3600
    if (this.endless && Number.isInteger(minute) && (CHECKPOINTS.has(minute) || minute > 10)) {
      this.securedLoot.essence += minute < 10 ? 2 : 3
      this.emit('checkpoint', this.player.x, this.player.y, 0, minute)
    }
    if (!this.bossSpawned && !this.endless && this.elapsed >= this.duration * 0.87) {
      if (this.spawnEnemy('boss', 6.2)) this.bossSpawned = true
    }
    this.spawnTimer -= STEP
    if (this.spawnTimer > 0 || this.activeEnemies.length >= 180) return
    const pressure = this.endless ? minute * 0.42 : this.elapsed / this.duration * 3.2
    const roll = this.random()
    let kind: EnemyKind = 'grunt'
    if (this.tick > 240 && roll < Math.min(0.38, 0.18 + pressure * 0.045)) kind = 'shooter'
    else if (this.phase > 1 && roll > Math.max(0.66, 0.86 - pressure * 0.025)) kind = 'brute'
    this.spawnEnemy(kind, this.tick === 1 ? 3.7 : 5 + this.random() * 4.5)
    if (this.phase > 1 && pressure > 1 && roll > 0.6) this.spawnEnemy('grunt', 6.6 + this.random() * 3)
    this.spawnTimer = Math.max(0.24, 1.12 - 0.15 * pressure - (this.stage - 1) * 0.09)
  }

  private spawnEnemy(kind: EnemyKind, distance: number) {
    const id = this.enemyFree.pop()
    if (id === undefined) return false
    const enemy = this.enemies[id]
    if (!enemy) return false
    const angle = this.random() * TWO_PI
    const x = this.player.x + Math.cos(angle) * distance
    const y = this.player.y + Math.sin(angle) * distance
    const scale = Math.min(1, (this.arenaRadius - 1.2) / Math.max(0.01, Math.hypot(x, y)))
    const spec = ENEMIES[kind]
    const pressure = this.endless ? 1 + this.elapsed / 660 : 1 + (this.phase - 1) * 0.22
    enemy.active = true
    enemy.x = x * scale
    enemy.y = y * scale
    enemy.z = 0
    enemy.radius = spec.radius
    enemy.maxHealth = Math.round(spec.health * pressure * (1 + 0.24 * (this.stage - 1)))
    enemy.health = enemy.maxHealth
    enemy.kind = kind
    enemy.flash = 0
    enemy.telegraph = 0
    enemy.attackTimer = 0.25 + this.random() * 0.72
    enemy.liftSpeed = 0
    enemy.knockX = 0
    enemy.knockY = 0
    enemy.statusTime = 0
    enemy.statusElement = 'physical'
    this.activeEnemies.push(enemy)
    return true
  }

  private updateEnemies() {
    const player = this.player
    for (let index = this.activeEnemies.length - 1; index >= 0; index -= 1) {
      const enemy = this.activeEnemies[index]
      if (!enemy?.active) continue
      const spec = ENEMIES[enemy.kind]
      enemy.flash = Math.max(0, enemy.flash - STEP)
      enemy.attackTimer = Math.max(0, enemy.attackTimer - STEP)
      enemy.statusTime = Math.max(0, enemy.statusTime - STEP)
      if (enemy.statusTime > 0 && (enemy.statusElement === 'fire' || enemy.statusElement === 'poison')) {
        enemy.health -= STEP * (enemy.statusElement === 'fire' ? 12 : 8) * this.damageScale
        if (enemy.health <= 0) {
          this.kill(enemy, this.currentWeapon, enemy.statusElement, 0, 0, 'core')
          continue
        }
      }
      enemy.x += enemy.knockX * STEP
      enemy.y += enemy.knockY * STEP
      enemy.knockX *= 0.9
      enemy.knockY *= 0.9
      if (enemy.z > 0 || enemy.liftSpeed > 0) {
        enemy.z = Math.max(0, enemy.z + enemy.liftSpeed * STEP)
        enemy.liftSpeed -= 17 * STEP
        if (enemy.z === 0) enemy.liftSpeed = 0
        if (enemy.z > 0.1) continue
      }
      const dx = player.x - enemy.x
      const dy = player.y - enemy.y
      const distance = Math.hypot(dx, dy)
      const directionX = dx / Math.max(distance, 0.001)
      const directionY = dy / Math.max(distance, 0.001)
      const ranged = enemy.kind === 'shooter' || enemy.kind === 'boss'
      const reach = enemy.radius + player.radius + (enemy.kind === 'brute' ? 0.55 : 0.32)
      if (enemy.telegraph > 0) {
        enemy.telegraph = Math.max(0, enemy.telegraph - STEP)
        if (enemy.telegraph > 0) continue
        if (ranged) {
          this.enemyFire(enemy, directionX, directionY)
        } else if (distance <= reach + 0.18) {
          if (this.parryTimer > 0 && player.blocking && player.invulnerable <= 0) {
            this.parry(spec.damage)
            this.hit(enemy, 15 * this.damageScale, this.currentWeapon, 'physical', -directionX, -directionY, 'core', 'counter')
            enemy.knockX = -directionX * 6
            enemy.knockY = -directionY * 6
          } else {
            this.hurt(spec.damage * (1 + 0.15 * (this.stage - 1)))
          }
        }
        enemy.attackTimer = ranged ? (enemy.kind === 'boss' ? 1.65 : 2.15) : 0.78
        continue
      }
      const attackDistance = ranged ? (enemy.kind === 'boss' ? 13 : 10.5) : reach
      if (enemy.attackTimer === 0 && distance < attackDistance) {
        enemy.telegraph = ranged ? 0.46 : enemy.kind === 'brute' ? 0.48 : 0.27
        continue
      }
      const stopDistance = ranged ? (enemy.kind === 'boss' ? 4.0 : 6.2) : reach * 0.77
      if (distance <= stopDistance) continue
      const slow = enemy.statusTime > 0 && enemy.statusElement === 'ice' ? 0.52 : 1
      const speed = spec.move * slow * (1 + (this.phase - 1) * 0.1 + (this.stage - 1) * 0.07)
      enemy.x += directionX * speed * STEP
      enemy.y += directionY * speed * STEP
    }
  }

  private enemyFire(enemy: Enemy, dx: number, dy: number) {
    const angle = Math.atan2(dy, dx)
    const radial = enemy.kind === 'boss'
    const options = radial ? 12 + this.stage * 3 : this.stage === 1 ? 1 : 3
    for (let i = 0; i < options; i += 1) {
      const offset = radial ? i / options * TWO_PI : (i - (options - 1) / 2) * 0.19
      const px = Math.cos(angle + offset)
      const py = Math.sin(angle + offset)
      this.spawnProjectile(enemy.x + px * enemy.radius, enemy.y + py * enemy.radius, 0.72,
        px, py, radial ? 6.1 : 8.2, ENEMIES[enemy.kind].damage, false,
        'enemy', this.stage === 3 ? 'electric' : this.stage === 2 ? 'fire' : 'physical', 0.15, 3.8, 1)
    }
  }

  private hit(
    enemy: Enemy, damage: number, weapon: WeaponId | 'enemy', element: ElementId,
    dx: number, dy: number, zone: HitZone, source: string,
  ) {
    if (!enemy.active) return
    let impact = damage
    if (enemy.kind === 'boss' && !this.bossExposed) impact *= 0.84
    if (enemy.kind === 'brute' && weapon !== 'katana' && this.ammo !== 'armor') impact *= 0.78
    if (enemy.statusTime > 0 && enemy.statusElement === 'ice' && (source === 'explosion' || source === 'launch')) {
      impact *= 1.42
      enemy.statusTime = 0
      source = 'shatter'
    }
    if (element !== 'physical') {
      enemy.statusElement = element
      enemy.statusTime = element === 'ice' ? 1.75 : element === 'fire' ? 1.2 : 2.2
    }
    enemy.health -= impact
    enemy.flash = 0.105
    const height = enemy.z + (zone === 'head' ? 1.5 : zone === 'leg' ? 0.35 : 0.9)
    this.emit('hit', enemy.x, enemy.y, height, impact, dx, dy, weapon, element, zone, enemy.kind)
    this.addScore(7 + Math.round(impact * 0.14), source)
    if (enemy.health <= 0) this.kill(enemy, weapon, element, dx, dy, zone)
  }

  private kill(enemy: Enemy, weapon: WeaponId | 'enemy', element: ElementId, dx: number, dy: number, zone: HitZone) {
    enemy.active = false
    enemy.health = 0
    const index = this.activeEnemies.indexOf(enemy)
    if (index !== -1) this.activeEnemies.splice(index, 1)
    this.enemyFree.push(enemy.id)
    const spec = ENEMIES[enemy.kind]
    this.addScore(enemy.kind === 'boss' ? 1250 : enemy.kind === 'brute' ? 115 : 52, 'kill')
    this.emit('kill', enemy.x, enemy.y, enemy.z + 0.7, spec.health, dx, dy, weapon, element, zone, enemy.kind)
    this.spawnPickup(enemy.x, enemy.y, 'xp', spec.xp)
    if (this.random() < 0.57) this.spawnPickup(enemy.x + 0.22, enemy.y, 'scrap', enemy.kind === 'brute' ? 5 : 2)
    const supply = this.random()
    if (supply < 0.11) this.spawnPickup(enemy.x - 0.24, enemy.y, 'health', 12)
    if (supply > 0.84) this.refillAmmo(0.08)
    if (enemy.kind !== 'boss' || this.endless) return
    this.securedLoot.essence += 10 + this.stage * 3
    this.securedLoot.ore += 6 + this.stage
    this.status = 'victory'
  }

  private parry(power: number) {
    const player = this.player
    this.parryTimer = 0
    this.counterTimer = 0.8
    player.guard = Math.min(player.maxGuard, player.guard + 10)
    this.addScore(85, 'parry')
    this.emit('parry', player.x, player.y, 0.9, power, player.aimX, player.aimY, this.currentWeapon, 'electric')
  }

  private hurt(damage: number) {
    const player = this.player
    if (player.invulnerable > 0 || this.status !== 'active') return
    if (player.blocking && player.guard > 0) {
      player.guard = Math.max(0, player.guard - damage * 1.25)
      damage *= 0.22
    }
    player.health = Math.max(0, player.health - damage)
    player.invulnerable = 0.44
    this.combo = Math.floor(this.combo / 2)
    this.multiplier = Math.max(1, this.multiplier - 2)
    this.emit('hurt', player.x, player.y, 0.75, damage, 0, 0, 'enemy')
    if (player.health === 0) this.status = 'dead'
  }

  private addScore(points: number, source: string) {
    if (this.chainTimer === 0) this.combo = 0
    const variety = source === this.lastSource ? 1 : 1.28
    this.lastSource = source
    this.combo += source === 'parry' || source === 'objective' ? 3 : 1
    this.chainTimer = 3.25
    this.multiplier = Math.min(12, Math.max(this.multiplier, 1 + Math.floor(this.combo / 5)))
    this.score += Math.round(points * variety * this.multiplier)
  }

  private spawnPickup(x: number, y: number, kind: Pickup['kind'], value: number) {
    const id = this.pickupFree.pop()
    if (id === undefined) return
    const pickup = this.pickups[id]
    if (!pickup) return
    pickup.active = true
    pickup.x = x
    pickup.y = y
    pickup.kind = kind
    pickup.value = value
    this.activePickups.push(pickup)
  }

  private updatePickups() {
    const player = this.player
    const attractRadius = 2.75 + this.cardLevel('field') * 0.65
    for (let index = this.activePickups.length - 1; index >= 0; index -= 1) {
      const pickup = this.activePickups[index]
      if (!pickup) continue
      const dx = player.x - pickup.x
      const dy = player.y - pickup.y
      const distance = Math.hypot(dx, dy)
      if (distance > attractRadius) continue
      if (distance > 0.43) {
        const fraction = Math.min(1, STEP * (7.5 + 2.8 * (attractRadius - distance)) / distance)
        pickup.x += dx * fraction
        pickup.y += dy * fraction
        continue
      }
      if (pickup.kind === 'xp') this.xp += pickup.value
      else if (pickup.kind === 'scrap') this.securedLoot.scrap += pickup.value
      else if (pickup.kind === 'ore') this.securedLoot.ore += pickup.value
      else player.health = Math.min(player.maxHealth, player.health + pickup.value)
      this.emit('pickup', pickup.x, pickup.y, 0.2, pickup.value, 0, 0, this.currentWeapon, 'physical', 'core', undefined, pickup.kind)
      pickup.active = false
      this.activePickups.splice(index, 1)
      this.pickupFree.push(pickup.id)
    }
  }

  private updatePet(pet: CombatPet) {
    const player = this.player
    pet.x += (player.x - player.aimX * 0.8 - pet.x) * 0.08
    pet.y += (player.y - player.aimY * 0.8 + 0.62 - pet.y) * 0.08
    pet.z = 0.18 + Math.sin(this.elapsed * 6) * 0.08
    pet.flash = Math.max(0, pet.flash - STEP)
    this.petTimer -= STEP
    if (this.petTimer > 0) return
    let target: Enemy | undefined
    let distance = 4.8
    for (const enemy of this.activeEnemies) {
      const current = Math.hypot(enemy.x - player.x, enemy.y - player.y)
      if (current < distance) {
        target = enemy
        distance = current
      }
    }
    if (!target) return
    this.petTimer = 1.75
    pet.flash = 0.18
    this.hit(target, 10 * this.damageScale, 'pistol', 'electric',
      (target.x - player.x) / Math.max(distance, 0.01), (target.y - player.y) / Math.max(distance, 0.01), 'leg', 'pet')
  }

  private openCards() {
    this.xp -= this.xpRequired
    this.level += 1
    this.xpRequired = Math.round(24 + (this.level - 1) * 10 + (this.level - 1) ** 1.12)
    const pool = [...CARDS]
    this.cardChoices = []
    for (let i = 0; i < 3; i += 1) {
      const definition = pool.splice(Math.floor(this.random() * pool.length), 1)[0]
      if (!definition) continue
      const level = this.cardLevel(definition.id)
      this.cardChoices.push({
        id: definition.id, title: definition.title, description: definition.description, level, nextLevel: level + 1,
      })
    }
    this.status = 'cards'
  }
}
