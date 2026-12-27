import { audioClips } from './audioIndex.ts'

type LoopChannel = {
  source?: AudioBufferSourceNode
  gain?: GainNode
  key?: string
}
export type Bus = 'music' | 'effects' | 'voices'
type OfflineAudio = Window & { nollAudio?: Record<string, string> }

export class AudioAssets {
  private readonly cache = new Map<string, AudioBuffer>()
  private readonly pending = new Map<string, Promise<AudioBuffer | undefined>>()
  private readonly absent = new Set<string>()
  private readonly fieldQueue = new Set<string>()
  private readonly urgent = new Set<string>()
  private fieldLoading = false
  private readonly last = new Map<string, number>()
  private readonly installed: ReadonlySet<string> = new Set(audioClips)
  private readonly music: LoopChannel = {}
  private readonly falls: LoopChannel = {}
  private readonly ambient: LoopChannel = {}
  private readonly score: GainNode
  private readonly intensity: GainNode
  private readonly filter: BiquadFilterNode
  private level = -1
  private passage?: { key: string; offset: number }
  private playing?: { key: string; since: number }
  /** One level each for music, effects and voices, set by the player. */
  readonly buses: Record<Bus, GainNode>
  private readonly active = new Set<AudioBufferSourceNode>()
  private readonly groups = new Map<string, { source: AudioBufferSourceNode; gain: GainNode }[]>()
  private speaker?: AudioBufferSourceNode
  private voiceRequest = 0

  constructor(privateContext: AudioContext, main: AudioNode) {
    this.context = privateContext
    const bus = () => {
      const gain = privateContext.createGain()
      gain.connect(main)
      return gain
    }
    this.buses = { music: bus(), effects: bus(), voices: bus() }
    this.score = privateContext.createGain()
    this.score.connect(this.buses.music)
    this.intensity = privateContext.createGain()
    this.filter = privateContext.createBiquadFilter()
    this.filter.type = 'lowpass'
    this.filter.Q.value = -3
    this.filter.frequency.value = 20000
    this.filter.connect(this.intensity).connect(this.score)
  }

