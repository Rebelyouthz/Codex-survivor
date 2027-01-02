/** The standalone edition carries its clips and rigs in the document. */
export function mediaFile(name: string) {
  return (window as Window & { zeroMedia?: Record<string, string> }).zeroMedia?.[name] ?? './media/' + name
}

/**
 * The file of a body. Phones have a copy with pictures of half the size. The standalone edition carries only the
 * full ones, which are then halved on the spot.
 */
export function bodyFile(name: string, slim: boolean) {
  const small = slim && !(window as Window & { zeroMedia?: Record<string, string> }).zeroMedia
  const url = mediaFile(name + (small ? '.small.glb' : '.glb'))
  // Repacked bodies have seam-safe, per-triangle fracture IDs at both distances.
  const tag = name === 'sable-devil' ? '?v=membrane1' : revisedBodies.has(name) ? '?v=armed3' : fractureBodies.has(name) ? '?v=seams2' : ''
  return { url: url.startsWith('./media/') ? url + tag : url, small }
}

/**
 * The ring and temple use their own GLTFLoader instances. Prefer small
 * pictures only for a touch-first display. Keep the fight available if a
 * cached deployment predates the small file.
 */
export async function loadSceneBody<T>(name: string, loader: { loadAsync(url: string): Promise<T> }) {
  const touch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
  const { url, small } = bodyFile(name, touch)
  try {
    return await loader.loadAsync(url)
  } catch (error) {
    if (!small) throw error
    return loader.loadAsync(bodyFile(name, false).url)
  }
}

const revisedBodies = new Set([
  'dogman', 'werewolf', 'wendigo', 'grey', 'mantid', 'veil', 'visitor', 'vampire', 'goatman', 'king',
])
const fractureBodies = new Set([
  'bones', 'skeleton', 'rake', 'visitor', 'troll', 'goblin', 'hollow', 'hexer', 'quiet', 'draugr',
  'acolyte', 'cantor', 'ashmaw', 'rimejaw', 'vampire', 'ashguard', 'goatman',
  'devil', 'frostseer', 'king', 'bockfot', 'reptile', 'jotun', 'lizard', 'draconian',
])
