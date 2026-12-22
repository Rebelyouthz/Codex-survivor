export { FieldWork } from './field.ts'
export const missions = [
  {
    title: 'The Ring Beneath Salisbury',
    location: 'Stonehenge · Salisbury Plain',
    coordinate: '51°10′44″ N',
    biomes: ['salisbury', 'quarry', 'vault'],
    places: ['Stonehenge', 'Chalk Tunnels', 'The Ring Beneath the Stones'],
  },
  {
    title: 'Memory in the Sand',
    location: 'Göbekli Tepe · Glass Desert',
    coordinate: '37°13′23″ N',
    biomes: ['gobekli', 'desert', 'desert'],
    places: ['Göbekli Tepe', 'Glass Desert', 'Pyramid Complex'],
  },
  {
    title: 'Beneath the White Horizon',
    location: 'Antarctica · Hollow Earth',
    coordinate: '77°50′ S',
    biomes: ['antarctica', 'antarctica', 'hollow'],
    places: ['The Station', 'Ice Shaft', 'Hollow Earth'],
  },
] as const

export function formatTime(seconds: number): string {
  const full = Math.max(0, Math.floor(seconds))
  return [Math.floor(full / 60), full % 60].map((value) => String(value).padStart(2, '0')).join(':')
}

export function reachedMilestones(before: number, after: number): number[] {
  const reached: number[] = []
  for (let minute = Math.floor(before / 60) + 1; minute <= Math.floor(after / 60); minute++) {
    if (minute >= 10 || [1, 2, 4, 5, 7].includes(minute)) reached.push(minute)
  }
  return reached
}

/**
 * Hero XP a finished run pays into the profile. It rewards what the player did,
 * not the score multiplier: wardens defeated, run level, time survived, sectors
 * opened and campaign victories, weighted by map. An early death on Salisbury
 * pays about 250 (hero level 2), a Salisbury victory about 650 and a victory on
 * the last map about 1,100, so the Memory Weave fills over roughly 30 runs.
 */
export function runXp(run: {
  kills: number
  level: number
  elapsed: number
  phase: number
  stage: number
  route: boolean
  status: string
}): number {
  const sectors = run.route ? (Math.max(1, run.phase) - 1) * 30 * run.stage : 0
  const victory = run.status === 'victory' ? (run.route ? 150 * run.stage : 40) : 0
  return Math.max(10, Math.round(run.kills * 0.3 + run.level * 12 + (run.elapsed / 60) * 8 + sectors + victory))
}

export function nextMission(current: number, completed: number): number {
  return Math.min(3, Math.max(current, completed + 1))
}

export const GRAPHICS = ['auto', 'low', 'medium', 'high'] as const
export type Graphics = (typeof GRAPHICS)[number]
type Preferences = {
  graphics: Graphics
  sound: boolean
  music: number
  effects: number
  voices: number
  blood: number
  shake: boolean
  firstSignal: boolean
  firstHome: boolean
  aimDeadzone: number
  swipes: boolean
  oneHand: boolean
  narrator: boolean
}

export function normalizePreferences(raw: unknown): Preferences {
  const saved = raw !== null && typeof raw === 'object' ? (raw as Partial<Preferences>) : {}
  const bounded = (value: unknown, fallback: number, min: number, max: number) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
  return {
    graphics: GRAPHICS.find((quality) => quality === saved.graphics) ?? 'auto',
    sound: saved.sound !== false,
    music: bounded(saved.music, 1, 0, 1),
    effects: bounded(saved.effects, 1, 0, 1),
    voices: bounded(saved.voices, 1, 0, 1),
    blood: bounded(saved.blood, 1, 0, 1),
    shake: saved.shake !== false,
    firstSignal: saved.firstSignal === true,
    firstHome: saved.firstHome === true,
    aimDeadzone: bounded(saved.aimDeadzone, 0.2, 0.1, 0.45),
    swipes: saved.swipes !== false,
    oneHand: saved.oneHand === true,
    narrator: saved.narrator !== false,
  }
}

export function readPreferences(): Preferences {
  try {
    return normalizePreferences(JSON.parse(localStorage.getItem('noll.settings') ?? 'null'))
  } catch {
    return normalizePreferences(null)
  }
}

export function writePreferences(settings: Preferences): void {
  try {
    localStorage.setItem('noll.settings', JSON.stringify(settings))
  } catch {
    // Preferences can remain session-only when browser storage is restricted.
  }
}

const storageKey = 'noll.profile'

export async function connectProfile(): Promise<{
  snapshot: unknown
  save: (state: unknown) => void
  writeReset: () => Promise<void>
}> {
  let snapshot: unknown
  try {
    snapshot = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
  } catch {
    snapshot = null
  }
  let database: IDBDatabase | undefined
  try {
    database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('nollpunkten', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('profile')
      request.onblocked = () => reject(new Error('Profile database blocked'))
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    if (!snapshot) {
      const connected = database
      snapshot = await new Promise<unknown>((resolve, reject) => {
        const request = connected.transaction('profile').objectStore('profile').get('primary')
        request.onsuccess = () => resolve(request.result)
        request.onerror = () => reject(request.error)
      })
    }
  } catch {
    // Synchronous recovery storage keeps the profile playable without IndexedDB.
  }
  return {
    snapshot,
    async writeReset() {
      // An empty object is a deliberate fresh profile. It also wins over an older IndexedDB snapshot.
      let local = false
      try {
        localStorage.setItem(storageKey, '{}')
        local = true
      } catch {
        if (!database) throw new Error('Profile storage unavailable.')
      }
      if (!database) return
      const connected = database
      try {
        await new Promise<void>((resolve, reject) => {
          const transaction = connected.transaction('profile', 'readwrite')
          transaction.oncomplete = () => resolve()
          transaction.onabort = () => reject(transaction.error)
          transaction.objectStore('profile').put({}, 'primary')
        })
      } catch (error) {
        if (!local) throw error
      }
    },
    save(state) {
      let recoveryWritten = false
      try {
        localStorage.setItem(storageKey, JSON.stringify(state))
        recoveryWritten = true
      } catch {
        if (!database) throw new Error('The profile could not be saved.')
      }
      try {
        database?.transaction('profile', 'readwrite').objectStore('profile').put(state, 'primary')
      } catch (error) {
        if (!recoveryWritten) throw error
      }
    },
  }
}
