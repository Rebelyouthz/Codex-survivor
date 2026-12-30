import { shore } from './afterworldTides.ts'
import { instrument } from './afterSignals.ts'
import type { PlaneGeometry } from 'three'
import { Survey } from './afterworldKit.ts'
import { callanish } from './afterworldIsles.ts'
import { derinkuyu, petra } from './afterworldStone.ts'
import { surtsey, svalbard } from './afterworldNorth.ts'
import { gotland, venice } from './afterworldCities.ts'
import { doggerland } from './afterworldDogger.ts'
import { climate, patina, sow } from './afterworldGround.ts'
import { journey } from './afterworldRoad.ts'

const sites = [callanish, derinkuyu, surtsey, gotland, venice, petra, svalbard, doggerland]

/** Called only after entering the second or third journey. The existing
 * World owns the ground, light pool, camera cutaway and disposal. */
function* assemble(index:number, phase:number, radius:number, seed:number, ground?:PlaneGeometry) {
  if (!sites[index] || !Number.isInteger(phase) || phase<1 || phase>3) throw new RangeError('Outside the convoy routes')
  const survey = new Survey(index, phase, radius, seed)
  sites[index](survey)
  yield
  journey(survey)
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
