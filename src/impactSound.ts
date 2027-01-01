import { transfer } from './woundTrack.ts'
import { plainCutStep } from './impactMotion.ts'
import type { CombatEvent, PowerEffectId, WeaponId } from './combat.ts'

export type Contact = Pick<CombatEvent, 'weapon' | 'power' | 'powerId' | 'primed' | 'source'>
type Weight = 'brush' | 'light' | 'punch' | 'heavy' | 'blast' | 'crash'
const weapons: Record<WeaponId | 'enemy', Weight> = {
  enemy: 'punch', pistol: 'light', smg: 'brush', machineGun: 'light', rifle: 'punch', shotgun: 'heavy',
  katana: 'punch', sun: 'punch', sunspike: 'heavy', foldbow: 'light', glassgun: 'heavy', rocket: 'blast',
  cinderlock:'punch', keelbolt:'heavy', hornetgun:'light', saltshot:'blast', glacerifle:'punch',
  sawthorn:'heavy', veindrinker:'punch', tidecoil:'light', wraithbell:'heavy', cindermaw:'blast',
  longbow:'light', crossbow:'heavy', revolver:'punch', blunderbuss:'blast', chakram:'punch', railgun:'heavy', repeater:'light',
  arcfork:'light', sunjaw:'blast', thornjack:'heavy',
  flaregun:'punch', needler:'brush', slugger:'heavy',
  harpoon: 'heavy', viper: 'brush', shard: 'punch', frost: 'punch', flame: 'brush', nailer: 'light',
  lantern: 'punch', mortar: 'blast', prism: 'punch', censer: 'heavy', storm: 'heavy',
}
const powers: Record<PowerEffectId, Weight> = {
  stormheron:'punch', saltspire:'heavy',
  knifeflight:'light', stormlash:'punch', fusepot:'blast', skyaxe:'heavy', ghostbow:'light',
  ramshead:'crash', glassharp:'brush', stonehail:'crash', dustdevil:'punch', waspnest:'brush',
  emberkite:'heavy', hailwheel:'punch', thornshot:'light', voltlance:'heavy', gravechoir:'brush',
  firefault:'blast', glacialrift:'punch', briarwell:'light', thunderhead:'heavy', twinfall:'crash',
  razorwing:'punch', soulfang:'light', tidefork:'punch', voidloom:'brush', cindercoil:'heavy',
  bloodmill:'heavy', redtithe:'punch', floodgate:'crash', nightveil:'blast', blightpool:'brush',
  sunwheel:'heavy', bonefan:'light', frostchain:'heavy', scarab:'brush', prismray:'punch',
  bramble:'punch', geyser:'blast', sundial:'punch', mire:'brush', avalanche:'crash',
  meteor: 'crash', quake: 'blast', lightning: 'heavy', waterfall: 'heavy', scythe: 'heavy', bell: 'heavy',
  nova: 'punch', rift: 'punch', shock: 'light', hands: 'punch', hexes: 'light', totem: 'light', orbit: 'light',
  blades: 'punch', ravens: 'light', sunbee: 'brush', aura: 'brush', pyre: 'brush', lodestar: 'punch', sandclock: 'light',
}
// Gain feeds the same attenuated effects bus as the other synthesized cues.
// Each step is distinctly deeper, even at the extremes of the small random detune.
const body = {
  brush: { rate: 1.35, gain: 0.63 },
  light: { rate: 1.16, gain: 0.92 },
  punch: { rate: 1.00, gain: 1.16 },
  heavy: { rate: 0.86, gain: 1.49 },
  blast: { rate: 0.74, gain: 1.79 },
  crash: { rate: 0.63, gain: 2.14 },
}

function weight(e: Contact): Weight {
  if (e.source === 'spell') return 'punch'
  if (e.source === 'pet' || e.source === 'pool' || e.source === 'flame') return 'brush'
  if (e.powerId) return powers[e.powerId]
  if (e.source === 'explosion' || e.source === 'execution') return 'blast'
  return weapons[e.weapon]
}

export function contactWeight(e: Contact) {
  return e.power > 0 ? body[weight(e)].gain * (e.primed ? 1.08 : 1) : 0
}

// Secondary effects carry the held weapon too. Only the shot itself groups pellets.
function isPellet(e: Contact) {
  return !e.powerId && (!e.source || e.source === e.weapon) &&
    (e.weapon === 'shotgun' || e.weapon === 'blunderbuss' || e.weapon === 'saltshot' || e.weapon === 'shard' || e.weapon === 'frost')
}

export function thudMix(e: Contact, variation: number, previousRate = 0, force = contactWeight(e)) {
  const shape = body[weight(e)]
  const pressure = Math.min(e.power / 96, 1)
  const base = 1.045 - 0.045 * pressure
  let rate = shape.rate * (base - variation * 0.07)
  // Move a near-repeat to the other half of the same seven-percent range.
  // No rerolls, extra voices or changes to the weight of the hit.
  if (Math.abs(rate - previousRate) < 0.014 * shape.rate)
    rate = shape.rate * (base - (variation < 0.5 ? variation + 0.5 : variation - 0.5) * 0.07)
  const gain = force * (0.945 + 0.1 * pressure)
  return { rate, gain }
}

