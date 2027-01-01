import type { CombatOptions } from './combat.ts'
import { cyberStats } from './clinic.ts'
import { WeaponStudy } from './disciplineBattle.ts'
import { stationStats } from './stationRanks.ts'
import { swordChainLength, swordPeriod, swordTicks, SWORD_GRACE } from './swordChain.ts'
import { swordBeat } from './swordMotion.ts'

function smooth(t: number) {
  t = Math.max(0, Math.min(1, t))
  return t*t*(3-2*t)
}

/** The temple auto-aims for eight ticks before the first impact. Thereafter
 * the held cuts use the expedition's contact clock, including fractional
 * recovery and late re-presses. One tap commits only the first swing. */
export class SunBlade {
  readonly length: number
  readonly mean: number
  readonly reach: number
  step = 0
  age = 0
  period = 0
  private debt = 0
  private loaded = 0
  constructor(gear: CombatOptions) {
    this.length = swordChainLength(gear.skills ?? [])
    this.reach = gear.skills?.includes('reachblade') ? .48 : 0
    const cyber = cyberStats(gear.implants ?? {}, gear.programs)
    const tempo = gear.expedition && gear.disciplines && new WeaponStudy(gear.disciplines).skills.katana?.tempo
    const speed = Math.max(.1, (gear.attackSpeed ?? 1) + ((gear.outfit?.rate ?? 0) + cyber.rate)/100)
    this.mean = swordTicks(speed * (gear.bonuses?.katana?.speed ?? 1) * (tempo ? 1.05 : 1), stationStats(gear.stations).return)
  }
  reset() {
    this.step = this.period = this.age = this.loaded = this.debt = 0
  }
  holster() {
    // Switching ends the combo. The next opener still owes its recovery.
    this.step = this.loaded = 0
  }
  // Recover freely without pinning movement or the gun to a longer timer.
  get busy() { return this.age < 19 && !!this.step }
  get active() { return !!this.step && this.age < this.period }
  get trail() { return !!this.step && this.step !== 5 && this.age >= -3 && this.age < 12 }
  advance(dt: number, held: boolean) {
    const delta = 60 * dt
    const winding = this.age < 0
    this.age += delta
    if (winding) {
      if (this.age < -1e-8) return false
      this.age = Math.max(0, this.age)
    } else {
      this.loaded = held && this.step ? Math.min(12, this.loaded + delta) : Math.max(0, this.loaded - 2*delta)
      if (!held || this.age + 1e-8 < this.period) return false
      if (!this.step || this.age > this.period + SWORD_GRACE + 1e-8) {
        this.step = 1
        this.age = -8
        this.loaded = 0
        return false
      }
      this.step = this.step % this.length + 1
      this.age = this.age - this.period < delta ? Math.max(0, this.age - this.period) : 0
    }
    const exact = swordPeriod(this.step, this.length, this.mean) - this.debt
    this.period = Math.ceil(exact - 1e-8)
    this.debt = Math.max(0, this.period - exact)
    this.loaded = 0
    return true
  }
  pose() {
    if (!this.active) return
    const winding = this.age < 0
    const beat = swordBeat(this.age, this.period, this.step)
    const chamber = winding ? this.step : this.loaded ? this.step % this.length + 1 : 0
    const release = Math.max(0, (beat - .66) / .34)
    const coil = winding ? smooth((8 + this.age)/4) : smooth(this.loaded/12)
    const incoming = winding || (!!chamber && release > 0 && (coil === 1 || release > .58))
    const step = incoming ? chamber : this.step
    const strength = incoming ? 1 : 1 - beat
    return {
      bladeStep:step, chamber, rising:step === 3, facingRight:step % 2 === 1,
      strike:step === 5 ? 0 : .7 * strength, stab:step === 5 ? .58 * strength : 0,
      cutBlend:incoming ? coil : 1,
      preparation:winding ? coil * (1 - smooth((5 + this.age)/5)) :
        Math.min(coil,smooth((beat-.27)/.39)) * (1 - release ** 1.65),
    }
  }
}
