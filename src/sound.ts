import { fieldClips, fieldCue, fieldShot, fieldSample, fieldReload } from './fieldSound.ts'
import { isFieldArm, type FieldArm } from './fieldArms.ts'
import { isTrialManual, isTrialPower, type TrialPower } from './trialArms.ts'
import { isFieldWeapon } from './fieldWeapons.ts'
import { weaverEvent } from './weaverDamage.ts'
import { contactWeight, fallMix, ImpactSound, surfacePitch } from './impactSound.ts'
import { RuneDrop } from './runeDrop.ts'
import { fittingClip, mapThemes } from './scoreDirector.ts'
import { isGood, type Good } from './goods.ts'
import type { FeatId } from './feats.ts'
import type { Cue } from './rewards.ts'
import type { CombatEvent } from './combat'
import { AudioAssets, type Bus } from './audioAssets.ts'
import { voiceAsset, type Speaker } from './voiceLines.ts'
import { bakeCry, cryFor, cryOffset, CRY_LEVEL, delivery, fallbackBreed, type Cry, type ThroatId } from './voices.ts'
import { BREEDS, SPECIES, guises, type Breed } from './bestiary.ts'

/** Every great power has its own key, so the ear knows it before the eye. */
const FEAT_ROOT: Record<FeatId, number> = {
  arrowfall: 220,
  judgement: 174.6,
  bloodmoon: 110,
  standingstones: 98,
  longnight: 293.7,
  fallingsky: 146.8,
  choir: 164.8,
  firewheel: 146.8,
  flood: 130.8,
  vaultbreak: 185,
  whitewall: 261.6,
  stoppedclock: 246.9,
  foxfire: 196,
  cloudburst: 233.1,
  howl: 103.8,
  unkindness: 138.6,
  deepwater: 123.5,
}
const FEAT_CHORD: Partial<Record<FeatId, readonly number[]>> = {
  bloodmoon: [0, 3, 6, 12],
  choir: [0, 3, 7, 10, 14],
  whitewall: [0, 4, 7, 12],
  arrowfall: [0, 5, 7, 12],
  longnight: [0, 2, 7, 14],
}
const GOOD_NOTES: Record<Good, [number, number, number, OscillatorType]> = {
  wood: [240, 168, 0.07, 'triangle'],
  stone: [520, 380, 0.05, 'triangle'],
  ore: [980, 940, 0.12, 'triangle'],
  scrap: [1320, 1180, 0.08, 'triangle'],
  essence: [880, 1320, 0.2, 'sine'],
  goldOre: [1568, 2093, 0.34, 'sine'],
}

export class GameSound {
  private soundEnabled = true
  private assets?: AudioAssets
  get enabled() {
    return this.soundEnabled
  }
  set enabled(value: boolean) {
    this.soundEnabled = value
    if (!value) {
      this.assets?.stopVoice()
      void this.context?.suspend().catch(() => undefined)
    }
  }

  /** Called whenever a voice line is cut off, so its caption can go too. */
  onVoiceStop?: () => void
  voice(speaker: Speaker, line: string, started?: (seconds: number) => void) {
    if (this.enabled && this.levels.voices && this.assets) this.assets.voice(voiceAsset(speaker, line), started)
    else started?.(0)
  }
  warmVoice(speaker: Speaker, line: string) {
    this.assets?.warm([voiceAsset(speaker, line)])
  }
  stopVoice() {
    this.assets?.stopVoice()
    this.onVoiceStop?.()
  }
  private levels: Record<Bus, number> = { music: 1, effects: 1, voices: 1 }
  /** Set the player's levels, 0 to 1. The ear hears loudness roughly as the square of the slider. */
  balance(levels: Record<Bus, number>) {
    this.levels = { ...levels }
    const { assets, context } = this
    if (!assets || !context) return
    for (const bus of ['music', 'effects', 'voices'] as const)
      assets.buses[bus].gain.setTargetAtTime(levels[bus] ** 2, context.currentTime, 0.03)
  }
  suspend() {
    void this.context?.suspend().catch(() => undefined)
  }
  resume() {
    if (this.enabled) void this.context?.resume().catch(() => undefined)
  }
  private context?: AudioContext
  private output?: GainNode
  private readonly drop = new RuneDrop()
  private readonly thud = new ImpactSound()
  private noiseBuffer?: AudioBuffer
  private last = new Map<string, number>()
  private lastTake = new Map<string, number>()
  private cries = new Map<string, AudioBuffer>()
  private throats = 0
  private warmedTrack = ''

  private throat(context: AudioContext, breed: Breed, cry: Cry, take: number) {
    const id = breed + cry + take
    let buffer = this.cries.get(id)
    if (!buffer) {
      // Half the rate is plenty for a throat and halves the work and the memory.
      const rate = Math.max(22050, Math.floor(context.sampleRate / 2))
      const samples = bakeCry(breed, cry, rate, take)
      buffer = context.createBuffer(1, samples.length, rate)
      buffer.copyToChannel(samples, 0)
      this.cries.set(id, buffer)
    }
    return buffer
  }

  /** Share the same voice budget, spatial output and cooldowns with the
   * procedural fallback. A missing recording never leads to a second cry. */
  private cry(breed: ThroatId, cry: Cry, pan = 0, common = false) {
    const { context, output } = this
    if (!this.enabled || !this.levels.effects || !context || !output || context.state !== 'running') return
    const [volume, rest] = CRY_LEVEL[cry]
    const key = 'cry-' + breed
    const id = key + cry
    const now = context.currentTime
    if (now - (this.last.get(id) ?? -99) < rest * (common ? 2.5 : 1)) return
    if (now - (this.last.get(key) ?? -99) < 0.11) return
    if (this.throats >= (common ? 2 : cry === 'arrive' ? 7 : 5)) return
    this.last.set(id, now)
    this.last.set(key, now)
    const take = this.assets?.recording(key)
    const fallback = breed in fallbackBreed ? fallbackBreed[breed as keyof typeof fallbackBreed] : breed as Breed
    const source = context.createBufferSource()
    const level = context.createGain()
    const side = context.createStereoPanner()
    const pitch = 0.94 + Math.random() * 0.12
    const strength = volume * (common ? 0.55 : 1) * (0.9 + Math.random() * 0.18)
    let offset = 0
    if (take) {
      const phrase = delivery[cry]
      const rate = pitch * phrase.rate
      offset = take.duration * cryOffset(breed, cry)
      const length = Math.min(phrase.length, (take.duration - offset) / rate)
      const fade = Math.min(phrase.fade, length * 0.53)
      // Recorded takes are quieter than the normalized synthetic throats.
      const crest = strength * (breed === 'weaver' || breed === 'mantid' || breed === 'mothman' ? 3.5 : 2.7)
      source.buffer = take
      source.playbackRate.value = rate
      level.gain.setValueAtTime(0, now)
      level.gain.linearRampToValueAtTime(crest, now + phrase.attack)
      level.gain.setValueAtTime(crest, now + length - fade)
      level.gain.linearRampToValueAtTime(0, now + length)
    } else {
      source.buffer = this.throat(context, fallback, cry, Math.random() < 0.5 ? 0 : 1)
      source.playbackRate.value = pitch
      level.gain.value = strength
    }
    side.pan.value = Math.max(-0.7, Math.min(0.7, pan))
    source.connect(level).connect(side).connect(output)
    this.throats++
    source.onended = () => {
      this.throats--
      source.disconnect()
      level.disconnect()
      side.disconnect()
    }
    source.start(now, offset)
    if (take) source.stop(now + delivery[cry].length)
  }

  sunCry(unit: import('./sunBody.ts').SunEnemy, cry: Cry) {
    const id = unit === 'bast' || unit === 'falcon' ? unit : unit === 'king' ? 'sunKing' : unit === 'priest' ? 'cantor'
      : unit === 'warden' ? 'ashguard' : unit === 'sobek' ? 'draconian' : unit === 'scribe' ? 'hexer'
      : unit === 'ibis' ? 'frostseer' : unit === 'oracle' ? 'veil' : unit === 'jackal' ? 'dogman' : 'acolyte'
    this.cry(id, cry, 0, unit !== 'king')
  }

  /** Round-robin through a clip's takes (key, key-2, key-3…) without playing the same take twice in a row. */
  private take(key: string) {
    const count = TAKES[key] ?? 1
    if (count < 2) return key
    let index = Math.floor(Math.random() * count)
    if (index === this.lastTake.get(key)) index = (index + 1 + Math.floor(Math.random() * (count - 1))) % count
    this.lastTake.set(key, index)
    return index ? key + '-' + (index + 1) : key
  }

  /** Play a recorded clip for a combat event, with the weapon's own level, voice limit and brass. */
  private sample(key: string, event: CombatEvent) {
    const assets = this.assets
    if (!assets) return false
    if (event.type === 'attack' && event.weapon === 'katana' && event.bladeStep &&
        !event.powerId && !event.lingering && (!event.source || event.source === 'katana')) {
      if (!this.levels.effects) return true
      // The event arrives on contact. Trim the leading air on the long draw
      // and the two loud thrust takes. One voice follows the whole sweep.
      const stroke = event.message ? undefined : steel[event.bladeStep]
      const clip = stroke?.clip ?? this.take(key)
      const thrust = clip === 'katana-stab-2' || clip === 'katana-stab-3'
      const rate = stroke?.rate ?? (key === 'katana-rise' ? 1.06 : 1)
      const pace = Math.min(.058, Math.max(0, .14 * (.88 - (event.bladePeriod ?? .88))))
      return assets.effect(clip, thrust ? .30 : stroke?.level ?? .49, .065, false, {
        group:'blade', voices:2, offset:clip === 'katana' ? .184 : 0,
        rate:rate * (.973 + .054*Math.random() + pace),
      })
    }
    const signature = event.type === 'attack' ? SIGNATURES[event.weapon] : undefined
    if (event.type === 'power' && event.powerId === 'meteor') {
      // One sonic approach and a separate contact. A cluster arrives at
      // 100 ms intervals. Limit the overlap without swallowing a second rock.
      const falling = event.powerPhase === 'cast'
      const weight = Math.min(1, Math.max(0, (event.power - 1.65) / 3.8))
      return assets.effect(key, falling ? .27 + .1*weight : .55 + .21*weight, .072, false, {
        group:key, voices:falling ? 2 : 3,
        rate:falling ? 1.02 : 1.055 - .19*weight + .05*(Math.random()-.5),
      })
    }
    if (event.type === 'power' && ((event.powerId && isFieldArm(event.powerId)) ||
        key === 'fx-earthdrum' || key === 'fx-greenward')) {
      // Multiple hits from one swing share the same contact. Never swallow a
      // delayed grenade blast because its pin was just pulled.
      const level = key === 'fx-fuse-blast' ? .58 : key === 'fx-waspnest' ? .29 : .44
      return assets.effect(key, level, .09, true, { group:key, voices:2 })
    }
    if (signature)
      return assets.effect(this.take(key), signature.level, signature.gap, true, {
        group: event.weapon,
        voices: signature.voices,
        rate: signature.rate * (0.95 + Math.random() * 0.1),
      })
    const gun = event.type === 'attack' ? FIREARMS[event.weapon] : undefined
    const level = MIX[key] ?? (['warning', 'charge', 'parry', 'timebreak'].includes(key) ? 0.66 : 0.49)
    const played = assets.effect(this.take(key), level, gun ? 0.03 : 0.065, true, {
      group: gun ? key : undefined,
      voices: gun?.voices,
    })
    // Spent brass rings on the ground a beat after the shot.
    if (played && gun && Math.random() < gun.brass)
      assets.effect(this.take('casings'), 0.1 + Math.random() * 0.07, 0.12, false, {
        delay: 0.24 + Math.random() * 0.22,
        group: 'casings',
        voices: 3,
        rate: gun.shell + Math.random() * 0.12,
      })
    return played
  }

