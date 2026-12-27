// Marker origin is the centre of the health bar's top edge. A title adds
// 12 px of text and 6 px of clearance. Keep the existing spawn order so
// crossing enemies cannot trade rows every frame.
type Box = { x: number; y: number; left: number; right: number; top: number; bottom: number }

export class SunNames {
  private boxes: Box[] = []
  private used = 0

  begin() {
    this.used = 0
  }

  place(anchorX: number, anchorY: number, titleWidth: number, width: number, height: number) {
    if (anchorX < 0 || anchorX > width || anchorY < 0 || anchorY > height) return
    const box = this.boxes[this.used] ??= { x: 0, y: 0, left: 0, right: 0, top: 0, bottom: 0 }
    const half = Math.max(26, titleWidth * .5)
    box.x = Math.min(width - half - 5, Math.max(half + 5, anchorX))
    box.left = box.x - half
    box.right = box.x + half
    const above = titleWidth ? 18 : 0
    const base = Math.min(height - 8, Math.max(above + 5, anchorY))
    // Keep near misses close to the head rather than jumping a full row.
    for (let i = 0; i < this.used; i++) {
      const prior = this.boxes[i]
      if (base - above >= prior.bottom + 4 || base + 4 <= prior.top - 4) continue
      if (box.left >= prior.right + 6 || box.right <= prior.left - 6) continue
      const x = box.x < prior.x ? prior.left - 6 - half : prior.right + 6 + half
      if (Math.abs(x - anchorX) > 10 || x < half + 5 || x > width - half - 5) continue
      box.x = x
      box.left = x - half
      box.right = x + half
    }
    // Prefer the nearest open row above. At the top edge search down
    // instead. Each move passes a full box and cannot revisit it.
    for (let direction = -1; direction <= 1; direction += 2) {
      box.y = base
      for (let attempt = 0; attempt <= this.used; attempt++) {
        box.top = box.y - above
        box.bottom = box.y + 4
        if (box.top < 5 || box.bottom > height - 4) break
        let next = box.y
        for (let i = 0; i < this.used; i++) {
          const prior = this.boxes[i]
          if (box.left >= prior.right + 6 || box.right <= prior.left - 6) continue
          if (box.top >= prior.bottom + 4 || box.bottom <= prior.top - 4) continue
          next = direction < 0 ? Math.min(next, prior.top - 8) : Math.max(next, prior.bottom + 4 + above)
        }
        if (next === box.y) {
          this.used++
          return box
        }
        box.y = next
      }
    }
  }
}
