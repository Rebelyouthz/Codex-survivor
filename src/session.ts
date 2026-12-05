export const missions = [
  { title: 'Ringen under Salisbury', location: 'Stonehenge · Salisbury Plain', coordinate: '51°10′44″ N', biomes: ['salisbury', 'salisbury', 'salisbury'], places: ['Stonehenge', 'Kalkgångarna', 'Ringen under stenarna'] },
  { title: 'Minnet i sanden', location: 'Göbekli Tepe · Glasöknen', coordinate: '37°13′23″ N', biomes: ['gobekli', 'desert', 'desert'], places: ['Göbekli Tepe', 'Glasöknen', 'Pyramidkomplexet'] },
  { title: 'Under den vita horisonten', location: 'Antarktis · Hollow Earth', coordinate: '77°50′ S', biomes: ['antarctica', 'antarctica', 'hollow'], places: ['Stationen', 'Isschaktet', 'Hollow Earth'] },
] as const

export function formatTime(seconds: number): string {
  const full = Math.max(0, Math.floor(seconds))
  return [Math.floor(full / 60), full % 60].map(value => String(value).padStart(2, '0')).join(':')
}

export function reachedMilestones(before: number, after: number): number[] {
  const reached: number[] = []
  for (let minute = Math.floor(before / 60) + 1; minute <= Math.floor(after / 60); minute++) {
    if (minute >= 10 || [1, 2, 4, 5, 7].includes(minute)) reached.push(minute)
  }
  return reached
}

export function nextMission(current: number, completed: number): number {
  return Math.min(3, Math.max(current, completed + 1))
}

type Preferences = { sound: boolean; blood: number; shake: boolean; firstSignal: boolean; firstHome: boolean }

export function readPreferences(): Preferences {
  const defaults: Preferences = { sound: true, blood: 1, shake: true, firstSignal: false, firstHome: false }
  try {
    const saved = JSON.parse(localStorage.getItem('noll.settings') ?? '{}') as Partial<Preferences>
    return {
      sound: typeof saved.sound === 'boolean' ? saved.sound : defaults.sound,
      blood: typeof saved.blood === 'number' && Number.isFinite(saved.blood) ? Math.min(1, Math.max(0, saved.blood)) : defaults.blood,
      shake: typeof saved.shake === 'boolean' ? saved.shake : defaults.shake,
      firstSignal: saved.firstSignal === true,
      firstHome: saved.firstHome === true,
    }
  } catch {
    return defaults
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

export async function connectProfile(): Promise<{ snapshot: unknown; save: (state: unknown) => void }> {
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
    save(state) {
      let recoveryWritten = false
      try {
        localStorage.setItem(storageKey, JSON.stringify(state))
        recoveryWritten = true
      } catch {
        if (!database) throw new Error('Profilen kunde inte sparas.')
      }
      try {
        database?.transaction('profile', 'readwrite').objectStore('profile').put(state, 'primary')
      } catch (error) {
        if (!recoveryWritten) throw error
      }
    },
  }
}