  start(): void {
    if (!this.enabled) return
    try {
      if (!this.context) {
        this.context = new AudioContext()
        this.output = this.context.createGain()
        this.output.gain.value = 0.26
        const limiter = this.context.createDynamicsCompressor()
        limiter.connect(this.context.destination)
        this.assets = new AudioAssets(this.context, limiter)
        // Synthesized cues belong with the recorded effects.
        this.output.connect(this.assets.buses.effects)
        this.balance(this.levels)
        this.thud.warm(this.context, () => this.assets?.recording('contact-thump'))
        this.assets.warm([
          'contact-thump', 'fx-entry', 'fx-bolide',
          'tablet-turn','tablet-land','tablet-choose','tablet-dust',
          'seat-fit',
          'thread-fit',
          'lock-fit',
          'weave-fit',
          'star-learn',
          'stamp-rank',
          'page-draw',
          ...Object.keys(FIREARMS).flatMap((key) =>
            Array.from({ length: TAKES[key] ?? 1 }, (_, i) => (i ? key + '-' + (i + 1) : key)),
          ),
          'casings',
          'katana',
          'katana-2',
          'katana-rise',
          'dash',
          'timebreak',
          'hit',
          'kill',
          'parry',
          'tap',
          'reward',
          'warning',
          ...['sk-arrive', 'sk-claw', 'sk-rake', 'sk-hit', 'sk-death'].flatMap((key) =>
            Array.from({ length: TAKES[key] }, (_, i) => (i ? key + '-' + (i + 1) : key)),
          ),
          'iron-rattle',
          'tomb-coffer',
          'pod-seal',
          'field-pin',
          'stone-heave','charge','shard','shard-2',
          'katana-rise-2','katana-rise-3','katana-stab','katana-stab-2','katana-stab-3','katana-3','katana-4','katana-5',
          'megalith-crash',
          'megalith-crash-2',
          'step-rain',
          'step-stone',
        ])
        this.noiseBuffer = this.context.createBuffer(1, this.context.sampleRate, this.context.sampleRate)
        const samples = this.noiseBuffer.getChannelData(0)
        for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1
      }
      void this.context.resume().catch(() => undefined)
    } catch {
      this.enabled = false
    }
  }

  sunCue(key: import('./combat.ts').WeaponId | 'dash' | 'electric' | 'hit') {
    if (!this.enabled || this.context?.state !== 'running' || !this.assets) return
    if (isFieldWeapon(key)) fieldShot(this.assets,key,key==='longbow'?3:1)
    else this.assets.effect(this.take(SIGNATURES[key]?.clip ?? key), 0.6, 0.075)
  }

  /** The Sun Gate has its own combat loop. A player injury still uses sunCue('hit'). */
  sunHit(weapon: import('./combat.ts').WeaponId, power: number) {
    if (this.enabled && this.levels.effects > 0 && this.context?.state === 'running' && this.output)
      this.thud.play(this.context, this.output, { weapon, power })
  }

  private nextHunterCry = 0
  fieldCue(key: 'field-pin' | 'pod-seal' | import('./ringbreaker.ts').StoneCue) {
    if (!this.enabled || this.context?.state !== 'running') return
    const a = this.assets
    if (key === 'stone-heave') {
      const returning = this.context.currentTime - (this.last.get('cry-ring') ?? -99) < 12
      this.cry('ring', returning ? 'strike' : 'arrive')
    } else if (key === 'katana-stab') this.cry('ring', 'maim')
    else if (key === 'pistol') this.cry('ring', 'death')
    // Close foley first, then the lower sound that travels through the stones.
    if (key === 'step-stone') a?.effect(key, .63, .14, false, {rate:.66})
    else if (key === 'megalith-crash') {
      a?.effect(this.take(key),.83)
      a?.effect('step-stone',.54,.12,false,{rate:.54,delay:.072})
    } else if (key === 'pistol') {
      a?.effect(this.take(key),.91)
      a?.effect('shard',.34,.1,false,{rate:.65,delay:.046})
    } else a?.effect(this.take(key), key === 'field-pin' ? 0.55 : key === 'dash' ? .4 : 0.72)
  }
  /** One switch contact, routed through the same effects bus as the deck. */
  shipKey(key: import('./shipSignal.ts').ShipKey, duration = .094) {
    if (!this.enabled || !this.levels.effects) return
    if (key === 'deck' || key === 'shore') {
      const reply = key === 'shore'
      this.tone('deck-resonance', reply ? 364 : 217, reply ? 176 : 73, reply ? .27 : .11, .13, 'sine')
      this.noise('deck-key', reply ? 980 : 2450, reply ? .086 : .043, reply ? .1 : .15)
      return
    }
    const ctx = this.context
    if (!ctx || !this.output || ctx.state !== 'running') return
    const at = ctx.currentTime
    const radio = ctx.createOscillator(), envelope = ctx.createGain()
    // A keyed carrier has a flat centre. A decaying beep would conceal
    // the difference between a dot and a dash on a phone speaker.
    radio.frequency.value = 665
    envelope.gain.setValueAtTime(0, at)
    envelope.gain.linearRampToValueAtTime(.14, at + .009)
    envelope.gain.setValueAtTime(.14, at + duration - .013)
    envelope.gain.linearRampToValueAtTime(0, at + duration)
    radio.connect(envelope).connect(this.output)
    radio.start(at)
    radio.stop(at + duration)
    this.noise('nine-key', 1830, .027, .038)
  }