  private readonly context: AudioContext
  private load(key: string) {
    if (!this.installed.has(key) || this.absent.has(key)) return Promise.resolve(undefined)
    const cached = this.cache.get(key)
    if (cached) {
      this.cache.delete(key)
      this.cache.set(key, cached)
      return Promise.resolve(cached)
    }
    const request = this.pending.get(key)
    if (request) return request

    const url = (window as OfflineAudio).nollAudio?.[key] ?? './audio/' + key + '.mp3'
    const promise = fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error('Audio clip unavailable')
        return response.arrayBuffer()
      })
      .then((data) => this.context.decodeAudioData(data))
      .then((audio) => {
        this.cache.set(key, audio)
        this.trim()
        return audio
      })
      .catch(() => {
        this.absent.add(key)
        return undefined
      })
      .finally(() => this.pending.delete(key))
    this.pending.set(key, promise)
    return promise
  }

  /**
   * Decoded sound is raw samples: one minute of music is 23 MB, whatever the file weighs. Keep what
   * is heard often and let the longest unheard go, within one budget for combat and one for the rest.
   */
  private trim() {
    let effects = 0,
      long = 0
    // The newest last. Walk backwards, so what was heard longest ago is what falls out.
    for (const [key, clip] of [...this.cache].reverse()) {
      const bytes = clip.length * clip.numberOfChannels * 4
      if (effectClip(key)) {
        effects += bytes
        if (effects > EFFECT_BYTES) this.cache.delete(key)
      } else {
        long += bytes
        if (long > LONG_BYTES && key !== this.music.key && key !== this.ambient.key) this.cache.delete(key)
      }
    }
  }

  /** Return only a decoded take. Never replay a late response. A chamber's
   * cast shares a single background lane, with audible events first. */
  recording(key: string, ahead = false): AudioBuffer | undefined {
    const ready = this.cache.get(key)
    if (ready) {
      if (!ahead) {
        this.cache.delete(key)
        this.cache.set(key, ready)
      }
      return ready
    }
    if (!this.installed.has(key) || this.absent.has(key) || this.pending.has(key)) return
    if (!ahead) this.urgent.add(key)
    this.fieldQueue.add(key)
    if (!this.fieldLoading) void this.nextRecording()
  }

  private async nextRecording() {
    this.fieldLoading = true
    while (this.fieldQueue.size) {
      const key = (this.urgent.size ? this.urgent : this.fieldQueue).values().next().value!
      this.urgent.delete(key)
      this.fieldQueue.delete(key)
      await this.load(key)
    }
    this.fieldLoading = false
  }

  /** Decode clips ahead of use, three at a time: dozens at once is a spike phones do not forgive. */
  warm(keys: readonly string[]) {
    const waiting = [...keys]
    const next = async (): Promise<void> => {
      for (let key = waiting.shift(); key; key = waiting.shift()) await this.load(key)
    }
    return Promise.all([next(),next(),next()])
  }

  /**
   * Play a short clip. `group` and `voices` cap how many clips of one weapon ring at once:
   * the oldest is faded out quickly, so a machine gun never smears into a wall of tails.
   */
  effect(
    key: string,
    volume = 0.6,
    minimumGap = 0.065,
    vary = true,
    extra: { offset?: number; delay?: number; group?: string; voices?: number; rate?: number } = {},
  ): boolean {
    const buffer = this.cache.get(key)
    if (!buffer) {
      void this.load(key)
      return false
    }
    const now = this.context.currentTime
    if (now - (this.last.get(key) ?? -1) < minimumGap || this.active.size >= 24) return true
    this.last.set(key, now)
    const source = this.context.createBufferSource()
    const gain = this.context.createGain()
    source.buffer = buffer
    source.playbackRate.value = extra.rate ?? (vary ? 0.96 + Math.random() * 0.08 : 1)
    gain.gain.value = volume
    source.connect(gain).connect(this.buses.effects)
    this.active.add(source)
    const voice = { source, gain }
    const group = extra.group ? (this.groups.get(extra.group) ?? []) : undefined
    if (group && extra.group) {
      this.groups.set(extra.group, group)
      while (extra.voices && group.length >= extra.voices) {
        const old = group.shift()!
        old.gain.gain.setTargetAtTime(0, now, 0.012)
        try {
          old.source.stop(now + 0.07)
        } catch {
          // Already finished.
        }
      }
      group.push(voice)
    }
    source.onended = () => {
      this.active.delete(source)
      if (group) {
        const index = group.indexOf(voice)
        if (index >= 0) group.splice(index, 1)
      }
      source.disconnect()
      gain.disconnect()
    }
    source.start(now + Math.max(0, extra.delay ?? 0), extra.offset ?? 0)
    return true
  }

  /** Play a voice line. `started` gets its length in seconds, or 0 when it cannot play. */
  voice(key: string, started?: (seconds: number) => void) {
    this.stopVoice()
    const request = this.voiceRequest
    void this.load(key).then((buffer) => {
      if (request !== this.voiceRequest) return
      if (!buffer || this.context.state !== 'running') {
        started?.(0)
        return
      }
      const now = this.context.currentTime
      const source = this.context.createBufferSource()
      const gain = this.context.createGain()
      this.score.gain.setTargetAtTime(0.35, now, 0.09)
      source.buffer = buffer
      gain.gain.value = 0.92
      source.connect(gain).connect(this.buses.voices)
      this.speaker = source
      source.onended = () => {
        if (this.speaker === source) {
          this.speaker = undefined
          this.score.gain.setTargetAtTime(1, this.context.currentTime, 0.18)
        }
        source.disconnect()
        gain.disconnect()
      }
      source.start()
      started?.(buffer.duration)
    })
  }

  stopGroup(key: string) {
    const now = this.context.currentTime
    for (const { gain, source } of this.groups.get(key)?.splice(0) ?? []) {
      gain.gain.setTargetAtTime(0, now, 0.008)
      source.stop(now + 0.04)
    }
  }

  stopVoice() {
    this.voiceRequest++
    if (this.speaker) {
      this.speaker.stop()
      this.speaker = undefined
    }
    this.score.gain.setTargetAtTime(1, this.context.currentTime, 0.13)
  }

  loops(music: string, ambient?: string, pressure = 1): boolean {
    const next = Math.round(pressure * 20) / 20
    if (this.level !== next) {
      const now = this.context.currentTime
      const time = next > this.level ? 0.32 : 1.35
      this.intensity.gain.setTargetAtTime(0.55 + 0.45 * next, now, time)
      this.filter.frequency.setTargetAtTime(1600 + 18400 * next * next, now, time)
      this.level = next
    }
    this.loop(this.music, music, 0.43 * (MIX[music] ?? 1))
    this.loop(this.ambient, ambient, 0.23)
    return this.installed.has(music) && !this.absent.has(music)
  }

  /** Distance changes without restarting or rescheduling the water loop. */
  private lastWater = -1
  waterside(level: number, splash: boolean, croak: boolean) {
    const near = level > 0
    if (near && !this.falls.key) void this.warm(['frog', 'trout'])
    this.loop(this.falls, near ? 'quarry-falls' : undefined, 0)
    const gain = this.falls.gain?.gain
    if (!gain) this.lastWater = -1
    else if (Math.abs(level - this.lastWater) > 0.015) {
      this.lastWater = level
      const now = this.context.currentTime
      gain.cancelScheduledValues(now)
      gain.setTargetAtTime(level * 2.2, now, 0.22)
    }
    if (splash && near) this.effect('trout', level * 0.55, 2, false, { offset: 0.19 })
    if (croak && near) this.effect('frog', level * 1.6, 4, false)
  }

  private loop(channel: LoopChannel, key: string | undefined, volume: number) {
    if (channel.key === key) return
    channel.key = key
    const crossfade = (buffer?: AudioBuffer) => {
      if (channel.key !== key) return
      const now = this.context.currentTime
      const previous = channel.source
      const previousGain = channel.gain
      if (previous && previousGain) {
        previousGain.gain.cancelScheduledValues(now)
        previousGain.gain.setTargetAtTime(0, now, 0.18)
        previous.stop(now + 0.85)
      }
      channel.source = channel.gain = undefined
      if (!buffer) return
      const source = this.context.createBufferSource()
      const gain = this.context.createGain()
      source.buffer = buffer
      source.loop = true
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(volume, now + 0.7)
      source.connect(gain).connect(channel === this.music ? this.filter : channel === this.falls ? this.buses.effects : this.score)
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
      }
      let offset = 0
      if (channel === this.music && key) {
        // Resume where the expedition left off after the short stair interlude.
        if (key === 'deep-shaft' && this.playing) {
          this.passage = { key: this.playing.key, offset: now - this.playing.since }
        } else {
          if (this.passage?.key === key) offset = this.passage.offset % buffer.duration
          this.passage = undefined
        }
        this.playing = { key, since: now - offset }
      }
      source.start(now, offset)
      channel.source = source
      channel.gain = gain
    }
    if (!key) crossfade()
    else void this.load(key).then(crossfade)
  }
}

