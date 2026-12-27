import { vaultNames } from './vaults.ts'
import type { EnemyKind } from './combat.ts'

export const trailLevels = ['Base', 'III', 'VI', 'IX', 'XII']
export const trailScale = (tier: number) => 1.04 ** (tier * 3)
// Crossfire trails give the third cut time to cover the next incoming volley.
export const trailGuardTicks = (stage: number) => (stage === 2 ? 48 : stage === 4 ? 42 : 24)
export const paths = [
  {
    title: 'Chalk Trail',
    rooms: ['Fern Clearing', 'Bridge Roots', 'Behind the Falls'],
    hp: [2054, 2780, 3516],
    danger: ['Runners', 'Low sweeps', 'Charging guards'],
  },
  {
    title: 'Glass Pass',
    rooms: ['Ruined Court', 'Prism Aisle', 'Salt Well'],
    hp: [3202, 4331, 5476],
    danger: ['Crossfire', 'Flying sentries', 'Seers'],
  },
  {
    title: 'The Thaw',
    rooms: ['Signal Mast', 'Ice Ravine', 'Warm Cavern'],
    hp: [4340, 5869, 7420],
    danger: ['Ice rush', 'Diving wings', 'Heavy guards'],
  },
  {
    title: 'Night Ferry',
    rooms: ['Wet Wood', 'Empty Boathouse', 'Star Shore'],
    hp: [5452, 7379, 9332],
    danger: ['Night swarm', 'Crossfire', 'Mixed assault'],
  },
] as const
// Keep all 21 original IDs stable. Later stones each have seven consecutive grades.
export const gems = ['Sunstone', 'Jade', 'Moonstone', 'Amber', 'Hematite', 'Aquamarine', 'Smoky Quartz'] as const
export const gemId = (kind: number, grade: number) => (kind < 3 ? grade * 3 + kind : kind * 7 + grade)
export const gemKind = (id: number) => (id < 21 ? id % 3 : Math.floor(id / 7))
export const gemGrade = (id: number) => (id < 21 ? Math.floor(id / 3) : id % 7)
export const validGem = (n: unknown): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n >= 0 && n < gems.length * 7
export const socketable = (slot: string) =>
  ['melee', 'ranged', 'armor', 'boots', 'amulet', 'rings', 'earrings'].includes(slot)
export const fittedGems = (item?: { socket?: number | null; second?: number | null }) =>
  [item?.socket, item?.second].filter(validGem)
export function gemBonus(id: number, weapon: boolean) {
  const base = (weapon ? [3, 4, 2, 4, 6, 0.04, 5] : [6, 1.5, 2, 4, 6, 0.04, 5])[gemKind(id)]
  return Math.round(base * (10 + gemGrade(id)) * 100) / 1000
}
export function gemLabel(id: number, weapon: boolean, blade = false) {
  const k = gemKind(id)
  const value = gemBonus(id, weapon)
  if (k === 3) return '+' + value + '% charge per kill'
  if (k === 4) return '+' + value + '% vs heavy armor'
  if (k === 5) return '−' + value + ' s recovery on parry'
  if (k === 6) return blade ? 'Ranged or gear only' : '−' + value + '% spread while moving'
  if (k === 0 && weapon && !blade) return '+' + value + '% dmg · first ⅓ of mag'
  return (
    '+' +
    value +
    (weapon
      ? ['% damage', '% attack speed', '% damage & speed']
      : [' HP', '% movement', '% maximum HP & faster pet calls'])[k]
  )
}
export const glassSite = { x: 7, y: 8 }
export const bearings = [2, 3, 1]
export function reflected(turns: number[]) {
  return bearings.every((d, i) => d === turns[i])
}
export const handSite = { x: -9, y: 6 }
export const gate = { x: 0, y: -9 }
export const seals = [
  { x: -4, y: 2 },
  { x: 0, y: -4 },
  { x: 4, y: 2 },
]
export const aligned = (offset: number) => offset === 2
// Scale each room before apportioning HP. Only the cumulative enemy totals round.
export const trailHealth = (stage: number, room: number, tier: number) =>
  paths[stage - 1].hp[room] * 0.89 * trailScale(tier)