  play(events: readonly CombatEvent[]): void {
    if (!this.enabled || !this.context || !this.output || this.context.state !== 'running') return
    let lastRune: CombatEvent | undefined, impact: CombatEvent | undefined
    let fall: CombatEvent | undefined, fallPriority = -1
    let links = 0
    let contactTime: number | undefined
    let best = 0
    // Resolve pellet clouds and area attacks once. Keep the independent creature reactions below.
    for (const event of events) {
      if (event.type === 'pickup' && event.message === 'xp') lastRune = event
      if (event.type === 'kill' && event.weapon && this.levels.effects && !event.bug && !event.practiceDummy) {
        const priority = contactWeight(event) + (event.defeatedRadius ?? .42)
        if (priority > fallPriority) {
          fallPriority = priority
          fall = event
        }
      }
      if (event.type !== 'hit' || !this.levels.effects) continue
      // All the links of a round arrive in one step. A shotgun can send
      // dozens of them. One rising answer leaves the initial impact clear.
      if (event.source === 'round-arc') {
        links = Math.max(links, event.roundHop ?? 1)
        continue
      }
      contactTime ??= this.context.currentTime
      const strength = this.thud.priority(event, contactTime)
      if (strength > best || (strength === best && best && event.zone === 'head')) {
        impact = event
        best = strength
      }
    }
    const contact = impact && this.thud.play(this.context, this.output, impact, contactTime)
    if (links && !this.assets?.effect('electric', .26, .092, false, {
      group: 'round-chain', voices: 2, delay: .024, rate: .82 + .11 * Math.min(4, links),
    })) this.noise('round-chain', 1290 + 300 * links, .115, .16)
    for (const event of events) {
      if (event.type === 'telegraph') {
        if (event.message === 'prism' || event.message === 'moon' || event.message === 'sun') {
          // A brass latch with a short glass overtone at the split.
          const f = 445 + 46 * event.power
          this.tone('lens', f * 1.65, f, .14, .085, 'triangle')
          this.tone('edge', f * 2, f * 1.96, .29, .039, 'sine', .032)
          continue
        }
        if (event.message === 'triangulate' || event.message === 'forecast' || event.message === 'apology' || event.message === 'reply') {
          const f = 590 + 27 * event.power
          this.tone('bearing', f, f, .074, .076, 'sine')
          if (event.power > 1) this.tone('return', f, f * .93, .12, .05, 'sine', .123)
          continue
        }
        // A short dry contact, then a different hollow reply across the water.
        this.shipKey(event.power >= 4 ? 'shore' : 'deck')
        continue
      }
      if (event.type === 'magnet') {
        if (this.levels.effects && !this.assets?.effect('rift', .24, .45, false,
          { group: 'magnet', voices: 1, rate: 1.55 })) this.tone('magnet', 360, 870, .18, .09, 'sine')
        continue
      }
      if (event.type === 'pickup' && event.message === 'xp') {
        if (event === lastRune) this.drop.play(this.context, this.output, event.xpFill ?? 0)
        continue
      }
      if (event.type === 'feat') {
        this.feat(event.feat!, event.z)
        continue
      }
      if (event.type === 'spirit') {
        if (event.power) this.tone('wisp', 1180, 420, 0.22, 0.05, 'sine')
        else this.noise('ghost-arrow', 3400, 0.07, 0.12)
        continue
      }
      if (event.type === 'garb') {
        this.garb(event)
        continue
      }
      if (event.type === 'pet') {
        this.companion(event)
        continue
      }
      if (event.bug && event.type !== 'hit') {
        this.fly(event)
        continue
      }
      if (event.message === 'Shrike' && event.type === 'warning') {
        this.tone('shrike', 610, 1250, 0.27, 0.13, 'sine')
        this.tone('shrike-echo', 970, 1600, 0.23, 0.08, 'sine', 0.32)
        continue
      }
      if (event.message === 'Mace') {
        this.fieldCue('megalith-crash')
        continue
      }
      if (event.message === 'Stooping') {
        this.noise('stoop', 1800, 0.35, 0.26)
        this.tone('stoop-fall', 470, 64, 0.45, 0.11, 'triangle')
        continue
      }
      const cry = cryFor(event)
      if (cry && !event.hunter && event.message !== 'Skinwalker')
        this.cry((event.breed ?? event.guise)!, cry, event.dx * -0.4, !event.breed)
      else if ((event.type === 'sever' || event.type === 'kill') && weaverEvent(event))
        this.cry(event.enemyKind === 'ram' ? 'weaver' : 'binder', event.type === 'kill' ? 'death' : 'maim', event.dx * -0.4)
      if (event.message === 'Skinwalker') this.assets?.effect(this.take('sk-arrive'), 0.53)
      else if (event.message === 'Claw') this.assets?.effect(this.take('sk-claw'), 0.58)
      else if (event.message === 'Rake') this.assets?.effect(this.take('sk-rake'), 0.7)
      else if (event.hunter && event.type === 'kill') this.assets?.effect(this.take('sk-death'), 0.73)
      else if (event.hunter && event.type === 'hit' && this.context.currentTime >= this.nextHunterCry) {
        this.nextHunterCry = this.context.currentTime + 0.42
        this.assets?.effect(this.take('sk-hit'), 0.42)
      }
      if (event.source === 'rockfall' && event.type === 'warning') {
        this.impact('stone')
        this.noise('chalk-slide', 720, 0.47, 0.31)
        continue
      }
      if (event.source === 'rockfall' && event.type === 'explosion') {
        this.tone('chalk-thud', 115, 24, 0.46, 0.62, 'sine')
        this.noise('chalk-break', 280, 0.62, 0.65)
        this.noise('chalk-grit', 2600, 0.27, 0.35)
        continue
      }
      if (event.source === 'stone' && event.type === 'rune') {
        this.noise('stone-crack', 3200, 0.16, 0.4)
        this.tone('stone-bolt', 1900, 130, 0.22, 0.2, 'sawtooth')
        this.tone('stone-hum', 92, 58, 0.5, 0.22, 'sine', 0.05)
        continue
      }
      if (event.gilded && event.type === 'warning') {
        // It comes in on three rising bells, and leaves on two falling ones.
        const notes = event.power ? [1318, 1760, 2637] : [1760, 1174]
        notes.forEach((n, i) => this.tone('scarab-' + i, n, n * 1.004, 0.42, 0.09, 'sine', i * 0.09))
        continue
      }
      if (event.gilded && event.type === 'kill') {
        this.noise('gold-break', 5200, 0.2, 0.3)
        ;[1568, 2093, 2637, 3136].forEach((n, i) => this.tone('gold-' + i, n, n, 0.5, 0.08, 'sine', i * 0.05))
      }
      if (event.source === 'teeth' && event.type === 'kill') {
        this.noise('impale', 900, 0.17, 0.44)
        this.tone('impale-low', 190, 52, 0.14, 0.3, 'triangle')
      }
      if (event.type === 'pickup' && (event.message === 'coupling' || event.message === 'find')) {
        this.tone('find-a', 784, 790, 0.16, 0.12, 'triangle')
        this.tone('find-b', 1174, 1180, 0.3, 0.1, 'sine', 0.07)
      }
      if (event.type === 'pickup' && event.message && isGood(event.message)) {
        // A knock of wood, a clack of stone, a ring of metal, a breath of essence.
        const [low, high, long, shape] = GOOD_NOTES[event.message]
        this.tone('good', low, high, long, 0.1, shape)
      }
      if (event.type === 'rune') {
        this.rune(event.dx, event.power)
        continue
      }
      if (event.type === 'sever' && event.spiderLeg !== undefined) {
        const slice = event.weapon === 'katana' || event.weapon === 'sun'
        this.noise('shell', slice ? 3100 : 1750, 0.1, 0.36)
        this.tone('joint', slice ? 480 : 290, 64, 0.13, 0.32, 'triangle')
        this.noise('shell-tail', 650, 0.19, 0.22)
        continue
      }
      if (event.type === 'sever' && event.breed) {
        // An arm or a leg: the snap of a joint, then something wet, or dry if there is no flesh.
        const dry = SPECIES[event.breed].inside === 'bone'
        this.noise('limb', dry ? 2700 : 760, dry ? 0.12 : 0.24, 0.42)
        this.tone('limb-snap', dry ? 520 : 260, 58, 0.11, 0.34, 'triangle')
        continue
      }
      if (event.type === 'sever') {
        // A wing torn off: a dry crack and a ripping tail.
        this.noise('tear', 2100, 0.2, 0.38)
        this.tone('tear-crack', 340, 70, 0.14, 0.3, 'triangle')
        this.tone('tear-whine', 900, 420, 0.32, 0.07, 'sine', 0.05)
        continue
      }
      // Layer over the weapon's recorded latch and report, including when
      // a held trigger fires on the same tick as the latch.
      if (event.primed && event.type === 'loaded') {
        this.tone('lock-low', 715, 883, 0.094, 0.1, 'triangle')
        this.tone('lock-high', 1320, 1760, 0.18, 0.073, 'sine', 0.048)
      } else if (event.primed && event.type === 'attack') {
        this.tone('charged-round', 154, 38, 0.15, 0.33, 'sine')
      }
      if (event.type === 'hit') {
        if (event.opening) this.tone('riposte', 460, 1100, .14, .14, 'triangle')
        if (event !== impact || !contact) continue
        impact = undefined
        // Recorded material and element over a single shared low transient. Keep this layer
        // quieter than the impact and don't stack one long sample per individual pellet.
        if (links && event.element === 'electric') continue
        const clip = combatSound(event)
        if (clip && this.assets?.effect(this.take(clip), 0.10 * contact.gain, 0.06, false,
          { group: 'contact', voices: 3, rate: (0.64 + 0.36 * contact.rate) * surfacePitch(event) })) continue
        if (event.element === 'ice') this.tone('crystal', 1830, 990, 0.22, 0.115, 'sine')
        if (event.element === 'fire') this.noise('burn', 420, 0.2, 0.18)
        if (event.element === 'poison') this.tone('acid', 326, 810, 0.086, 0.14, 'sine')
        if (event.element === 'electric') this.noise('zap', 1750, 0.11, 0.25)
        if (event.zone === 'head') this.tone('mark', 1250, 520, 0.135, 0.15, 'triangle')
        continue
      }
      // Preserve the species calls above, but a group cut has one landing.
      if (event.type === 'kill') {
        if (event !== fall) continue
        const tail = fallMix(event, Math.random())
        if (!this.assets?.effect('kill', tail.gain, .09, false,
          { group: 'fall', voices: 2, delay: tail.delay, rate: tail.rate })) {
          this.noise('crumble', 440 * tail.rate, .20 / tail.rate, tail.gain)
          this.tone('collapse', 142 * tail.rate, 32, .22 / tail.rate, tail.gain, 'sine', tail.delay)
        }
        continue
      }
      if (this.assets && fieldCue(this.assets,event)) continue
      if (event.type !== 'attack' && this.shelf(event)) continue
      const sample = combatSound(event)
      if (sample && this.sample(sample, event)) continue
      // Only a landing axe or a live fuse has a second sound of its own.
      // All other contacts already play the material hit, never the default aura.
      if (event.type === 'power' && event.powerPhase === 'impact' && event.powerId && isFieldArm(event.powerId)) continue
      if (event.type === 'attack' && this.shelf(event)) continue
      switch (event.type) {
        case 'attack':
          if (event.weapon === 'enemy') break
          if (event.weapon === 'katana') {
            if (event.message === 'rising') {
              this.tone('lift', 105, 540, 0.18, 0.22, 'triangle')
              this.noise('air', 810, 0.2, 0.29)
            }
            this.noise('blade', 2200, 0.13, 0.23)
            this.tone('blade-tone', 420, 105, 0.12, 0.14, 'triangle')
          } else if (event.weapon === 'sun') {
            this.tone('solar', 182, 720, 0.32, 0.23, 'triangle')
            this.noise('orbit', 1380, 0.3, 0.26)
          } else if (event.weapon === 'harpoon') {
            this.tone('rail', 350, 42, 0.27, 0.39, 'triangle')
            this.noise('rail-snap', 1700, 0.12, 0.38)
            this.tone('rail-sing', 1820, 710, 0.18, 0.11, 'sine', 0.03)
          } else if (event.weapon === 'viper') {
            this.tone('dart', 860, 120, 0.095, 0.15, 'triangle')
            this.noise('dart-air', 4500, 0.09, 0.19)
          } else if (event.weapon === 'shard') {
            this.tone('hail-low', 175, 38, 0.22, 0.33, 'sine')
            this.noise('hail', 3100, 0.2, 0.37)
            this.tone('hail-ice', 2370, 1980, 0.19, 0.09, 'sine', 0.03)
          } else if (event.weapon === 'storm') {
            this.noise('static', 4250, 0.19, 0.42)
            this.tone('thunder', 238, 35, 0.23, 0.38, 'triangle')
          } else if (event.weapon === 'frost' || event.weapon === 'prism') {
            this.tone('plasma', event.weapon === 'frost' ? 760 : 1480, 135, 0.22, 0.28, 'triangle')
            this.noise('spark', 3400, 0.13, 0.38)
          } else if (event.weapon === 'shotgun') {
            this.noise('shotgun', 1050, 0.24, 0.85)
            this.tone('shotgun-low', 115, 28, 0.24, 0.65, 'sine')
          } else if (event.weapon === 'smg') {
            this.noise('zip', 3900, 0.076, 0.4)
            this.tone('pulse', 256, 81, 0.08, 0.28, 'triangle')
          } else if (event.weapon === 'rifle') {
            this.noise('thwack', 1850, 0.16, 0.55)
            this.tone('crack', 171, 46, 0.13, 0.46, 'sine')
            this.tone('echo', 399, 94, 0.12, 0.08, 'triangle', 0.067)
          } else if (event.weapon === 'machineGun') {
            this.noise('automatic', 3100, 0.07, 0.43)
            this.tone('automatic-low', 155, 64, 0.075, 0.3, 'triangle')
          } else if (event.weapon === 'rocket') {
            this.noise('rocket', 390, 0.27, 0.64)
            this.tone('rocket-low', 81, 32, 0.32, 0.66, 'sine')
          } else {
            this.noise('pistol', 4100, 0.105, 0.55)
            this.tone('pistol-low', 225, 59, 0.12, 0.36, 'triangle')
          }
          break
        case 'special':
          this.tone('special', 210, 72, 0.25, 0.46, 'sawtooth')
          this.noise('sweep', 1600, 0.3, 0.43)
          break
        case 'charge':
          this.tone('rise', 146, 738, 0.25, 0.23, 'sine')
          break
        case 'warning':
          this.tone('alarm', 243, 201, 0.24, 0.17, 'triangle')
          this.tone('alarm-echo', 330, 287, 0.21, 0.17, 'triangle', 0.27)
          break
        case 'host':
          this.hosted(event.source, event.power)
          break
        case 'rupture':
        case 'surge':
          this.noise('wave', 410, 0.57, 0.72)
          this.tone('wave-bass', 180, 32, 0.48, 0.66, 'sine')
          break
        case 'loaded': {
          const energy = ['sun', 'storm', 'prism', 'frost', 'lantern'].includes(event.weapon)
          if (energy) {
            this.tone('resonator', 460, 1620, 0.18, 0.12, 'sine')
          } else {
            const heavy = ['rocket', 'shotgun', 'machineGun', 'mortar', 'censer'].includes(event.weapon)
            this.noise('latch', heavy ? 1420 : 3560, 0.067, 0.27)
            this.tone('seat', heavy ? 284 : 612, heavy ? 75 : 173, 0.063, 0.19, 'triangle', 0.027)
          }
          break
        }
        case 'reload':
          this.noise('reload', 3300, 0.115, 0.19)
          this.tone('clip', 900, 480, 0.13, 0.14, 'triangle')
          break
        case 'power':
          if (event.source === 'earthdrum') {
            this.noise('drum-hide', 720, .09, .27)
            this.tone('drum-body', 146, 44, .38, .43, 'sine')
            this.tone('drum-rim', 226, 98, .16, .15, 'triangle', .016)
          } else if (event.source === 'nightglass') {
            if (event.powerPhase === 'cast') {
              if (event.dx === 0) this.tone('moon-open', 230, 790, .23, .13, 'sine')
            } else {
              this.noise('moon-shard', 3180, .075, .095)
              this.tone('moon-fall', 780, 108, .14, .15, 'triangle')
            }
          } else if (event.source === 'greenward') {
            const opening = event.powerPhase === 'cast'
            this.noise('canopy', opening ? 1960 : 780, opening ? .32 : .11, .13)
            this.tone('leaf-guard', opening ? 275 : 505, opening ? 590 : 189, .24, .12, 'sine')
          } else if (event.source === 'windboot') {
            this.noise('wingstep', 2440, .14, .07)
          } else if (event.source === 'luckycoin') {
            this.tone('lucky-edge', 928, 1470, .09, .045, 'sine')
          } else if (event.source === 'ironheart') {
            this.tone('iron-pulse', 126, 64, .18, .16, 'triangle')
          } else if (event.source === 'flareguard') {
            this.noise('backlight', 3720, 0.24, 0.24)
            this.tone('solar-deflect', 230, 1510, 0.21, 0.14, 'triangle')
          } else if (event.source === 'backtrace') {
            this.tone('trace-back', 930, 92, 0.21, 0.15, 'sine')
            this.noise('trace-slip', 1570, 0.14, 0.21)
            this.tone('trace-land', 325, 595, 0.18, 0.11, 'sine', 0.11)
          } else if (event.source === 'tuningfork') {
            this.noise('fork-knock', 420, 0.18, 0.33)
            this.tone('fork-a', 784, 783, 0.72, 0.11, 'sine')
            this.tone('fork-b', 790, 789, 0.69, 0.09, 'sine')
          } else if (event.powerId === 'lodestar') {
            if (event.powerPhase === 'cast') {
              this.tone('weight-fall', event.source === 'eclipse' ? 1260 : 510, 85, 0.4, 0.14, 'triangle')
              this.noise('chain-slide', 4200, 0.25, 0.09)
            } else {
              this.noise('bronze-impact', 410, 0.21, 0.42)
              this.tone('bronze-thump', 137, 31, 0.44, 0.48, 'sine')
              this.tone('bronze-rim', 742, 704, 0.61, 0.088, 'triangle', 0.027)
              if (event.source === 'eclipse') this.noise('corona', 2060, 0.58, 0.19)
            }
          } else if (event.powerId === 'sunbee') {
            if (event.powerPhase === 'cast') this.tone('bee-wings', 170, 389, 0.3, 0.04, 'triangle')
            else this.tone('bee-tip', 1420, 265, 0.12, 0.1, 'sine')
          } else if (event.powerId === 'sandclock') {
            const out = event.powerPhase === 'cast'
            this.noise('grain-shift', out ? 5400 : 2900, 0.42, 0.125)
            this.tone('grain-hiss', out ? 880 : 310, out ? 310 : 880, 0.34, 0.036, 'sine')
          } else if (event.powerId === 'quake') this.tone('fault', 133, 29, 0.46, 0.39, 'triangle')
          else if (event.powerId === 'blades') {
            this.noise('unsheathe', 5200, 0.2, 0.2)
            this.tone('blade-ring', 2093, 1980, 0.5, 0.07, 'sine')
          } else if (event.powerId === 'scythe') {
            this.noise('reap', 640, 0.34, 0.42)
            this.tone('reap-low', 210, 62, 0.3, 0.2, 'triangle')
            this.tone('reap-ring', 1318, 1240, 0.62, 0.07, 'sine', 0.09)
          } else if (event.powerId === 'orbit') this.tone('moon', 910, 1270, 0.34, 0.11, 'sine')
          else if (event.powerId === 'pyre') this.noise('pyre', 303, 0.37, 0.38)
          else if (event.powerId === 'lightning' || event.powerId === 'shock') {
            this.noise('thunder', 1800, 0.27, 0.42)
            this.tone('thunder-low', 78, 28, 0.31, 0.32, 'sine')
          } else if (event.powerId === 'meteor') {
            if (event.powerPhase === 'cast') {
              this.tone('falling', 720, 100, 0.32, 0.2, 'triangle')
              break
            }
            this.noise('meteor', 560, 0.48, 0.65)
            this.tone('meteor-low', 105, 25, 0.48, 0.55, 'triangle')
          } else if (event.powerId === 'waterfall') this.noise('water', 620, 0.43, 0.34)
          else this.tone('aura', 156, 74, 0.26, 0.15, 'sine')
          break
        case 'explosion':
          this.tone('boom', 93, 18, 0.43, 0.52, 'sawtooth')
          break
        case 'hurt':
          this.tone('hurt', 64, 32, 0.25, 0.5, 'square')
          break
        case 'parry':
          this.tone('parry', 950, 270, 0.25, 0.26, 'triangle')
          break
        case 'evade':
          this.tone('time-stop', 420, 56, 0.34, 0.33, 'sine')
          this.noise('slip', 4700, 0.16, 0.13)
          this.tone('glass', 1318, 1312, 0.41, 0.13, 'sine', 0.045)
          this.tone('glass-tail', 1976, 1970, 0.46, 0.085, 'sine', 0.114)
          break
        case 'sidestep':
          this.noise('ghost', 2600, 0.15, 0.2)
          this.tone('ghost-tone', 720, 1080, 0.14, 0.09, 'sine')
          break
        case 'dash':
          this.tone('dash', 135, 410, 0.12, 0.12, 'sine')
          break
        case 'objective':
          if (event.source === 'chest') {
            // It falls for four tenths of a second and lands with its whole weight.
            this.tone('chest-fall', 620, 180, 0.4, 0.07, 'sine')
            this.tone('chest-land', 96, 40, 0.36, 0.44, 'triangle', 0.42)
            this.tone('chest-ring', 392 * 2 ** (event.power / 6), 392 * 2 ** (event.power / 6), 0.8, 0.07, 'sine', 0.5)
            break
          }
          if (event.source === 'trial-lost') {
            this.tone('trial-lost', 262, 98, 0.7, 0.2, 'triangle')
            break
          }
          if (event.source === 'trial' || event.source === 'trial-won') {
            const notes = event.source === 'trial' ? [0, 7, 12] : [0, 4, 7, 12, 16]
            for (const [i, n] of notes.entries()) {
              const f = 196 * 2 ** (n / 12)
              this.tone('trial-' + i, f, f, 0.8, 0.13, 'triangle', i * 0.09)
            }
            break
          }
          this.tone('signal', 355, 715, 0.55, 0.19, 'sine')
          break
        case 'checkpoint':
          this.tone('signal', 355, 715, 0.55, 0.19, 'sine')
          break
      }
    }
  }