// Use the very same pellet distance and residual energy as the body response.
// Keep the low thump recognizable. Colour its existing material sample instead.
export function surfacePitch(e: CombatEvent) {
  if (e.powerId) return 1
  if (e.weapon === 'katana') {
    switch (e.bladeCut || (e.source === 'launch' ? 'rising' : '')) {
      case 'plunge': return .84
      case 'crosscut': return .94
      case 'spin': return 1.04
      case 'rising': return 1.10
      case 'stab': return 1.17
      case 'draw': return 1.22
    }
    switch (plainCutStep(e)) {
      case 2: return 1.13
      case 4: return .92
      case 6: return .98
      case 7: return .82
    }
  }
  if (e.source && e.source !== e.weapon) return 1
  return 1 + .26 * (1 - transfer(e))
}

/** A single fall under a crowd of individual voices. Separate it from the
 * leading impact by a few ms, with a shorter release for brittle materials. */
export function fallMix(e: CombatEvent, variation: number) {
  const size = Math.min(1, Math.max(0, ((e.defeatedRadius ?? .42) - .25) / .72))
  const depth = body[weight(e)].rate
  const tone = e.element === 'ice' ? 1.22 : e.element === 'electric' ? 1.12
    : e.element === 'fire' ? .88 : e.element === 'poison' ? .94 : 1
  const rate = (.68 + .35 * depth - .16 * size + (variation - .5) * .065) * tone * surfacePitch(e)
  return {
    rate: Math.max(.64, Math.min(1.48, rate)),
    gain: (.27 + .13 * size + .085 * (1.35 - depth)) * (e.source === 'round-arc' ? .72 : 1),
    delay: (e.element === 'ice' ? .024 : .053) + .061 * size,
  }
}

/** A rounded low punch with a second, shorter resonance audible on phone speakers.
 * The dark, band-limited air tail trails the strike. Never synthesized in the combat loop. */
export const thudRate = 24000
export function bakeThud() {
  const pcm = new Float32Array(thudRate * 0.30)
  let seed = 0x15fe3b29, lo = 0, air = 0, dust = 0, peak = 0
  for (let i = 0; i < pcm.length; i++) {
    const t = i / thudRate
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const noise = seed / 0x80000000 - 1
    lo += 0.044 * (noise - lo)
    air += (0.22 + 0.20 * Math.exp(-t * 29)) * (noise - air)
    dust += 0.35 * (air - dust)
    const phase = 2 * Math.PI * (72 * t + 2.3 * (1 - Math.exp(-t * 61)))
    const punch = 0.64 * Math.sin(phase) * Math.exp(-t * 26)
    const skin = 0.33 * Math.sin(phase * 2.32 + 0.47) * Math.exp(-t * 37)
    const slap = 1.36 * (air - lo) * Math.exp(-t * 95)
    const breath = 2.30 * (dust - lo) * (1 - Math.exp(-t * 74)) * Math.exp(-t * 11.5)
    const envelope = Math.min(1, t / 0.002, (pcm.length - 1 - i) / 600)
    pcm[i] = Math.tanh(punch + skin + slap + breath) * envelope
    peak = Math.max(peak, Math.abs(pcm[i]))
  }
  for (let i = 0; i < pcm.length; i++) pcm[i] *= 0.96 / peak
  return pcm
}

/** Start the most forceful contact in a batch. Keep a single voice for pellets
 * arriving over consecutive ticks. A heavier blow may cut in immediately. */
export class ImpactSound {
  private buffer?: AudioBuffer
  private recording?: () => AudioBuffer | undefined
  private trim = 1
  private next = 0
  private previous = 0
  private previousRate = 0
  private shells = 0
  private active = 0

  warm(ctx: AudioContext, recording?: () => AudioBuffer | undefined) {
    this.recording = recording
    this.trim = 1
    const samples = bakeThud()
    this.buffer = ctx.createBuffer(1, samples.length, thudRate)
    this.buffer.copyToChannel(samples, 0)
  }

  // Filter old pellets before ranking the frame, or the winning pellet can
  // be discarded at playback and take a fresh pistol or melee hit with it.
  priority(event: Contact, now: number) {
    return now < this.shells && isPellet(event) ? 0 : contactWeight(event)
  }

  play(ctx: AudioContext, output: GainNode, event: Contact, now = ctx.currentTime) {
    const force = this.priority(event, now)
    if (!this.buffer || !force || (now < this.next && force < this.previous * 1.15) || this.active >= 5) return
    if (isPellet(event)) this.shells = now + 0.145
    this.next = now + (event.source === 'flame' || event.source === 'pool' ? 0.19 : 0.061)
    this.previous = force
    if (this.recording) {
      const master = this.recording()
      if (master) {
        this.buffer = master
        this.recording = undefined
        // Match the recorded -18.5 dB RMS contact to the -15.7 dB fallback
        // with a little headroom. Still exactly one source per contact.
        this.trim = 1.26
      }
    }
    const mix = thudMix(event, Math.random(), this.previousRate, force)
    // Keep headroom on the shared effects bus when several tails overlap.
    if (this.active > 1) mix.gain *= 1 - 0.055 * (this.active - 1)
    this.previousRate = mix.rate
    const source = ctx.createBufferSource()
    const level = ctx.createGain()
    source.buffer = this.buffer
    source.playbackRate.value = mix.rate
    level.gain.value = mix.gain * this.trim
    source.connect(level).connect(output)
    this.active++
    source.onended = () => {
      this.active--
      source.disconnect()
      level.disconnect()
    }
    source.start(now)
    return mix
  }
}
