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
  return { url: fractureBodies.has(name) && url.startsWith('./media/') ? url + '?v=seams2' : url, small }
}

const fractureBodies = new Set([
  'bones', 'skeleton', 'rake', 'visitor', 'troll', 'goblin', 'hollow', 'hexer', 'quiet', 'draugr',
  'acolyte', 'cantor', 'ashmaw', 'rimejaw', 'vampire', 'ashguard', 'goatman',
  'devil', 'frostseer', 'king', 'bockfot', 'reptile', 'jotun', 'lizard', 'draconian',
])