  /** The powers of the buried clothes. */
  private garb(event: CombatEvent) {
    if (event.source === 'tide' || event.source === 'reflection') {
      this.noise('tide-spray', 3800, 0.28, 0.09)
      this.tone('tide-pull', 760, 245, 0.25, 0.08, 'sine')
    } else if (event.source === 'daybreak' || event.source === 'ward') {
      this.noise('ward-snap', 2400, 0.085, 0.14)
      this.tone('ward-ring', 1570, 1290, 0.37, 0.09, 'triangle')
    } else if (event.source === 'horn') {
      // A hunting horn: the fifth, then the octave above, with breath in it.
      for (const [i, f] of [146.8, 220, 293.7].entries()) {
        this.tone('horn-' + i, f * 0.985, f, 0.9 - i * 0.14, 0.17 - i * 0.03, 'sawtooth', i * 0.17)
        this.tone('horn-body-' + i, f * 0.5, f * 0.5, 0.9 - i * 0.14, 0.14, 'triangle', i * 0.17)
      }
      this.noise('horn-breath', 900, 0.5, 0.1)
    } else if (event.source === 'refusal') {
      this.tone('refusal-low', 62, 31, 1.3, 0.5, 'sine')
      for (const [i, f] of [392, 587, 784, 1175].entries())
        this.tone('refusal-' + i, f, f, 1.2, 0.09, 'triangle', 0.06 + i * 0.05)
      this.noise('refusal-ice', 5200, 0.6, 0.26)
    } else {
      this.noise('husk-crackle', 3400, 0.16, 0.16)
      this.tone('husk-puff', 190, 74, 0.16, 0.13, 'triangle')
    }
  }
  /** The bench: a hammer on the piece, and a chord when it becomes something more. */
  strike(how: 'raised' | 'ascended' | 'melded') {
    if (this.enabled && this.assets?.effect('stamp-rank', how === 'raised' ? 0.48 : 0.64)) return
    this.noise('bench-hit', 2600, 0.06, 0.3)
    this.tone('bench-iron', 1480, 1210, 0.22, 0.12, 'triangle')
    this.tone('bench-body', 210, 92, 0.12, 0.26, 'sine')
    if (how === 'raised') this.tone('bench-up', 740, 988, 0.24, 0.08, 'triangle', 0.09)
    else
      for (const [i, f] of [392, 494, 587, 784].entries())
        this.tone('bench-chord-' + i, f, f, 0.7, 0.1, 'triangle', 0.08 + i * 0.07)
  }
  /** Your companion. Short and light, since it is heard every other second. */
  companion(event: Pick<CombatEvent, 'source' | 'element'>) {
    if (!this.enabled || this.context?.state !== 'running') return
    switch (event.source) {
      case 'leap':
        this.noise('pet-leap', 1300, 0.12, 0.1)
        if (event.element === 'fire') this.tone('pet-growl', 118, 74, 0.18, 0.12, 'sawtooth')
        else this.tone('pet-yip', 720, 1180, 0.09, 0.05, 'triangle')
        return
      case 'bite':
        this.noise('pet-bite', 1900, 0.07, 0.2)
        this.tone('pet-jaw', 210, 72, 0.09, 0.18, 'triangle')
        return
      case 'arc':
        this.noise('pet-arc', 6200, 0.1, 0.15)
        this.tone('pet-arc-tone', 1960, 520, 0.11, 0.05, 'sawtooth')
        return
      case 'breath':
        this.noise('pet-breath', 2700, 0.52, 0.2)
        this.tone('pet-breath-low', 164, 82, 0.46, 0.1, 'triangle')
        return
      case 'stoop':
        // Two hoarse caws and the wind of the dive.
        for (let i = 0; i < 2; i++) this.tone('pet-caw-' + i, 560 - i * 50, 370, 0.12, 0.06, 'sawtooth', i * 0.13)
        this.noise('pet-dive', 900, 0.24, 0.16)
        return
      case 'guard':
        this.tone('pet-guard', 392, 784, 0.34, 0.13, 'triangle')
        this.tone('pet-guard-high', 1174, 1568, 0.5, 0.06, 'sine', 0.06)
    }
  }

  /** The flies: a call before the sweep, spit, slime, jaws, and a shell that breaks. */
  private fly(event: CombatEvent) {
    if (event.type === 'kill') {
      const big = event.bug === 'spitter'
      this.noise('fly-burst', big ? 700 : 1500, big ? 0.26 : 0.13, big ? 0.46 : 0.26)
      this.tone('fly-crack', big ? 300 : 620, big ? 52 : 130, big ? 0.2 : 0.09, big ? 0.32 : 0.16, 'triangle')
      return
    }
    switch (event.source) {
      case 'sweep':
        // A dry chirr that climbs, twice.
        for (let i = 0; i < 2; i++) {
          this.tone('sweep-call-' + i, 196, 392, 0.42, 0.13, 'sawtooth', i * 0.4)
          this.tone('sweep-edge-' + i, 207, 415, 0.42, 0.1, 'sawtooth', i * 0.4)
        }
        this.tone('alarm', 243, 201, 0.24, 0.17, 'triangle')
        return
      case 'broken':
        ;[523, 659, 784, 1046].forEach((n, i) => this.tone('broken-' + i, n, n, 0.42, 0.1, 'triangle', i * 0.07))
        return
      case 'spit':
        this.noise('hawk', 520, 0.2, 0.36)
        this.tone('hawk-low', 260, 90, 0.18, 0.2, 'sawtooth')
        return
      case 'splat':
        this.noise('slime', 430, 0.3, 0.46)
        this.tone('slime-low', 150, 46, 0.22, 0.28, 'sine')
        this.tone('slime-bubble', 210, 420, 0.13, 0.08, 'sine', 0.16)
        return
      case 'snap':
        this.noise('jaws', 2300, 0.07, 0.34)
        this.tone('jaws-low', 210, 90, 0.08, 0.24, 'triangle')
    }
  }

