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
  private readonly last = new Map<string, number>()
  private readonly installed: ReadonlySet<string> = new Set(audioClips)
  private readonly music: LoopChannel = {}
  private readonly ambient: LoopChannel = {}
  private readonly score: GainNode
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
        // Keep short combat sounds resident, with a separate limit for long tracks and dialogue.
        const variable = [...this.cache.keys()].filter((id) => !effectClip(id))
        for (const id of variable.slice(0, -18)) this.cache.delete(id)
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

  warm(keys: readonly string[]) {
    for (const key of keys) void this.load(key)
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
    extra: { delay?: number; group?: string; voices?: number; rate?: number } = {},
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
    source.start(now + Math.max(0, extra.delay ?? 0))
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

  stopVoice() {
    this.voiceRequest++
    if (this.speaker) {
      this.speaker.stop()
      this.speaker = undefined
    }
    this.score.gain.setTargetAtTime(1, this.context.currentTime, 0.13)
  }

  loops(music: string, ambient?: string): boolean {
    this.loop(this.music, music, 0.43 * (MIX[music] ?? 1))
    this.loop(this.ambient, ambient, 0.23)
    return this.installed.has(music) && !this.absent.has(music)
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
      source.connect(gain).connect(this.score)
      source.onended = () => {
        source.disconnect()
        gain.disconnect()
      }
      source.start()
      channel.source = source
      channel.gain = gain
    }
    if (!key) crossfade()
    else void this.load(key).then(crossfade)
  }
}

/** The rendered score is mastered louder than the recorded pieces. This levels them, with combat a step above calm. */
const MIX: Record<string, number> = {
  'camp-embers': 0.48,
  'still-water': 0.43,
  'iron-depths': 0.74,
  'chalk-ring': 0.64,
  'sunken-gate': 0.72,
  'black-ice': 0.65,
  warden: 0.79,
}

/** Whole pieces of music. They leave the cache again, unlike the short combat sounds. */
const LONG_TRACKS = new Set([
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
  return !/^(?:amb-|liv-|sera-|inez-|narrator-)/.test(id) && !LONG_TRACKS.has(id)
}