const weights: Partial<Record<EnemyKind, number>> = { grunt: 44, wing: 36, shooter: 39, brute: 135, ram: 84, seer: 72 }
export function roster(stage: number, room: number, archive = false, tier = 0) {
  const total = archive ? 18 : 44 + 12 * room
  const units: EnemyKind[] = []
  for (let i = 1; i <= total; i++) {
    const cadence = i + stage * 3
    const unit = archive
      ? i % 6 === 1
        ? stage === 1
          ? 'ram'
          : 'seer'
        : i % 4 === 0
          ? 'wing'
          : 'grunt'
      : i % 14 === 0
        ? stage === 2 && room === 2
          ? 'seer'
          : room === 2 || stage === 3
            ? 'ram'
            : 'brute'
        : cadence % (stage === 2 ? 4 : 8) === 0
          ? 'shooter'
          : (room > 0 || stage === 4) && cadence % (stage === 4 ? 3 : 5) === 0
            ? 'wing'
            : 'grunt'
    units.push(unit)
  }
  const scale =
    (archive ? 1080 * stage : trailHealth(stage, room, tier)) / units.reduce((s, k) => s + weights[k]!, 0)
  let sum = 0
  return units.map((kind) => {
    const start = Math.round(sum)
    sum += weights[kind]! * scale
    return { kind, hp: Math.round(sum) - start }
  })
}
export class Passage {
  readonly stage: number
  readonly archive: boolean
  room = 0
  wave = 0
  sent = 0
  delay = 60
  clear = false
  crossed = false
  armed = false
  wax = [true, true, true]
  reflected = 0
  beam = 0
  get ice() {
    return this.archive && this.stage === 3
  }
  get house() {
    return this.archive && this.stage === 4
  }
  shelters = 0
  storm = 0
  get target() {
    return [1, 2, 0][this.shelters] ?? -1
  }
  get gust() {
    return this.ice && this.wave > this.shelters && this.sent === this.boundary
  }
  get glass() {
    return this.archive && this.stage === 2
  }
  get lighting() {
    return this.glass && this.wave > this.reflected && this.reflected < 2 && this.sent === this.boundary
  }
  get mirror() {
    return this.reflected === 0 ? 0 : 2
  }
  repair = 0
  units: ReturnType<typeof roster>
  readonly tier: number
  constructor(stage: number, archive = false, tier = 0) {
    this.tier = !archive && Number.isInteger(tier) && tier >= 0 && tier < trailLevels.length ? tier : 0
    this.stage = stage
    this.archive = archive
    this.units = roster(stage, 0, archive, this.tier)
  }
  get waves() {
    return this.archive ? 3 : 3 + this.room
  }
  get intact() {
    return this.wax.filter(Boolean).length
  }
  get failed() {
    return this.archive && this.intact < 2
  }
  get name() {
    return this.archive ? vaultNames[this.stage - 1] : paths[this.stage - 1].rooms[this.room]
  }
  get exit() {
    return this.archive || this.room === 2
  }
  get boundary() {
    return Math.round((this.wave * this.units.length) / this.waves)
  }
  // Only move the cursor once a pool slot has actually been obtained.
  step(
    player: { x: number; y: number },
    alive: number,
    heavy: number,
    spawn: (unit: { kind: EnemyKind; hp: number }) => boolean,
  ) {
    if (this.failed || this.crossed) return
    // The return beam must cross both outer mirrors before the two inter-wave doors lift.
    if (this.gust) {
      const cover = seals[this.target]
      if (++this.storm >= 270) {
        this.storm = 0
        if (Math.hypot(player.x - cover.x, player.y - cover.y) < 2) this.shelters++
      }
      if (!alive && this.gust) return
    }
    if (this.lighting) {
      const target = seals[this.mirror]
      const lit = Math.hypot(player.x - target.x, player.y - target.y) < 1.55
      this.beam = (this.beam + 1) % 180
      if (!this.beam && lit) this.reflected++
      if (!alive && this.wave > this.reflected) return
    }
    if (this.sent === this.units.length && !alive) {
      this.clear = true
      const d = Math.hypot(player.x - gate.x, player.y - gate.y)
      if (d > 2) this.armed = true
      if (this.armed && d < 1.6) this.crossed = true
      return
    }
    if (this.archive && this.stage === 1 && alive === 0) {
      const repair = seals.findIndex((s, i) => !this.wax[i] && Math.hypot(player.x - s.x, player.y - s.y) < 1.6)
      if (repair < 0) this.repair = 0
      else if (++this.repair >= 45) {
        this.wax[repair] = true
        this.repair = 0
      }
    }
    if (alive) this.repair = 0
    if (this.delay > 0) {
      this.delay--
      return
    }
    if (this.sent === this.boundary) {
      if (this.wave === this.waves || alive > (this.archive ? 0 : Math.floor(this.units.length / this.waves / 4)))
        return
      this.wave++
      this.delay = this.archive && this.wave > 1 ? 240 : 30
      return
    }
    const next = this.units[this.sent]
    if (alive >= 18 || (heavy >= 2 && ['brute', 'ram', 'seer'].includes(next.kind))) return
    if (spawn(next)) {
      this.sent++
      this.delay = this.archive ? 35 : 34 - this.room * 3
    }
  }
  advance() {
    if (!this.crossed || this.exit) return false
    this.room++
    this.wave = this.sent = 0
    this.delay = 72
    this.clear = this.crossed = this.armed = false
    this.units = roster(this.stage, this.room, false, this.tier)
    return true
  }
}
