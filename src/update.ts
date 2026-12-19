// Keeps players on the newest build. GitHub Pages lets browsers keep the page
// for a few minutes, so a fresh deploy can be missed; this asks the server
// directly and, from the menu only, reloads onto the new build once.
declare const __BUILD__: string
declare const __BUILD_DATE__: string

export const BUILD = typeof __BUILD__ === 'string' ? __BUILD__ : 'dev'
const DATE = typeof __BUILD_DATE__ === 'string' ? __BUILD_DATE__ : ''
const TRIED = 'noll.updatedTo'

/** A short label for the menu: build date and commit. */
export function buildLabel() {
  return BUILD === 'dev' ? 'Development build' : 'Build ' + DATE + ' · ' + BUILD.split('-')[0]
}

/** The id of a newer build on the server, if there is one. */
export async function newerBuild(): Promise<string | undefined> {
  if (BUILD === 'dev' || 'zeroMedia' in window || !/^https?:$/.test(location.protocol)) return
  try {
    const response = await fetch('./version.json?t=' + Date.now(), { cache: 'no-store' })
    if (!response.ok) return
    const { build } = (await response.json()) as { build?: unknown }
    return typeof build === 'string' && build && build !== BUILD ? build : undefined
  } catch {
    return
  }
}

/** Reload onto a build, at most once per build per session so a stale CDN cannot loop us. */
export function moveTo(build: string) {
  try {
    if (sessionStorage.getItem(TRIED) === build) return false
    sessionStorage.setItem(TRIED, build)
  } catch {
    return false
  }
  const url = new URL(location.href)
  url.searchParams.set('v', build)
  location.replace(url.toString())
  return true
}
