import { mediaFile } from './media.ts'

// Keep only the selected reel and one successor. A speculative fetch is
// promoted in place on selection, with no second decoder or object URL.
export function lessonClips(resolve = mediaFile) {
  const clips = new Map<string, { controller: AbortController; ready: Promise<Blob | string | undefined> }>()

  function retain(key?: string) {
    for (const [name, entry] of clips) {
      if (name === key) continue
      entry.controller.abort()
      clips.delete(name)
    }
  }

  function fetchClip(key: string) {
    const cached = clips.get(key)
    if (cached) return cached.ready
    const controller = new AbortController()
    const src = resolve(key + '.mp4')
    const ready = src.startsWith('data:')
      ? Promise.resolve(src)
      : fetch(src, { signal: controller.signal })
          .then(async (response) => response.ok ? response.blob() : src)
          .catch(() => controller.signal.aborted ? undefined : src)
    clips.set(key, { controller, ready })
    return ready
  }

  function select(key: string, next?: string) {
    retain(key)
    const ready = fetchClip(key)
    if (next) void fetchClip(next)
    return ready
  }

  return { retain, select }
}
