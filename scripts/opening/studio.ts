// Offline render pass. No dependencies on the game clock, audio graph or DOM layout.
import { Show, CUE } from './studioKinetics.ts'
import { Stage } from './studioStage.ts'

async function read(url: URL) {
  const img = new Image()
  img.src = url.href
  await img.decode()
  return img
}

/** Set dimensions before calling. The lake surface sits 80% down the canvas.
 * Draw into a landscape with ctx.drawImage(canvas, x, y) after each sample.
 */
export async function createIdent(canvas: HTMLCanvasElement): Promise<(timeSeconds: number) => void> {
  const [ink, relief] = await Promise.all([
    read(new URL('./ttgames-3072.avif', import.meta.url)),
    read(new URL('./ttgames-relief.avif', import.meta.url)),
  ])
  const stage = Stage.make(canvas, ink, relief)
  const { width, height } = canvas
  stage.resize(width, height, 1)
  const w = Math.min(width * .902, height * 1.008), h = w * 2 / 3
  const box = { x: (width - w) / 2, y: height * .8 - h * 1.075, w, h }
  function fresh() {
    const show = new Show()
    show.resize(width, height, box)
    return show
  }
  let show = fresh(), tick = 0
  return t => {
    const target = Math.round(Math.max(0, Math.min(t, CUE.end)) * 120)
    if (target < tick) { show = fresh(); tick = 0 }
    while (tick < target) show.step(++tick / 120 - show.t)
    show.look.fade = target ? show.look.fade : 0
    stage.draw(show.look, show.specks, show.count)
  }
}
