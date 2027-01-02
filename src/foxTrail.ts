/** A lantern is a destination, never a shortcut. Every cub joins the
 * moving line where the tail just stood. The last footprint becomes
 * available on the following beat, even on a tight turn. */
export const dens = [
  {name:'Orchard', par:8, tiles:['...#.', '.#.F.', '.#.#.', 'KF.#L', '...#.']},
  {name:'Old mill', par:16, tiles:['F...F', '.#.#.', '.#K..', 'F...#', '#.F.L']},
  {name:'Hearth', par:20, tiles:['FF.K.', '.#..F', 'F.#..', '#.FF.', '.L##.']},
].map(({name,par,tiles})=>{
  const map=tiles.join('')
  return {name,par,map,start:map.indexOf('K'),cubCount:map.split('F').length-1}
})
export type Procession = {line:number[], found:number}
export const bearings='UDLR'
export const trailLimit=120
export function gather(site:number):Procession {
  return {line:[dens[site].start],found:0}
}
export function march(site:number, old:Procession, cmd:string):Procession|undefined {
  const den=dens[site], head=old.line[0]
  if (!den || den.map[head]==='L' || cmd.length!==1) return
  const i=bearings.indexOf(cmd)
  if (i<0 || (i===2 && head%5===0) || (i===3 && head%5===4)) return
  const target=head+[-5,5,-1,1][i]
  const tile=den.map[target]
  if (!tile || tile==='#' || (tile==='L' && old.line.length!==den.cubCount+1)) return
  const pickup=tile==='F' && !(old.found&(1<<target))
  const length=old.line.length-Number(!pickup)
  const occupied=old.line.indexOf(target)
  if (occupied>=0 && occupied<length) return
  return {line:[target,...old.line.slice(0,length)],found:pickup?old.found|(1<<target):old.found}
}
export function ledHome(site:number,path:unknown):path is string {
  if (!Number.isInteger(site)||!dens[site]||typeof path!=='string'||path.length>trailLimit) return false
  let s=gather(site)
  for(const cmd of path) {
    const next=march(site,s,cmd)
    if (!next) return false
    s=next
  }
  return dens[site].map[s.line[0]]==='L'
}