  private drone?: { source: AudioBufferSourceNode; level: GainNode; side: StereoPannerNode; loud: number }
  /** The beat of all their wings, as one loop. It is made at the first sweep and rests between them. */
  hum(amount: number, pan: number) {
    const { context, output } = this
    if (!context || !output) return
    const loud = this.enabled && context.state === 'running' ? Math.min(0.2, amount * 0.3) : 0
    if (!this.drone) {
      if (!loud) return
      const rate = context.sampleRate
      const buffer = context.createBuffer(1, rate, rate)
      const data = buffer.getChannelData(0)
      // Whole numbers of beats in one second, so that the loop has no seam.
      const wings = [118, 131, 139, 152, 171, 183, 204]
      let low = 0
      for (let i = 0; i < data.length; i++) {
        const t = i / rate
        let v = 0
        for (let k = 0; k < wings.length; k++) {
          const p = (t * wings[k]! + k * 0.37) % 1
          v += (p < 0.34 ? 1 - p / 0.17 : -0.4) * (0.7 + 0.3 * Math.sin(2 * Math.PI * (2 + k) * t))
        }
        low += (v - low) * 0.22
        data[i] = low * 0.2
      }
      const source = context.createBufferSource()
      source.buffer = buffer
      source.loop = true
      const level = context.createGain()
      level.gain.value = 0
      const side = context.createStereoPanner()
      source.connect(level).connect(side).connect(output)
      source.start()
      this.drone = { source, level, side, loud: 0 }
    }
    const { drone } = this
    if (Math.abs(drone.loud - loud) < 0.004 && (loud || !drone.loud)) return
    drone.loud = loud
    drone.level.gain.setTargetAtTime(loud, context.currentTime, 0.07)
    drone.source.playbackRate.setTargetAtTime(0.92 + loud * 0.9, context.currentTime, 0.1)
    drone.side.pan.setTargetAtTime(Math.max(-0.7, Math.min(0.7, pan)), context.currentTime, 0.1)
  }

  step(surface: import('./terrain.ts').Surface, side: number) {
    if (this.enabled && this.context?.state === 'running' && this.assets?.effect('step-' + surface, 0.22, 0.13)) return
    const freq =
      surface === 'rain'
        ? 1700
        : surface === 'grass'
          ? 980
          : surface === 'sand'
            ? 1850
            : surface === 'snow'
              ? 2820
              : 700
    this.noise('tread', freq * (side === 1 ? 1 : 0.86), surface === 'stone' ? 0.072 : 0.124, 0.093)
    this.tone('heel', surface === 'stone' ? 162 : 105, 51, 0.086, 0.099, 'sine')
    if (surface === 'rain') this.tone('drop', 366, 780, 0.08, 0.028, 'triangle', 0.046)
  }
  waterside(level: number, splash: boolean, croak: boolean) {
    if (this.enabled && this.context?.state === 'running') this.assets?.waterside(level, splash, croak)
  }

  music(track: string, ambient?: string, pressure = 1) {
    if (!this.enabled || this.context?.state !== 'running' || !this.assets) return
    if (this.levels.effects && this.warmedTrack !== track) {
      this.warmedTrack = track
      const stage = mapThemes.findIndex(name => name === track) + 1
      if (stage || track==='sunken-gate') {
        for (const id of fieldClips) this.assets.recording(id,true)
        for (const s of Object.values(SIGNATURES)) this.assets.recording(s.clip,true)
      }
      if (stage === 1) this.assets.recording('cry-ring', true)
      if (stage === 2 || track === 'sunken-gate') {
        for (const id of ['sunKing', 'falcon', 'bast', 'acolyte', 'cantor', 'dogman', 'veil']) this.assets.recording('cry-' + id, true)
      }
      if (stage) {
        for (const kind of ['grunt', 'shooter', 'wing'] as const)
          for (const breed of guises(kind, false, stage)) this.assets.recording('cry-' + breed, true)
        this.assets.recording('cry-weaver', true)
        this.assets.recording('cry-binder', true)
        for (const breed of BREEDS)
          if (SPECIES[breed].stage === stage) this.assets.recording('cry-' + breed, true)
      }
    }
    this.assets.loops(track, ambient, pressure)
  }

  fitPart(key: string, live = false) {
    // Animated installs get all their sound from the actual contacts below.
    if (live || !this.enabled || !this.levels.effects || this.context?.state !== 'running') return
    if (this.assets?.effect(fittingClip(key), 0.55, 0.06, false)) return
    const soft = key === 'wrap' || key === 'sheath'
    const metal = key === 'magazine' || key === 'barrel'
    const pitch = soft ? 330 : metal ? 790 : key === 'sight' ? 1810 : key === 'rune' ? 2280 : 1120
    this.noise('socket-' + key, soft ? 1800 : 3500, soft ? 0.27 : 0.09, 0.14)
    this.tone('seat-' + key, pitch, pitch * 0.44, soft ? 0.12 : 0.055, 0.08, 'triangle', 0.11)
    this.tone(
      'catch-' + key,
      pitch * 1.35,
      pitch * 0.88,
      key === 'rune' ? 0.34 : 0.06,
      0.08,
      'sine',
      metal ? 0.195 : 0.15,
    )
  }
  /** Only decode these expedition sounds once the egg can actually be found. */
  warmWatch() {
    if (this.enabled && this.levels.effects > 0) void this.assets?.warm([
      'fx-ballista','fx-ballista-2','fx-spire','fx-watchbell','fx-kindle-fire',
    ])
  }
  watchShot(type: 'bolt' | 'ram' | 'frost') {
    if (!this.enabled || this.levels.effects <= 0 || this.context?.state !== 'running') return
    const key = type === 'bolt' ? 'fx-ballista' : type === 'ram' ? 'fx-watchbell' : 'fx-spire'
    this.assets?.effect(this.take(key), type === 'ram' ? .31 : .41, .105, true, { group:key, voices:2 })
  }
  warmSky() {
    if (this.enabled && this.levels.effects > 0) void this.assets?.warm([
      'weave-fit','fx-nock','fx-galeheart','cry-draconian','fx-frostchain',
      'fx-kindle-fire','fx-kindle-purr','fx-kindle-chirp',
    ])
  }
  sky(cue: 'nest' | 'hatch' | 'answer' | 'saddle' | 'lift' | 'fire' | 'alight' | 'wing') {
    const assets = this.assets
    if (!this.enabled || !assets || this.levels.effects <= 0 || this.context?.state !== 'running') return
    const play = (key: string, level: number, rate: number, delay = 0) =>
      assets.effect(key, level, .055, false, { group:'kindle', voices:3, rate, delay })
    switch (cue) {
      case 'nest': play('weave-fit', .38, .79); break
      case 'hatch': play('fx-frostchain', .23, .86); play('fx-kindle-chirp', .32, 1, .48); break
      case 'answer': play('fx-kindle-purr', .33, 1); break
      case 'saddle': play('fx-nock', .36, .86); play('cry-draconian', .21, 1.07, .27); break
      case 'lift': play('fx-galeheart', .34, .77); play('cry-draconian', .18, .83, .13); break
      case 'fire': play('fx-kindle-fire', .39, 1); break
      case 'alight': play('weave-fit', .32, .68); break
      case 'wing': this.fitSlice('fx-galeheart', .05, .37, .13, .86); break
    }
  }

  /** Cut a single action out of the bench recordings. Fades keep cuts inside a scrape quiet. */
  private fitSlice(clip: string, offset: number, length: number, volume: number, speed: number) {
    const { context, assets } = this
    if (!context || !assets) return false
    const buffer = assets.recording(clip)
    if (!buffer) return false
    const now = context.currentTime
    const rate = speed * (0.97 + Math.random() * 0.06)
    const end = now + length / rate
    const source = context.createBufferSource()
    const level = context.createGain()
    source.buffer = buffer
    source.playbackRate.value = rate
    level.gain.setValueAtTime(0, now)
    level.gain.linearRampToValueAtTime(volume, now + 0.003)
    level.gain.setValueAtTime(volume, end - 0.016)
    level.gain.linearRampToValueAtTime(0, end)
    source.connect(level).connect(assets.buses.effects)
    source.onended = () => {
      source.disconnect()
      level.disconnect()
    }
    source.start(now, offset)
    source.stop(end)
    return true
  }
  /** One knock of a part on its way onto a weapon. */
  fitKnock(key: string, sound: 'tick' | 'slide' | 'slap' | 'wind' | 'ring' | 'set', force: number) {
    if (!this.enabled || !this.levels.effects || this.context?.state !== 'running') return
    // A slow frame can cross several rail teeth. Keep the final latch independent.
    const id = 'bench-' + key + '-' + sound
    const now = this.context.currentTime
    if (now - (this.last.get(id) ?? -1) < 0.055) return
    this.last.set(id, now)
    const loud = 0.08 + 0.14 * Math.min(1, force)
    switch (sound) {
      case 'tick':
        if (key === 'muzzle') {
          // Alternate the two thread strokes, saving the hard stop for the final turn.
          const second = this.lastTake.get(id) === 0
          this.lastTake.set(id, second ? 1 : 0)
          if (second ? this.fitSlice('thread-fit', 0.455, 0.17, 0.66, 1.06)
            : this.fitSlice('thread-fit', 0.044, 0.21, 0.87, 1.24)) return
        } else if (key === 'sight' && (force > 0.2
          ? this.fitSlice('seat-fit', 0, 0.13, 0.29, 1.11)
          : this.fitSlice('seat-fit', 0.25, 0.086, 0.36, 1.28))) return
        this.noise('fit-tick', 5200, 0.025, loud * 1.3)
        this.tone('fit-tick-body', 1900, 1300, 0.03, loud * 0.4, 'triangle')
        return
      case 'slide':
        if (key === 'magazine' && this.fitSlice('thread-fit', 0.45, 0.19, 0.68, 0.87)) return
        if (key === 'barrel' && this.fitSlice('thread-fit', 0.04, 0.22, 0.84, 0.83)) return
        if (key === 'sheath' && this.fitSlice('weave-fit', 0.028, 0.36, 0.23, 0.77)) return
        this.noise('fit-slide', key === 'edge' ? 6400 : 2600, key === 'edge' ? 0.34 : 0.17, loud)
        if (key === 'edge') this.tone('fit-hone', 2350, 3150, 0.3, 0.03, 'sine')
        return
      case 'wind':
        if (key === 'wrap' && this.fitSlice('weave-fit', 0.155, 0.19, 0.32, 1.17)) return
        this.noise('fit-wind', key === 'wrap' ? 1500 : 3000, 0.13, loud)
        return
      case 'slap':
        if (key === 'magazine' && this.fitSlice('seat-fit', 0, 0.16, 0.57, 0.96)) return
        if (key === 'sheath' && this.fitSlice('weave-fit', 0.077, 0.32, 0.4, 0.91)) return
        this.noise('fit-slap', 1700, 0.07, loud * 2)
        this.tone('fit-slap-body', 260, 92, 0.1, loud * 1.6, 'triangle')
        this.tone('fit-slap-latch', 1450, 900, 0.05, loud * 0.6, 'square', 0.03)
        return
      case 'ring': {
        const high = key === 'ice' || key === 'fire'
        this.noise('fit-ring', 4200, 0.05, loud * 1.4)
        for (const [i, f] of (high ? [784, 1175, 1568] : [1240, 1862, 2790]).entries())
          this.tone('fit-ring-' + i, f, f * 0.995, 0.85 - i * 0.2, loud * (0.5 - i * 0.12), 'sine', i * 0.012)
        return
      }
      case 'set':
        if (key === 'magazine' && this.fitSlice('seat-fit', 0.25, 0.095, 0.68, 0.98)) return
        if (key === 'muzzle' && this.fitSlice('thread-fit', 0.905, 0.21, 0.61, 0.94)) return
        if (key === 'wrap' && this.fitSlice('weave-fit', 0.075, 0.34, 0.37, 1.06)) return
        if (this.fitSlice('lock-fit', 0.012, 0.28, 0.48 * force, key === 'sight' ? 1.18 : 0.86)) return
        this.noise('fit-set', 3100, 0.05, loud * 1.8)
        this.tone('fit-set-body', 340, 128, 0.09, loud * 1.4, 'triangle')
        this.tone('fit-set-latch', 1680, 1120, 0.06, loud * 0.7, 'triangle', 0.035)
    }
  }
  impact(kind: 'wood' | 'stone' | 'fall' | 'build', completed = 0) {
    // The last strike of each course rings higher. Keep at most two hammer tails.
    const cap = kind === 'build' && completed > 0
    const rate = cap ? 1.04 + 0.21 * completed : 0.96 + 0.08 * Math.random()
    if (this.enabled && this.context?.state === 'running' &&
      this.assets?.effect('work-' + kind, cap ? 0.61 : 0.52, 0.065, false,
        { rate, group: 'work-' + kind, voices: 2 })) return
    if (kind === 'fall') {
      this.noise('brush', 1200, 0.74, 0.57)
      this.noise('thunk', 190, 0.68, 0.86)
      this.tone('tree-low', 93, 24, 0.6, 0.65, 'sine')
      this.tone('snap', 178, 40, 0.28, 0.32, 'triangle', 0.07)
    } else if (kind === 'stone') {
      this.noise('mine', 3500, 0.21, 0.6)
      this.tone('ore', 1584, 1565, 0.34, 0.21, 'sine')
      this.tone('ore-ring', 2600, 2510, 0.26, 0.092, 'sine', 0.04)
    } else {
      const pitch = (kind === 'wood' ? 172 : 282) * rate
      this.noise('axe', 780, 0.17, 0.58)
      this.tone('log', pitch, pitch * 0.45, 0.195, 0.51, 'triangle')
      this.tone('chips', pitch * 3.1, pitch, 0.13, 0.14, 'sine', 0.06)
    }
  }

