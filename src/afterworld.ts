import { shore } from './afterworldTides.ts'
import { instrument } from './afterSignals.ts'
import type { PlaneGeometry } from 'three'
import { Survey } from './afterworldKit.ts'
import { callanish } from './afterworldIsles.ts'
import { derinkuyu, petra } from './afterworldStone.ts'
import { surtsey, svalbard } from './afterworldNorth.ts'
import { gotland, venice } from './afterworldCities.ts'
import { doggerland } from './afterworldDogger.ts'
import { pharos } from './afterworldPharos.ts'
import { arecibo } from './afterworldArecibo.ts'
import { socotra } from './afterworldSocotra.ts'
import { danakil } from './afterworldDanakil.ts'
import { tianmen } from './afterworldTianmen.ts'
import { climate, patina, sow } from './afterworldGround.ts'
import { journey } from './afterworldRoad.ts'
import { sectorRoad } from './afterRoutes.ts'

const sites = [callanish, derinkuyu, surtsey, gotland, venice, petra, svalbard, doggerland]
const stations = [pharos, arecibo, socotra, danakil, tianmen]

/** Called only after leaving the original campaign. The existing
 * World owns the ground, light pool, camera cutaway and disposal. */
function* assemble(index:number, phase:number, radius:number, seed:number, ground?:PlaneGeometry) {
  const landmark = index >= 16 ? stations[index - 16] : sites[index]
  if (!landmark || !Number.isInteger(phase) || phase<1 || phase>3) throw new RangeError('Outside the convoy routes')
  const survey = new Survey(index, phase, radius, seed)
  landmark(survey)
  yield
  if (index < 16) journey(survey)
  if (ground) yield* patina(survey, ground)
  const scene = survey.build()
  yield
  yield* sow(survey, scene.group)
  return scene
}

/** Synchronous inspection and World's budgeted approach share one path. */
export function afterworld(...input:Parameters<typeof assemble>) {
  const work=assemble(...input)
  let result=work.next()
  while(!result.done) result=work.next()
  return result.value
}

afterworld.assemble = assemble
afterworld.climate = climate
afterworld.instrument = instrument
afterworld.shore = shore

/** Keep the same stock and harvest order. Nudge only deposits that would
 * block a walkway, cover a moving sight or be buried under the actual ruins.
 * Runs once when the sector is dressed, before traps and caches are placed. */
afterworld.deposits = function (
  goals: Survey['goals'], phase: number, nodes: { x: number; y: number }[], open: Survey['open'],
) {
  const way = sectorRoad(goals, phase)
  function clear(x: number, y: number, self: number) {
    const r2 = x * x + y * y
    if (r2 < 36 || r2 > 35 ** 2 || Math.abs(x) < 2.1 || Math.abs(y) < 2.1) return false
    for (let i = 0; i < way.length; i++) {
      const a = way[i], dx = x - a.x, dy = y - a.y
      // The receiver can move up to 2.9 m. Leave room for Liv and
      // the entire action ring on either side, also at both doors.
      if (dx * dx + dy * dy < (i === 1 ? 36 : 3.6 ** 2)) return false
      if (!i) continue
      const u = way[i - 1].x - a.x, v = way[i - 1].y - a.y
      const t = (dx * u + dy * v) / (u * u + v * v)
      if (t > 0 && t < 1 && (dx - t * u) ** 2 + (dy - t * v) ** 2 < 2.8 ** 2) return false
    }
    for (let j = 0; j < nodes.length; j++)
      if (j !== self && (x - nodes[j].x) ** 2 + (y - nodes[j].y) ** 2 < 16) return false
    return open(x, y, 1.3)
  }
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i]
    if (clear(n.x, n.y, i)) continue
    for (let j = 1; j <= 196; j++) {
      const r = Math.sqrt(j), angle = j * 2.39996323
      const x = n.x + r * Math.cos(angle), y = n.y + r * Math.sin(angle)
      if (!clear(x, y, i)) continue
      n.x = x
      n.y = y
      break
    }
  }
}
