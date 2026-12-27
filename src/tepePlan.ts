/** All distances in metres on the fighting plane. u runs across an oval;
 * v runs from its centre towards the low, stepped lip. */
export const courts = [
  { x: 13, z: -9, rx: 7.65, rz: 9.18, yaw: Math.atan2(-13,9), scale: 1 },
  { x: -14, z: 7, rx: 6.35, rz: 7.18, yaw: Math.atan2(14,-7), scale: .8 },
].map(c => ({ ...c, s: Math.sin(c.yaw), c: Math.cos(c.yaw) }))
export type Court = typeof courts[number]
export const gates = [0,-Math.PI*.36,Math.PI*.5,Math.PI]
const tau = 2 * Math.PI
const arc = (a: number) => a > Math.PI ? a - tau : a < -Math.PI ? a + tau : a
export function gap(angle: number) {
  let nearest = Infinity
  for (const gate of gates) {
    const d = arc(angle-gate)
    if (Math.abs(d) < Math.abs(nearest)) nearest = d
  }
  return nearest
}

/** The excavation is cut into a bank. Only its entry sill is above the
 * fighting floor. The six courses on either side give the feet a smooth grade. */
export const riser = .093
export const going = .47
export const tread = 3.64
export function tepeHeight(x: number, z: number) {
  for (const q of courts) {
    const a = x-q.x, b = z-q.z
    if (Math.abs(a*q.c-b*q.s) > tread/2) continue
    const along = Math.abs(a*q.s+b*q.c-q.rz)
    if (along < 6.5*going) return Math.min(6,6.5-along/going)*riser
  }
  return 0
}

export function inCut(x: number, z: number, margin = 0) {
  for (const q of courts) {
    const dx = x-q.x, dz = z-q.z
    const u = (dx*q.c-dz*q.s)/(q.rx+margin), v = (dx*q.s+dz*q.c)/(q.rz+margin)
    if (u*u+v*v < 1) return true
  }
  return tepeHeight(x,z)>0
}

type Foot = { x:number; y:number; radius:number }
/** Resolve a step at the oval and at the two central posts. Push across
 * the normal only, so a player can slide down a wall into a break. A
 * pursuing animal can seek a break on contact instead of pinning itself. */
export function tepeMove(body: Foot, target?: Pick<Foot,'x'|'y'>) {
  const pad = Math.min(.61,body.radius)
  for(const q of courts) {
    const dx = body.x-q.x, dz = body.y-q.z
    if (dx*dx+dz*dz > (q.rz+2.2)**2) continue
    const u = dx*q.c-dz*q.s, v = dx*q.s+dz*q.c
    const a = u/q.rx, b = v/q.rz, r = Math.sqrt(a*a+b*b)
    let x = u, z = v
    const dist = (r-1)*q.rx
    if (dist > -1.02-pad && dist < 1.24+pad) {
      const angle = Math.atan2(a,b), off = gap(angle)
      const half = .305 - pad/q.rx
      const through = Math.abs(off) < half
      if (through && (!target || Math.abs(off)<half-.035)) return
      const ax = target ? target.x-q.x : 0, az = target ? target.y-q.z : 0
      const tx = (ax*q.c-az*q.s)/q.rx, tz = (ax*q.s+az*q.c)/q.rz
      const to = Math.sqrt(tx*tx+tz*tz)
      const aim = Math.atan2(tx,tz)
      const bearing = arc(angle-aim+(r<1 && to>1 ? gap(aim) : 0))
      const skirt = target && to>1 && Math.abs(bearing)>.33
      // A lip at the edge of a break catches only lateral movement. Never
      // teleport someone trying to walk along the edge to the opposite side.
      if (through || (!skirt && target && Math.abs(off)<half+.02) || (Math.abs(off)<.36 && Math.abs(dist)<1.02)) {
        const edge = angle-off+Math.sign(off)*(Math.min(half,Math.abs(off))-.002)
        let reach = r
        if (target) reach += Math.sign(to-r)*.034/q.rx
        x = Math.sin(edge)*q.rx*reach
        z = Math.cos(edge)*q.rz*reach
      } else {
        const across = dist < .1 ? 1-(1.02+pad)/q.rx : 1+(1.24+pad)/q.rx
        const slide = target ? -Math.sign(skirt ? bearing : off)*.068/q.rx : 0
        x = Math.sin(angle+slide)*q.rx*across
        z = Math.cos(angle+slide)*q.rz*across
      }
    } else if (dist < -1) {
      const side = u < 0 ? -1 : 1
      const w = u-side*2.7*q.scale, d = v+1.6*q.scale
      const reach = .77*q.scale+pad
      if (w*w+d*d >= reach*reach) return
      const turn = Math.atan2(w,d)+(target ? .048 : 0)
      x = side*2.7*q.scale + Math.sin(turn)*reach
      z = -1.6*q.scale + Math.cos(turn)*reach
    } else return
    body.x = q.x+x*q.c+z*q.s
    body.y = q.z-x*q.s+z*q.c
    return
  }
}