  ui(action: 'tap' | 'node' | 'learn' | 'fit' | 'card') {
    if (
      this.enabled &&
      this.context?.state === 'running' &&
      this.assets?.effect(
        action === 'learn' ? 'star-learn' : action === 'card' ? 'page-draw' : action,
        0.33,
        0.06,
        false,
      )
    )
      return
    if (action === 'node') this.tone('node', 493, 740, 0.2, 0.11, 'sine')
    else if (action === 'fit') {
      this.noise('socket', 1600, 0.08, 0.23)
      this.tone('clasp', 205, 51, 0.13, 0.33, 'triangle')
      this.tone('lock', 880, 659, 0.25, 0.12, 'sine', 0.17)
    } else if (action === 'learn' || action === 'card') {
      this.noise('cinders', 2350, 0.38, 0.16)
      this.tone('seal', 225, 43, 0.38, 0.32, 'triangle')
      for (const [i, n] of [392, 494, 587, 784].entries())
        this.tone('unfold' + i, n * 0.97, n, 0.43, 0.12, 'sine', i * 0.085)
    } else this.tone('tap', 330, 174, 0.067, 0.088, 'triangle')
  }

  /** A button pressed in: the familiar tap with a little body under it. */
  press() {
    if (!this.enabled || this.context?.state !== 'running') return
    if (!this.assets?.effect('tap', 0.3, 0.04, false)) this.tone('tap', 330, 174, 0.067, 0.088, 'triangle')
    this.tone('press-body', 150, 68, 0.07, 0.1, 'sine')
  }

  /** The same button springing back. */
  release() {
    if (!this.enabled || this.context?.state !== 'running') return
    this.tone('release', 1180, 860, 0.035, 0.028, 'triangle')
  }

  whistle(all: boolean) {
    this.tone('whistle', 1030, 1620, 0.144, 0.048, 'sine')
    this.tone('whistle-tail', 1620, 1320, 0.105, 0.034, 'sine', 0.118)
    if (all) this.tone('whistle-all', 1440, 1850, 0.19, 0.04, 'sine', 0.28)
  }
  signal(count: number) {
    if (this.enabled && this.context?.state === 'running' && this.assets?.effect('signal', 0.34, 0.4, false)) return
    for (let i = 0; i < count; i++) {
      this.tone('morse' + i, 550, 450, 0.056, 0.095, 'triangle', 0.105 * i)
      this.tone('tap' + i, 183, 68, 0.087, 0.19, 'sine', 0.105 * i)
    }
  }

  /** A rune stone touching down: a stone clink, and a ring that grows with its grade. */
  private rune(grade: number, speed: number) {
    const weight = Math.min(1, speed / 6)
    this.noise('rune-clink', 2500 + grade * 260, 0.055, 0.05 + 0.07 * weight)
    const ring = RUNE_RING[Math.max(0, Math.min(RUNE_RING.length - 1, Math.round(grade)))]
    this.tone('rune-ring', ring, ring * 0.985, 0.16 + 0.09 * grade, 0.022 + 0.016 * grade, 'sine')
    if (grade >= 3) this.tone('rune-fifth', ring * 1.5, ring * 1.49, 0.42 + 0.2 * (grade - 3), 0.03, 'sine', 0.06)
    if (grade >= 4) {
      this.tone('rune-octave', ring * 2, ring * 1.98, 0.95, 0.032, 'sine', 0.12)
      this.tone('rune-root', ring / 2, ring / 2, 0.9, 0.04, 'triangle', 0.02)
    }
  }

  /** The wheels of a hand of cards: a click for every picture that passes, and a stop that rings like its grade. */
  tablet(kind: 'land' | 'turn' | 'choose' | 'dust' | 'skip', grade = 0) {
    if (kind === 'skip' || kind === 'choose') this.assets?.stopGroup('tablet-turn')
    if (!this.enabled || this.context?.state !== 'running' || kind === 'skip') return
    const key = 'tablet-' + kind
    const volume = {land: .48, turn: .72, choose: .86, dust: .63}[kind]
    this.assets?.effect(key, volume, .04, false, {group:key, voices:2,
      delay:kind === 'dust' ? .085 : 0, rate:kind === 'land' ? 1.08 - grade * .044 : 1})
  }

  reel(kind: 'tick' | 'stop', grade: number) {
    if (kind === 'tick') return this.rewardCue('tick')
    this.rewardCue('slam')
    this.rune(grade, 6)
  }

  /** The Reliquary, and everything precious that arrives: lever, wheels, a held breath, light and weight. */
  machine(what: import('./slotView.ts').SlotCue, grade: number) {
    if (!this.enabled || this.context?.state !== 'running') return
    switch (what) {
      case 'tick':
        return this.rewardCue('tick')
      case 'stop':
        this.noise('wheel-stop', 420, 0.09, 0.3)
        this.tone('wheel-thud', 118, 62, 0.16, 0.3, 'triangle')
        return this.assets?.effect('node', 0.3, 0.12)
      case 'lever':
        this.noise('lever', 1500, 0.07, 0.2)
        this.tone('lever-spring', 330, 92, 0.24, 0.16, 'triangle')
        return this.noise('lever-ratchet', 3200, 0.16, 0.12)
      case 'tense':
        // Three heartbeats and a line that climbs under them.
        for (const [i, at] of [0, 0.62, 1.24].entries())
          this.tone('tense-' + i, 66, 48, 0.26, 0.34 + i * 0.05, 'sine', at)
        return this.tone('tense-line', 196, 392, 1.7, 0.035, 'sine')
      case 'rise':
        this.noise('ascent-air', 900, 0.5, 0.16)
        return this.tone('ascent-rise', 146.8, 293.7 * (1 + grade * 0.1), 0.85, 0.09, 'sine')
      case 'grade':
        return this.tone('ascent-grade', 220 * 2 ** (grade / 6), 220 * 2 ** (grade / 6), 0.5, 0.08, 'triangle')
      case 'reveal':
        if (grade >= 3) this.reward()
        return this.rune(grade + 1, 7)
      case 'land':
        this.tone('ascent-land', 92, 38, 0.34, 0.42, 'triangle')
        return this.noise('ascent-dust', 300, 0.22, 0.24)
    }
  }

  /** A chest in a run: it drops, the light climbs a scale and the lid gives way. */
  haul(what: import('./haul.ts').HaulCue, grade: number) {
    if (!this.enabled || this.context?.state !== 'running') return
    const step = 196 * 2 ** ([0, 2, 4, 7, 9, 12][grade]! / 12)
    switch (what) {
      case 'drop':
        this.tone('haul-drop', 88, 40, 0.32, 0.4, 'triangle', 0.2)
        return this.noise('haul-wood', 380, 0.16, 0.26)
      case 'climb':
        this.noise('haul-lid', 900 + grade * 150, 0.05, 0.14)
        this.tone('haul-step', step, step * 1.01, 0.42, 0.11, 'triangle')
        return this.tone('haul-step-high', step * 2, step * 2.02, 0.5, 0.045, 'sine', 0.03)
      case 'hold':
        return this.tone('haul-hold', step / 2, step, 0.42 + grade * 0.05, 0.08, 'sine')
      case 'burst':
        this.assets?.effect('tomb-coffer', 0.68)
        this.noise('haul-burst', 1500, 0.34, 0.34)
        this.tone('haul-thump', 120, 44, 0.4, 0.42, 'triangle')
        for (const [i, n] of [0, 4, 7, 12, 16].slice(0, 2 + Math.min(3, grade)).entries())
          this.tone('haul-chord-' + i, step * 2 ** (n / 12), step * 2 ** (n / 12), 0.9, 0.07, 'sine', i * 0.05)
        return
      case 'rise':
        return this.noise('haul-rise', 1100, 0.6, 0.12)
      default:
        return this.machine(what, grade)
    }
  }

  /** A great power: a low swell and a chord in its own key, then the sound of what it throws. */
  feat(id: FeatId | 'call', beat = 0) {
    if (!this.enabled || this.context?.state !== 'running') return
    const chord = (root: number, steps: readonly number[], wave: OscillatorType, volume: number, long: number) =>
      steps.forEach((step, i) => {
        const n = root * 2 ** (step / 12)
        this.tone('feat-chord-' + i, n, n * 1.003, long - i * 0.08, volume, wave, i * 0.055)
      })
    if (id === 'call' || beat === 9) {
      this.tone('call-low', 65.4, 65.4, 2.1, 0.2, 'triangle')
      return chord(id === 'call' ? 130.8 : 196, beat === 9 ? [0, 7, 12, 16, 19] : [0, 7, 12, 14], 'sine', 0.085, 1.9)
    }
    if (beat === 0) {
      this.assets?.effect('surge', 0.4, 0.2)
      this.tone('feat-low', 98, 33, 0.95, 0.4, 'triangle')
      this.noise('feat-air', 620, 0.7, 0.36)
      chord(FEAT_ROOT[id], FEAT_CHORD[id] ?? [0, 7, 12, 15], 'sine', 0.07, 1.25)
    }
    switch (id) {
      case 'arrowfall':
        if (beat === 1) this.noise('arrow-falls', 2600, 0.16, 0.13)
        break
      case 'fallingsky':
        if (beat > 0 && this.assets?.effect(beat === 1 ? 'fx-entry' : 'fx-bolide',
          beat === 1 ? .33 : beat === 2 ? .72 : .38, .08, false,
          {group:beat === 1 ? 'fx-entry' : 'fx-bolide', voices:2, rate:beat === 1 ? .81 : beat === 2 ? .85 : 1.08})) break
        if (beat === 1) this.tone('star-falls', 880, 120, 0.36, 0.05, 'sawtooth')
        else if (beat > 1) {
          this.noise('star-lands', 420, 0.3, beat === 2 ? 0.4 : 0.22)
          this.tone('star-thump', 88, 24, 0.32, beat === 2 ? 0.34 : 0.18, 'triangle')
        }
        break
      case 'standingstones':
        this.noise('stones-grind', beat ? 300 : 190, 0.6, 0.5)
        this.tone('stones-thump', 74, 22, 0.6, 0.42, 'triangle', beat ? 0.26 : 0.1)
        break
      case 'longnight':
        if (beat === 1) {
          this.noise('ice-breaks', 5200, 0.34, 0.42)
          ;[2093, 2637, 3136, 3951].forEach((n, i) => this.tone('ice-' + i, n, n * 0.98, 0.5, 0.05, 'sine', i * 0.03))
        } else this.tone('ice-sets', 1760, 3520, 0.4, 0.06, 'sine')
        break
      case 'bloodmoon':
        // A heart that beats once a second.
        this.tone('moon-heart', 62, 40, 0.16, 0.42, 'sine')
        this.tone('moon-heart-2', 56, 36, 0.18, 0.34, 'sine', 0.2)
        break
      case 'firewheel':
        this.noise('wheel', 900 + beat * 240, 0.32, 0.4)
        this.tone('wheel-low', 150, 44, 0.3, 0.26, 'sawtooth')
        break
      case 'flood':
        this.noise('flood', 480, 1.2, 0.52)
        break
      case 'vaultbreak':
        if (beat === 1) {
          this.noise('thunder', 1800, 0.27, 0.34)
          this.tone('vault-crack', 1500, 90, 0.18, 0.13, 'sawtooth')
        }
        break
      case 'whitewall':
        this.tone('ward-bell', 523, 519, 0.9, 0.12, 'triangle')
        this.noise('ward-stone', 700, 0.2, 0.34)
        break
      case 'stoppedclock':
        this.tone('clock-tick', beat ? 1900 : 2400, 1500, 0.045, 0.16, 'square')
        this.tone('clock-tock', 1200, 900, 0.05, 0.12, 'square', 0.5)
        break
    }
  }

