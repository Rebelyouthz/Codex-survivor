/** The shock wave strikes at 13/60 s. Keep the title legible through that
 * instant, then burn its actual lettering up into a single canvas of ash.
 * No per-letter DOM elements, game RNG or reads from the WebGL framebuffer. */
export function flashLevel(host: HTMLElement, level: number, calm: boolean) {
  const title = 'LEVEL UP  ·  ' + level
  host.textContent = title
  host.hidden = false
  if (calm) return

  const sheet = document.createElement('canvas')
  const face = document.createElement('canvas')
  sheet.width = face.width = 640
  sheet.height = face.height = 212
  const scene = sheet.getContext('2d')
  const ink = face.getContext('2d', { willReadFrequently: true })
  if (!scene || !ink) return

  // Double resolution on a phone. Both buffers are the same bounded size on
  // a desktop. The mask is sampled once, while the actual run is on hold.
  ink.textAlign = 'center'
  ink.font = '600 78px "Barlow Condensed", "Arial Narrow", sans-serif'
  ink.letterSpacing = '3px'
  ink.shadowColor = '#1c1007'
  ink.shadowBlur = 10
  ink.shadowOffsetY = 4
  const gold = ink.createLinearGradient(0, 98, 0, 150)
  gold.addColorStop(0, '#fffefa')
  gold.addColorStop(.52, '#fff0bd')
  gold.addColorStop(1, '#f4b65b')
  ink.fillStyle = gold
  ink.fillText(title, 320, 150, 500)
  // Two diamond points flank the changing number without widening the title.
  const half = Math.min(250, ink.measureText(title).width / 2)
  for (const sign of [-1, 1]) {
    const x = 320 + sign * (half + 22)
    ink.beginPath()
    ink.moveTo(x, 115)
    ink.lineTo(x + 5, 124)
    ink.lineTo(x, 133)
    ink.lineTo(x - 5, 124)
    ink.fill()
    ink.fillRect(x + sign * 11, 123, sign * 28, 2)
  }
  const pixels = ink.getImageData(0, 84, 640, 72).data
  const flecks: { x: number; y: number; drift: number; rise: number; start: number }[] = []
  for (let row = 0; row < 72; row += 6) {
    for (let x = 16 + row % 7; x < 624; x += 8) {
      // Only the warm strokes of the letters shed ash, never their shadow.
      if (pixels[(row * 640 + x) * 4] < 180) continue
      const seed = x * 41 + row * 73
      const y = row + 84
      flecks.push({ x, y, drift: 54 - seed % 92, rise: 57 + seed % 60, start: (154 - y) / 95 + (seed % 11) * .007 })
    }
  }
  scene.drawImage(face, 0, 0)
  sheet.textContent = title
  host.replaceChildren(sheet)

  const start = performance.now()
  const burn = (now: number) => {
    if (host.hidden || sheet.parentNode !== host || !host.isConnected) return
    const elapsed = now - start
    if (elapsed < 870) requestAnimationFrame(burn)
    if (elapsed < 470) return
    const progress = (elapsed - 470) / 295
    scene.clearRect(0, 0, 640, 212)
    // An uneven front climbs from the foot of the letters. Each flake
    // separates at its own height and cools from a spark to pale grey.
    if (progress < 1) {
      scene.drawImage(face, 0, 0)
      for (let x = 0; x < 640; x += 5) {
        const y = 160 - progress * 95 - ((x * 47) % 13)
        scene.clearRect(x, y, 5, 212 - y)
      }
    }
    for (const flake of flecks) {
      const t = (progress - flake.start) / .64
      if (t <= 0 || t >= 1) continue
      scene.fillStyle = t < .32 ? '#fff1aa' : t < .62 ? '#ffa040' : '#c8c0ac'
      scene.globalAlpha = 1 - t * t
      const x = flake.x + flake.drift * t * t
      scene.fillRect(x, flake.y - flake.rise * t, 4.5 - 2 * t, 6 - 3 * t)
    }
    scene.globalAlpha = 1
  }
  requestAnimationFrame(burn)
}