/** Leave the breaks and the stair clear when choosing a spot for a cache,
 * a hazard or the engineer's pod. Can run before visibility trimming. */
export function tepeSpace(x:number, z:number, room:number) {
  for(const q of courts) {
    const dx = x-q.x, dz = z-q.z
    const u = dx*q.c-dz*q.s, v = dx*q.s+dz*q.c
    if (Math.abs(u)<tread*.5+room+.35 && Math.abs(v-q.rz)<room+going*5.5) return false
    const edge = (Math.hypot(u/q.rx, v/q.rz)-1)*q.rx
    if (edge < room+1.24 && edge > -room-1.08) return false
    if (Math.hypot(Math.abs(u)-2.7*q.scale, v+1.6*q.scale) < room+.8*q.scale) return false
  }
  return true
}

/** Preserve the phase's wood drops, while keeping trees off the exposed bedrock. */
export function tepeDeposits(nodes: {x:number;y:number;kind:string}[]) {
  for(const n of nodes) {
    if (n.kind!=='wood') continue
    if (n.x===16 && n.y===-9) { n.x=24; n.y=-8 }
    else if (n.x===-18 && n.y===8) { n.x=-23; n.y=13 }
    else if (n.x===-6 && n.y===-1) { n.x=-4; n.y=-3 }
  }
}

type Pos = {x:number; y:number}
/** Only the direction arrow follows the approach. The compass and objective
 * marker keep their real range and destination. Steer along the outside of an
 * oval, never through an intact section or into the flank of a T-pillar. */
export function tepeApproach(p:Pos, goal:Pos):Pos {
  const dx=goal.x-p.x, dy=goal.y-p.y
  if (dx*dx+dy*dy<1) return goal
  for (const q of courts) {
    const x=p.x-q.x, z=p.y-q.z
    const u=(x*q.c-z*q.s)/q.rx, v=(x*q.s+z*q.c)/q.rz
    const du=(dx*q.c-dy*q.s)/q.rx, dv=(dx*q.s+dy*q.c)/q.rz
    const r=Math.hypot(u,v), to=Math.hypot(u+du,v+dv)
    const angle=Math.atan2(u,v)
    let target:Pos=goal
    if (r<1 && to>1 || r>1 && to<1) {
      const out=to>1
      const side=out?Math.atan2(u+du,v+dv):angle
      let gate=side-gap(side)
      const off=arc(angle-gate)
      let radius=out?1.31:.68
      if (Math.abs(off)>.148) {
        if (out) radius=.735
        else {
          radius=1.31
          gate=angle-Math.sign(off)*Math.min(.38,Math.abs(off))
        }
      }
      const a=q.rx*Math.sin(gate)*radius, b=q.rz*Math.cos(gate)*radius
      target={x:q.x+q.c*a+q.s*b,y:q.z-q.s*a+q.c*b}
    } else if (r>=1 && to>=1) {
      const t=-(u*du+v*dv)/(du*du+dv*dv)
      if (t>0 && t<1 && Math.hypot(u+t*du,v+t*dv)<1.17) {
        const gate=angle+Math.sign(du*v-dv*u||1)*.41
        const a=q.rx*Math.sin(gate)*1.32, b=q.rz*Math.cos(gate)*1.32
        return {x:q.x+q.c*a+q.s*b,y:q.z-q.s*a+q.c*b}
      }
    }
    if (r<1) {
      const ax=target.x-p.x, ay=target.y-p.y, d=Math.hypot(ax,ay)
      if(d<.1) return target
      for(const side of [-1,1]){
        const ex=(side*2.7*q.c-1.6*q.s)*q.scale-x
        const ey=(-side*2.7*q.s-1.6*q.c)*q.scale-z
        const along=(ex*ax+ey*ay)/d
        const lateral=(ex*ay-ey*ax)/d
        if(along>0 && along<d && Math.abs(lateral)<1.23) {
          const steer=-Math.sign(lateral||1)*1.6/d
          return {x:p.x+ex+ay*steer,y:p.y+ey-ax*steer}
        }
      }
    }
    if(target!==goal)return target
  }
  return goal
}