  rewardCue(step: Cue) {
    if (!this.enabled || this.context?.state !== 'running') return
    if (step === 'finish') this.reward()
    if (step === 'drop') this.assets?.effect('card', 0.26, 0.2)
    if (step === 'slam') this.assets?.effect('node', 0.45, 0.15)
    if (step === 'store') this.assets?.effect('pickup', 0.4, 0.1)
    if (step === 'fly') this.assets?.effect('fit', 0.4, 0.1)
    if (step === 'tick') this.assets?.effect('card', 0.13, 0.05, true, { group: 'wheel', voices: 3, rate: 1.35 })
  }

  reward(): void {
    if (this.enabled && this.context?.state === 'running' && this.assets?.effect('reward', 0.48, 0.3, false)) return
    this.tone('reward-root', 261.63, 261.63, 0.55, 0.28, 'sine')
    this.tone('reward-fifth', 392, 392, 0.63, 0.18, 'triangle', 0.07)
    this.tone('reward-octave', 523.25, 523.25, 0.74, 0.14, 'sine', 0.15)
  }

  private noise(id: string, frequency: number, length: number, volume: number): void {
    const context = this.context
    if (!this.enabled || !context || !this.output || !this.noiseBuffer || context.state !== 'running') return
    const now = context.currentTime
    if (now - (this.last.get(id) ?? -1) < 0.06) return
    this.last.set(id, now)
    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const envelope = context.createGain()
    source.buffer = this.noiseBuffer
    filter.type = 'bandpass'
    filter.Q.value = 0.48
    filter.frequency.setValueAtTime(frequency, now)
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, frequency / 4), now + length)
    envelope.gain.setValueAtTime(volume, now)
    envelope.gain.exponentialRampToValueAtTime(0.001, now + length)
    source.connect(filter).connect(envelope).connect(this.output)
    source.start(now, Math.random() * 0.4)
    source.stop(now + length)
  }

  /** The sealed weapons and powers. Says whether nothing more should be heard for this event. */
  private shelf(event: CombatEvent): boolean {
    if (event.type === 'attack') {
      switch (event.weapon) {
        case 'flame':
          this.noise('breath', 520 + Math.random() * 160, 0.24, 0.34)
          this.tone('breath-low', 74, 46, 0.22, 0.2, 'sawtooth')
          return true
        case 'nailer':
          this.noise('nail', 5200, 0.045, 0.32)
          this.tone('nail-knock', 310, 96, 0.06, 0.32, 'triangle')
          this.tone('nail-iron', 2430, 2180, 0.09, 0.05, 'sine', 0.012)
          return true
        case 'mortar':
          this.tone('thump', 128, 34, 0.24, 0.6, 'sine')
          this.noise('thump-air', 380, 0.16, 0.4)
          this.tone('shell-sing', 540, 990, 0.5, 0.05, 'sine', 0.08)
          return true
        case 'lantern':
          // Two voices a hair apart, so they beat against each other.
          this.tone('soul-a', 392, 587, 0.42, 0.11, 'sine')
          this.tone('soul-b', 398, 580, 0.46, 0.1, 'sine', 0.02)
          this.noise('soul-air', 2300, 0.26, 0.12)
          return true
        case 'censer':
          this.noise('chain', 3600, 0.14, 0.2)
          this.tone('chain-links', 1720, 1310, 0.12, 0.06, 'triangle', 0.03)
          this.noise('censer-air', 460, 0.24, 0.32)
          return true
      }
      return false
    }
    if (event.type === 'explosion' && (event.weapon === 'mortar' || event.weapon === 'censer')) {
      const bog = event.weapon === 'mortar'
      this.tone('crater', bog ? 104 : 86, 24, 0.4, 0.62, 'triangle')
      this.noise('crater-air', bog ? 620 : 900, 0.3, 0.5)
      if (bog) this.tone('crater-bog', 190, 420, 0.24, 0.1, 'sine', 0.1)
      else this.tone('crater-iron', 740, 690, 0.5, 0.08, 'triangle', 0.02)
      return true
    }
    if (event.type === 'nails') {
      this.noise('nails', 4300, 0.2, 0.44)
      this.tone('nails-low', 240, 52, 0.18, 0.4, 'triangle')
      for (let i = 0; i < 4; i++) this.tone('nails-' + i, 2100 + i * 310, 1900 + i * 280, 0.2, 0.045, 'sine', i * 0.022)
      return true
    }
    if (event.type === 'splinter') {
      this.noise('splinter', 3900, 0.05, 0.14)
      return true
    }
    if (event.type === 'unsealed') {
      // A lock gives way, a lid, and a chord nobody has heard for a long time.
      this.noise('unseal-lock', 2600, 0.1, 0.34)
      this.tone('unseal-lid', 92, 48, 0.5, 0.36, 'triangle', 0.1)
      ;[220, 261.6, 329.6, 440, 659.3].forEach((n, i) =>
        this.tone('unseal-' + i, n, n * 1.003, 1.3 - i * 0.12, 0.1, 'sine', 0.2 + i * 0.1),
      )
      return true
    }
    if (event.type !== 'power') return false
    if (event.source === 'hourglass') {
      this.noise('sand', 5400, 0.6, 0.16)
      this.tone('sand-fall', 880, 110, 0.7, 0.14, 'sine')
      this.tone('sand-low', 98, 41, 0.6, 0.24, 'triangle')
      return true
    }
    const cast = event.powerPhase === 'cast'
    switch (event.powerId) {
      case 'ravens':
        if (cast) {
          // Two hoarse calls.
          this.tone('raven-a', 640, 410, 0.15, 0.13, 'sawtooth')
          this.tone('raven-b', 590, 360, 0.18, 0.1, 'sawtooth', 0.2)
          this.noise('raven-wings', 1500, 0.24, 0.14)
        } else {
          this.noise('raven-beak', 2900, 0.06, 0.22)
          this.tone('raven-hit', 260, 92, 0.07, 0.16, 'triangle')
        }
        return true
      case 'hands':
        if (cast) {
          this.noise('grave', 210, 0.5, 0.5)
          this.tone('grave-low', 58, 88, 0.36, 0.34, 'triangle')
        } else {
          this.noise('grave-grip', 760, 0.16, 0.42)
          this.tone('grave-snap', 170, 44, 0.16, 0.36, 'triangle')
        }
        return true
      case 'totem':
        if (cast) {
          this.tone('totem', 150, 42, 0.26, 0.46, 'triangle')
          this.noise('totem-bones', 1900, 0.16, 0.26)
        } else {
          this.tone('spit', 520, 190, 0.1, 0.13, 'triangle')
          this.noise('spit-wet', 1250, 0.09, 0.2)
        }
        return true
      case 'hexes':
        if (cast) return true
        this.noise('hex', 720, 0.3, 0.46)
        this.tone('hex-low', 140, 36, 0.3, 0.4, 'triangle')
        this.tone('hex-word', 466, 233, 0.34, 0.08, 'sawtooth', 0.03)
        return true
      case 'bell': {
        // Bronze under water: a strike, a hum, and partials that are never quite in tune.
        const f = event.dx ? 98 : 130.8
        const loud = event.dx ? 1.35 : 1
        this.noise('bell-strike', 1700, 0.07, 0.24 * loud)
        ;[0.5, 1, 1.19, 1.5, 2, 2.74].forEach((k, i) =>
          this.tone('bell-' + i, f * 2 * k, f * 2 * k * 0.997, 2.1 - i * 0.24, (0.17 - i * 0.022) * loud, 'sine'),
        )
        return true
      }
    }
    return false
  }

  /** Bockfot. Wood on stone, iron from drowned towers, and one very big door. */
  private hosted(what: string | undefined, power: number) {
    switch (what) {
      case 'knock':
      case 'tap':
        this.tone('knock', 92 + 9 * power, 38, 0.34, 0.8, 'sine')
        this.noise('knock-wood', 330, 0.12, 0.7)
        if (what === 'tap') this.tone('knock-echo', 61, 34, 0.5, 0.42, 'triangle', 0.17)
        else this.noise('knock-fire', 640, 0.42, 0.22)
        break
      case 'land':
        if (power < 2.5 || power > 3) {
          // A cracked bell: partials that do not quite agree.
          for (const [i, f] of [196, 311, 466, 588].entries())
            this.tone('bell-' + i, f, f * 0.985, 0.9 - 0.14 * i, 0.17 - 0.03 * i, 'sine')
        }
        this.tone('land', 118, 31, 0.36, 0.72, 'sine')
        this.noise('land-stone', 280, 0.24, 0.6)
        break
      case 'erupt':
        this.noise('erupt', 520, 0.5, 0.55)
        this.tone('erupt-low', 74, 41, 0.42, 0.5, 'sine')
        break
      case 'leap':
      case 'charge':
        this.noise('hoof', 190, 0.16, 0.55)
        this.tone('snort', 128, 66, 0.3, 0.3, 'sawtooth')
        break
      case 'stuck':
        this.noise('stuck', 240, 0.3, 0.75)
        this.tone('stuck-low', 84, 30, 0.42, 0.7, 'sine')
        break
      case 'wheel':
        this.tone('wheel', 58, 132, 1.1, 0.4, 'triangle')
        this.noise('wheel-fire', 760, 1, 0.3)
        break
      case 'shut':
        this.tone('shut', 210, 58, 0.18, 0.42, 'square')
        this.noise('shut-wood', 410, 0.1, 0.5)
        break
      case 'doom':
        this.tone('doom', 66, 21, 1.15, 0.95, 'sine')
        this.noise('doom-fire', 360, 1, 0.8)
        this.tone('doom-door', 147, 49, 0.7, 0.36, 'sawtooth')
        break
      case 'rise':
      case 'part':
        this.tone('host', 49, 73.4, 1.3, 0.5, 'triangle')
        this.tone('host-fifth', 73.4, 77.8, 1.3, 0.26, 'triangle', 0.2)
        break
    }
  }

  private tone(
    id: string,
    from: number,
    to: number,
    length: number,
    volume: number,
    wave: OscillatorType,
    delay = 0,
  ): void {
    const context = this.context
    if (!this.enabled || !context || !this.output || context.state !== 'running') return
    const now = context.currentTime + delay
    if (now - (this.last.get(id) ?? -1) < 0.039) return
    this.last.set(id, now)
    const oscillator = context.createOscillator()
    const envelope = context.createGain()
    oscillator.type = wave
    oscillator.frequency.setValueAtTime(from, now)
    oscillator.frequency.exponentialRampToValueAtTime(to, now + length)
    envelope.gain.setValueAtTime(0.001, now)
    envelope.gain.linearRampToValueAtTime(volume, now + 0.008)
    envelope.gain.exponentialRampToValueAtTime(0.001, now + length)
    oscillator.connect(envelope).connect(this.output)
    oscillator.start(now)
    oscillator.stop(now + length)
  }
}

