import { threatPay } from './threat.ts'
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
  {
    title: 'The Fourth Knock',
    location: 'Blå Jungfrun · Blåkulla',
    coordinate: '57°15′ N',
    biomes: ['witchwood', 'abbey', 'blakulla'],
    places: ['The Witchwood', 'The Drowned Church', 'Blåkulla'],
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
  threat?: number
}): number {
  const sectors = run.route ? (Math.max(1, run.phase) - 1) * 30 * run.stage : 0
  const victory = run.status === 'victory' ? (run.route ? 150 * run.stage : 40) : 0
  const earned = run.kills * 0.3 + run.level * 12 + (run.elapsed / 60) * 8 + sectors + victory
  return Math.max(10, Math.round(earned * threatPay(run.threat ?? 0)))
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
  /** Show the frame rate while playing. */
  gauge: boolean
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
    gauge: saved.gauge === true,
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

type Stamped = { revision?: unknown; writer?: unknown }
const revisionOf = (raw: unknown) => {
  const value = raw !== null && typeof raw === 'object' ? (raw as Stamped).revision : 0
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 ? value : 0
}
/** `stale`: another tab saved since this one read. `unsaved`: no storage took the change. */
export type SaveTrouble = 'stale' | 'unsaved'

/**
 * The profile lives in localStorage with a copy in IndexedDB. Every write carries a revision and
 * first checks that the stored profile is still the one this tab read, so an old tab can never
 * put back progress that another tab has reset or moved past.
 */
export async function connectProfile(trouble: (kind: SaveTrouble) => void) {
  const writer = Math.random().toString(36).slice(2)
  const readLocal = () => {
    try {
      return localStorage.getItem(storageKey)
    } catch {
      return null
    }
  }
  let seen = readLocal()
  let snapshot: unknown = null
  try {
    snapshot = JSON.parse(seen ?? 'null')
  } catch {
    // A damaged copy falls back to IndexedDB.
  }
  let database: IDBDatabase | undefined
  let known: Stamped | undefined
  try {
    const connected = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('nollpunkten', 1)
      request.onupgradeneeded = () => request.result.createObjectStore('profile')
      request.onblocked = () => reject(new Error('Profile database blocked'))
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    database = connected
    const copy = await new Promise<unknown>((resolve, reject) => {
      const request = connected.transaction('profile').objectStore('profile').get('primary')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    known = copy as Stamped | undefined
    // The copy is ahead when localStorage was full or blocked during the last visit.
    if (copy && (!snapshot || revisionOf(copy) > revisionOf(snapshot))) snapshot = copy
  } catch {
    // Synchronous recovery storage keeps the profile playable without IndexedDB.
  }
  let revision = revisionOf(snapshot)
  let stale = false
  let latest: unknown

  /** Resolves once the transaction has committed, not when it was asked to. */
  function writeCopy(value: Stamped, guarded: boolean) {
    return new Promise<void>((resolve, reject) => {
      if (!database) return reject(new Error('Profile database unavailable'))
      const transaction = database.transaction('profile', 'readwrite')
      const store = transaction.objectStore('profile')
      transaction.oncomplete = () => {
        known = value
        resolve()
      }
      transaction.onabort = () => reject(transaction.error)
      if (!guarded) return void store.put(value, 'primary')
      const current = store.get('primary')
      current.onsuccess = () => {
        const stored = current.result as Stamped | undefined
        // Our own queued writes are fine. Anyone else's means this tab is behind.
        if (
          stored &&
          stored.writer !== writer &&
          (stored.revision !== known?.revision || stored.writer !== known?.writer)
        ) {
          stale = true
          transaction.abort()
        } else store.put(value, 'primary')
      }
    })
  }
  function writeLocal(value: Stamped) {
    try {
      const text = JSON.stringify(value)
      localStorage.setItem(storageKey, text)
      seen = text
      return true
    } catch {
      return false
    }
  }
  /** True when another tab has written since this one last read or saved. */
  function behind() {
    if (!stale && readLocal() !== seen) stale = true
    return stale
  }
  function save(state: unknown) {
    latest = state
    if (behind()) return trouble('stale')
    const value = { ...(state as object), revision: ++revision, writer }
    const local = writeLocal(value)
    if (!database) {
      if (!local) trouble('unsaved')
      return
    }
    void writeCopy(value, !local).catch(() => {
      if (stale) trouble('stale')
      else if (!local) trouble('unsaved')
    })
  }
  if (typeof window !== 'undefined')
    window.addEventListener('storage', (event) => {
      if ((event.key === storageKey || event.key === null) && behind()) trouble('stale')
    })
  return {
    snapshot,
    save,
    behind,
    /** Write the newest state again, after the player has made room. */
    retry() {
      if (latest) save(latest)
    },
    async writeReset() {
      // A nearly empty object is a deliberate fresh profile. Its revision wins over any older copy.
      try {
        revision = Math.max(revision, revisionOf(JSON.parse(readLocal() ?? 'null')))
      } catch {
        // A damaged copy has no revision to pass.
      }
      const value = { revision: ++revision, writer }
      const local = writeLocal(value)
      try {
        await writeCopy(value, false)
      } catch (error) {
        if (!local) throw error
      }
      stale = false
    },
  }
}
