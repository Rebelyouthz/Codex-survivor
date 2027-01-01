import { CatmullRomCurve3, Vector3 } from 'three'
import { bankZ, BRIDGES, FALL, MILL } from './campBrook.ts'

export const nestX = -2.22, nestZ = 1.18
// Approach the fall from the clearing. Take the far bank on the outbound
// leg, turn before the wheel and come back over the near bank. The last
// approach stays west of Liv's fire. No path finding in the render loop.
const stream = (x:number, side:number, y:number) => new Vector3(x,y,bankZ(x,side)-side*.24)
const roost = new Vector3(nestX,.04,nestZ)
const bridge = BRIDGES[0]
const route = new CatmullRomCurve3([
  roost, new Vector3(nestX-.12,1.05,-.75), new Vector3(FALL.x+.05,1.91,MILL.z+.24),
  stream(FALL.x+1,-1,2.38), stream(bridge,-1,2.13), stream(MILL.x-2.25,-1,1.63),
  new Vector3(MILL.x-1.6,1.34,MILL.z),stream(MILL.x-2.19,1,1.67),
  stream(bridge,1,2.08),stream(-.94,1,1.71),new Vector3(nestX-.53,.92,-.39),
  roost,
])
export const wingSeconds = 8.6
export function overBrook(out:Vector3, t:number) {
  return route.getPoint(Math.max(0,Math.min(1,t)),out)
}