/** Ring pitch per rune grade, common to legendary: E6, F#6, A6, B6, D7. */
const RUNE_RING = [1318.5, 1480, 1760, 1975.5, 2349.3, 2637] as const

/** Recorded takes per clip: key, key-2, key-3… (ElevenLabs, trimmed so the transient lands at once). */
export const TAKES: Record<string, number> = {
  'fx-ballista': 2,
  'sk-arrive': 3, 'sk-claw': 3, 'sk-rake': 2, 'sk-hit': 3, 'sk-death': 2, 'megalith-crash': 2,
  pistol: 3,
  smg: 3,
  rifle: 4,
  shotgun: 3,
  machineGun: 5,
  rocket: 3,
  prism: 2,
  frost: 2,
  sun: 2,
  harpoon: 2,
  viper: 1,
  shard: 2,
  storm: 2,
  katana: 5,
  'katana-rise': 3,
  'katana-stab': 3,
  'reload-out-light': 2,
  'reload-in-light': 2,
  'reload-out-rifle': 2,
  'reload-in-rifle': 2,
  'reload-shells': 2,
  pump: 2,
  'reload-out-heavy': 2,
  'reload-in-heavy': 2,
  'reload-in-rocket': 1,
  'reload-out-energy': 2,
  'reload-in-energy': 2,
  casings: 3,
}

/** Shot clips: how many may ring at once, how often brass falls, and how heavy it sounds. */
const FIREARMS: Record<string, { voices: number; brass: number; shell: number }> = {
  pistol: { voices: 4, brass: 0.7, shell: 1.05 },
  smg: { voices: 4, brass: 0.35, shell: 1.1 },
  rifle: { voices: 4, brass: 0.6, shell: 0.95 },
  shotgun: { voices: 3, brass: 0.65, shell: 0.72 },
  machineGun: { voices: 5, brass: 0.3, shell: 0.88 },
  rocket: { voices: 2, brass: 0, shell: 1 },
  prism: { voices: 4, brass: 0, shell: 1 },
  frost: { voices: 4, brass: 0, shell: 1 },
  sun: { voices: 3, brass: 0, shell: 1 },
  harpoon: { voices: 3, brass: 1, shell: 1 },
  viper: { voices: 3, brass: 0, shell: 1 },
  shard: { voices: 3, brass: 0, shell: 1 },
  storm: { voices: 3, brass: 0, shell: 1 },
}

// The return has a bright, short attack. The low sweep has a longer wash
// and the shoulder blow uses the darkest steel. Rising and thrust have
// dedicated banks selected by the gesture, even outside the usual sequence.
const steel: Partial<Record<number, { clip:string, rate:number, level:number }>> = {
  1: { clip:'katana-4', rate:1, level:.46 },
  2: { clip:'katana-2', rate:1.10, level:.37 },
  4: { clip:'katana', rate:.98, level:.49 },
  6: { clip:'katana-5', rate:.94, level:.42 },
  7: { clip:'katana-3', rate:.86, level:.49 },
}

/** Dedicated weapon recordings. Only use the synthesized foley on a cold load. */
const SIGNATURES: Record<string, { clip: string; rate: number; level: number; voices: number; gap: number }> = {
  cinderlock: { clip: 'fx-revolver', rate: .87, level: .59, voices: 3, gap: .06 },
  keelbolt: { clip: 'fx-railgun', rate: .74, level: .61, voices: 2, gap: .07 },
  hornetgun: { clip: 'fx-repeater', rate: 1.21, level: .37, voices: 3, gap: .045 },
  saltshot: { clip: 'fx-blunderbuss', rate: 1.14, level: .7, voices: 2, gap: .06 },
  glacerifle: { clip: 'fx-glassgun', rate: .84, level: .52, voices: 2, gap: .06 },
  sawthorn: { clip: 'fx-chakram', rate: .82, level: .50, voices: 3, gap: .065 },
  veindrinker: { clip: 'fx-revolver', rate: .73, level: .55, voices: 3, gap: .055 },
  tidecoil: { clip: 'fx-geyser', rate: 1.36, level: .36, voices: 2, gap: .08 },
  wraithbell: { clip: 'fx-lantern', rate: .71, level: .48, voices: 2, gap: .095 },
  cindermaw: { clip: 'fx-blunderbuss', rate: .81, level: .68, voices: 2, gap: .09 },
  sunspike: { clip: 'fx-sunspike', rate: 1, level: 0.58, voices: 3, gap: 0.05 },
  foldbow: { clip: 'fx-foldbow', rate: 1, level: 0.46, voices: 3, gap: 0.04 },
  glassgun: { clip: 'fx-glassgun', rate: 1, level: 0.48, voices: 3, gap: 0.04 },
  flame: { clip: 'fx-flame', rate: 1, level: 0.44, voices: 3, gap: 0.16 },
  nailer: { clip: 'fx-nailer', rate: 1, level: 0.44, voices: 4, gap: 0.03 },
  mortar: { clip: 'fx-mortar', rate: 1, level: 0.5, voices: 2, gap: 0.05 },
  lantern: { clip: 'fx-lantern', rate: 1, level: 0.34, voices: 3, gap: 0.05 },
  censer: { clip: 'fx-censer', rate: 1, level: 0.5, voices: 3, gap: 0.05 },
}

/** Mix levels: rapid fire sits lower so it never buries the rest of the fight. */
const MIX: Record<string, number> = {
  pistol: 0.56,
  smg: 0.42,
  rifle: 0.58,
  shotgun: 0.68,
  machineGun: 0.44,
  rocket: 0.64,
  prism: 0.5,
  frost: 0.5,
  sun: 0.5,
  harpoon: 0.6,
  viper: 0.28,
  shard: 0.54,
  storm: 0.52,
  pump: 0.46,
  'reload-shells': 0.42,
}

/** Which reload foley a weapon uses. */
function reloadKit(weapon: string) {
  if (weapon === 'hornetgun' || weapon === 'cinderlock' || weapon === 'veindrinker') return 'light'
  if (weapon === 'keelbolt' || weapon === 'tidecoil') return 'heavy'
  if (weapon === 'sawthorn') return 'rifle'
  if (weapon === 'pistol' || weapon === 'smg' || weapon === 'nailer') return 'light'
  if (weapon === 'mortar') return 'heavy'
  if (weapon === 'rifle' || weapon === 'repeater') return 'rifle'
  if (weapon === 'machineGun') return 'heavy'
  if (weapon === 'rocket') return 'rocket'
  return 'energy'
}

const armSounds = {
  stormheron:'fx-boltstep', saltspire:'fx-spire',
  knifeflight:'fx-knife-pass', stormlash:'fx-stormlash', fusepot:'fx-fuse-pin', skyaxe:'fx-axe-pass',
  ghostbow:'fx-bow-volley', ramshead:'fx-ram-strike', glassharp:'fx-glassharp', stonehail:'fx-stonehail',
  dustdevil:'fx-dustdevil', waspnest:'fx-waspnest',
} satisfies Record<FieldArm,string>
const challengeSounds = {
  emberkite:'fx-emberfan', hailwheel:'fx-rimegate', thornshot:'fx-bonefan', voltlance:'fx-prismray',
  gravechoir:'fx-lantern', firefault:'fx-geyser', glacialrift:'fx-avalanche', briarwell:'fx-bramble',
  thunderhead:'fx-boltstep', twinfall:'fx-bolide',
  razorwing:'fx-crossbrand', soulfang:'fx-edgewatch', tidefork:'fx-galeheart', voidloom:'fx-frostchain', cindercoil:'fx-flame',
  bloodmill:'fx-chakram', redtithe:'fx-censer', floodgate:'fx-geyser', nightveil:'fx-witchfire', blightpool:'fx-mire',
} satisfies Record<TrialPower,string>
export function combatSound(event: CombatEvent): string | undefined {
  if (event.type === 'power' && event.source === 'earthdrum') return 'fx-earthdrum'
  if (event.type === 'power' && event.source === 'greenward' && event.powerPhase === 'cast') return 'fx-greenward'
  if (event.type === 'power' && event.powerId && isFieldArm(event.powerId)) {
    if (event.powerPhase !== 'impact') return armSounds[event.powerId]
    if (event.powerId === 'skyaxe') return 'fx-axe-strike'
    if (event.powerId === 'fusepot') return 'fx-fuse-blast'
    return
  }
  if (event.type === 'power' && event.powerId && isTrialPower(event.powerId))
    return event.powerPhase === 'impact' ? undefined : challengeSounds[event.powerId]
  if (isTrialManual(event.weapon)) {
    if (event.type === 'special') return SIGNATURES[event.weapon].clip
    if (event.weapon === 'veindrinker' && event.type === 'reload') return 'fx-cylinder'
    if (event.weapon === 'wraithbell' && event.type === 'reload') return 'fx-cell'
    if ((event.weapon === 'saltshot' || event.weapon === 'cindermaw') && (event.type === 'reload' || event.type === 'loaded'))
      return event.type === 'reload' ? 'reload-shells' : 'pump'
  }
  if (isFieldWeapon(event.weapon)) {
    if (event.type === 'attack' || event.type === 'special')
      return fieldSample(event.weapon,event.volleySize,event.shotForce,event.type === 'special')
    if (event.type === 'reload' || event.type === 'loaded') {
      const mechanism = fieldReload(event.weapon)
      if (mechanism) return mechanism
      if (event.weapon === 'blunderbuss') return event.type === 'reload' ? 'reload-shells' : 'pump'
    }
  }
  switch (event.type) {
    case 'rune':
    case 'sever':
      return
    case 'reload':
      if (event.weapon === 'shotgun') return 'reload-shells'
      // The launcher's spent tube unlatches with the same heavy clank as the machine gun's cover.
      return 'reload-out-' + (event.weapon === 'rocket' ? 'heavy' : reloadKit(event.weapon))
    case 'loaded':
      return event.weapon === 'shotgun' ? 'pump' : 'reload-in-' + reloadKit(event.weapon)
    case 'attack':
      if (event.weapon === 'enemy') return
      if (SIGNATURES[event.weapon]) return SIGNATURES[event.weapon]!.clip
      if (event.weapon !== 'katana') return event.weapon
      return event.message === 'rising' ? 'katana-rise' : event.message === 'stab' ? 'katana-stab' : 'katana'
    case 'hit':
      return event.element !== 'physical' ? event.element : event.zone === 'head' ? 'headshot' : 'hit'
    case 'special':
      return event.weapon === 'enemy'
        ? undefined
        : 'special-' +
            (event.weapon === 'sunspike'
              ? 'sun'
              : event.weapon === 'foldbow'
                ? 'shard'
                : event.weapon === 'glassgun'
                  ? 'prism'
                  : event.weapon)
    case 'power':
      return event.powerId === 'meteor' ? (event.powerPhase === 'cast' ? 'fx-entry' : 'fx-bolide') : event.powerId
    case 'evade':
      return 'timebreak'
    case 'rupture':
      return 'surge'
    case 'host':
      return 'host-' + event.source
    default:
      return event.type
  }
}
