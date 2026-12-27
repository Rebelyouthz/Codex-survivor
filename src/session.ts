import { threatPay } from './threat.ts'
import { RUN_LEVEL_XP } from './workshop.ts'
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
  const earned = run.kills * 0.3 + run.level * RUN_LEVEL_XP + (run.elapsed / 60) * 8 + sectors + victory
  return Math.max(10, Math.round(earned * threatPay(run.threat ?? 0)))
}

export function nextMission(current: number, completed: number): number {
  return Math.min(3, Math.max(current, completed + 1))
}

export const GRAPHICS = ['auto', 'iphone16', 'low', 'medium', 'high'] as const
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
  let resetting = false
  let retired = false
  let pending = Promise.resolve(true)
  let issued = 0
  let status: 'pending' | 'saved' | SaveTrouble = 'saved'
  const locks = typeof window !== 'undefined' && typeof navigator !== 'undefined' ? navigator.locks : undefined

  function behind() {
    if (!stale && readLocal() !== seen) stale = true
    return stale
  }
  function writeLocal(value: Stamped) {
    try {
      const text = JSON.stringify(value)
      localStorage.setItem(storageKey, text)
      const actual = localStorage.getItem(storageKey)
      if (actual !== text) {
        if (actual !== seen) stale = true
        return false
      }
      seen = text
      return true
    } catch {
      return false
    }
  }

  // Read, compare and verify inside one serialized IndexedDB transaction. A successful
  // request alone is insufficient: quota errors can still abort at commit time.
  function writeCopy(value: Stamped) {
    return new Promise<boolean>((resolve) => {
      if (!database) return resolve(false)
      const tx = database.transaction('profile', 'readwrite')
      const store = tx.objectStore('profile')
      const read = store.get('primary')
      let verified = false
      tx.onabort = () => resolve(false)
      tx.oncomplete = () => {
        if (!verified) return resolve(false)
        known = value
        resolve(true)
      }
      read.onsuccess = () => {
        const disk = read.result as Stamped | undefined
        if (behind() || !!disk !== !!known || disk?.writer !== known?.writer || disk?.revision !== known?.revision) {
          stale = true
          tx.abort()
          return
        }
        // This callback runs after the Promise executor. Synchronous denials
        // here (e.g. DataCloneError) must take the same retry path as aborts.
        try {
          store.put(value, 'primary')
          const check = store.get('primary')
          check.onsuccess = () => {
            verified = !behind() && check.result?.writer === writer && check.result?.revision === value.revision
            if (!verified) tx.abort()
          }
        } catch {
          tx.abort()
        }
      }
    })
  }
  async function commit(value: Stamped) {
    if (behind()) return false
    if (!database) return writeLocal(value)
    const copied = await writeCopy(value)
    if (behind()) return false
    // Never use the mirror to bypass a failed comparison or an unreadable primary.
    if (!copied) return false
    writeLocal(value)
    return !stale
  }
  function enqueue(state: unknown, reset = false) {
    const seq = ++issued
    const value = { ...(state as object), revision: ++revision, writer }
    status = 'pending'
    function done(ok: boolean) {
      if (seq === issued) {
        status = stale ? 'stale' : ok ? 'saved' : 'unsaved'
        if (status === 'stale' || (!reset && status === 'unsaved')) trouble(status)
      }
      return ok && !stale
    }
    // A synchronous fallback also flushes before unload in storage-only browsers.
    if (!database && !locks) return (pending = Promise.resolve(done(!behind() && writeLocal(value))))
    const work = async () => locks ? locks.request(storageKey, () => commit(value)) : commit(value)
    pending = pending.then(work).then(done, () => done(false))
    return pending
  }
  function save(state: unknown) {
    // A verified reset owns the newest stamp, but the live game still
    // references the old inventory until reload. Retire this writer too.
    if (retired) {
      stale = true
      pending = Promise.resolve(false)
      return
    }
    if (resetting) {
      // A late gameplay callback must not escape the frame as an exception.
      // Keep its state for retry only if the reset itself fails.
      latest = state
      pending = pending.then(() => false)
      return
    }
    latest = state
    void enqueue(state)
  }
  if (typeof window !== 'undefined')
    window.addEventListener('storage', (event) => {
      if ((event.key === storageKey || event.key === null) && behind()) trouble('stale')
    })
  return {
    snapshot,
    save,
    behind,
    flush: () => pending,
    get status() { return stale ? 'stale' as const : status },
    retry() {
      if (latest && !resetting) save(latest)
      return pending
    },
    async writeReset() {
      if (retired || resetting || behind()) throw new Error('Profile changed or reset pending')
      resetting = true
      try {
        if (!(await enqueue({}, true))) throw new Error('Profile reset could not be verified')
        retired = true
        latest = undefined
      } finally {
        resetting = false
      }
    },
  }
}
