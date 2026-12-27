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
  // Existing sessions may still have the former acolyte under this filename.
  return { url: name === 'acolyte' && url.startsWith('./media/') ? url + '?v=ritual' : url, small }
}