/** The rendered score is mastered louder than the recorded pieces. This levels them, with combat a step above calm. */
const MIX: Record<string, number> = {
  'camp-cinders': 0.53,
  'chalk-hunt': 0.56,
  'glass-engine': 0.48,
  ringbreaker: 0.57,
  'red-thread': 0.64,
  'home-fern': 0.62,
  'deep-shaft': 0.68,
  'camp-embers': 0.48,
  'still-water': 0.43,
  'iron-depths': 0.74,
  'chalk-ring': 0.64,
  'sunken-gate': 0.72,
  'black-ice': 0.65,
  warden: 0.79,
}

/** Room for decoded clips: short combat sounds, and music, ambience and voices together. */
const EFFECT_BYTES = 26 * 1024 * 1024
const LONG_BYTES = 34 * 1024 * 1024

/** Whole pieces of music. They leave the cache again, unlike the short combat sounds. */
const LONG_TRACKS = new Set([
  'camp-cinders', 'chalk-hunt', 'glass-engine', 'ringbreaker',
  'thorn-engine',
  'buried-sun',
  'white-static',
  'witch-hour',
  'kiln',
  'home-fern',
  'red-thread',
  'deep-shaft',
  'fern-birds', 'quarry-falls',
  'menu-meridian',
  'prologue',
  'hideout',
  'salisbury',
  'gobekli',
  'antarctica',
  'boss',
  'endless',
  'camp-embers',
  'still-water',
  'iron-depths',
  'chalk-ring',
  'sunken-gate',
  'black-ice',
  'warden',
])
export function effectClip(id: string) {
  return !/^(?:amb-|elias-|liv-|sera-|inez-|narrator-)/.test(id) && !LONG_TRACKS.has(id)
}
