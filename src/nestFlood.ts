import { dens, ledHome } from './foxTrail.ts'
import { eyries } from './aerie.ts'
import { hasPost } from './aeriePost.ts'
import type { Campaign } from './campaign.ts'
import type { ShipsLog } from './voyage.ts'

/** One log per set bit, measured from the left end of its tow rope.
 * A passenger's berth travels on the rope. Passengers cannot wrap, fall
 * through a gap, or be collected by moving a different raft beneath them. */
export const reaches = [
  { title:'Sedge pool', start:1, home:2, planks:[3,1,3,3], tide:[1,3,0,1], lost:[[1,0]], linked:false },
  { title:'Spillway', start:0, home:3, planks:[5,3,1,5], tide:[1,0,3,0], lost:[[1,1],[2,0]], linked:false },
  { title:'Millrace', start:3, home:0, planks:[3,3,3,5], tide:[0,0,2,1], lost:[[0,0],[1,1],[3,2]], linked:true },
] as const
export type WaterLog = { routes:string[]; patrol?:true; trails?:string[] }
export const moves = 'UDLRabcdefgh'
export const routeCap = 120
export function floodOpen(c: Campaign) {
  return hasPost(c) && eyries.every(i => c.log?.letters?.[i] === 'read')
}
export function boarding(c: Campaign, index:number) {
  return floodOpen(c) && Number.isInteger(index) && index>=0 && index<reaches.length &&
    index <= (c.log?.water?.routes.length ?? 0)
}
export function canPatrol(c: Campaign) {
  return floodOpen(c) && c.log?.water?.routes.length === reaches.length
}
export function trailOpen(c: Campaign, index:number) {
  return canPatrol(c) && Number.isInteger(index) && index>=0 && index<dens.length &&
    index <= (c.log?.water?.trails?.length ?? 0)
}
export type Crossing = { x:number; y:number; tide:number[]; safe:number }
export function launch(index:number):Crossing {
  const reach = reaches[index]
  return {x:reach.start,y:-1,tide:[...reach.tide],safe:0}
}
export function aboard(state: Crossing) {
  let bits=state.safe, n=0
  while(bits) { n += bits&1; bits>>>=1 }
  return n
}
export function drift(index:number, state:Crossing, command:string):Crossing | undefined {
  const reach = reaches[index]
  if (!reach || command.length!==1 || state.y===4) return
  const i = moves.indexOf(command)
  if (i<0) return
  let {x,y,tide,safe} = state
  if (i<4) {
    y += i===0 ? -1 : i===1 ? 1 : 0
    x += i===2 ? -1 : i===3 ? 1 : 0
    if (y===4) {
      if (x!==reach.home || safe!==(1<<reach.lost.length)-1) return
    } else if (y<0 || x<0 || x>3 || !((reach.planks[y]<<tide[y]) & (1<<x))) return
    for (let k=0;k<reach.lost.length;k++) {
      const [row,offset] = reach.lost[k]
      if (y===row && x===tide[y]+offset) safe |= 1<<k
    }
  } else {
    const row=(i-4)>>1, dx=(i&1)?1:-1
    tide = tide.slice()
    const shift=(r:number, delta:number) => {
      tide[r]+=delta
      if (tide[r]<0 || (reach.planks[r]<<tide[r])>15) return false
      if (y===r) x+=delta
      return true
    }
    if (!shift(row,dx)) return
    if (reach.linked && (row===1 || row===2) && !shift(3-row,-dx)) return
  }
  return {x,y,tide,safe}
}

/** Save a short route, never a trusted star count or victory flag.
 * Replaying on write and load also rules out duplicate taps after docking. */
export function crossed(index:number, path:unknown):path is string {
  if (typeof path!=='string' || path.length>routeCap || !Number.isInteger(index) || !reaches[index]) return false
  let s=launch(index)
  for(const cmd of path) {
    const next=drift(index,s,cmd)
    if (!next) return false
    s=next
  }
  return s.y===4
}
export function restoreWater(log:ShipsLog, raw:unknown) {
  if (log.firewatch!==3 || !eyries.every(i=>log.letters?.[i]==='read') || !raw || typeof raw!=='object') return
  const {routes,patrol,trails}=raw as WaterLog
  if (!Array.isArray(routes)) return
  for (let i=0;i<reaches.length;i++) {
    if (!crossed(i,routes[i])) break
    ;(log.water??={routes:[]}).routes.push(routes[i])
  }
  if (log.water?.routes.length!==reaches.length) return
  if (patrol===true) log.water.patrol=true
  if (Array.isArray(trails)) for (let i=0;i<dens.length;i++) {
    if (!ledHome(i,trails[i])) break
    ;(log.water.trails??=[]).push(trails[i])
  }
}
