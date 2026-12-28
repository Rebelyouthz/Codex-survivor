import type { Ground } from './arsenal.ts'
import type { Enemy } from './combat.ts'
import { trialElements, type TrialPower } from './trialArms.ts'

/** One profile drives the card preview and the strike. Distances are world
 * units. The initial acquisition range is independent of the blast radius. */
export function trialProfile(id: TrialPower, n: number, area: number, wide: boolean, strong: boolean,
  sig: number, tech: number, echo: number, form: boolean) {
  const scale = strong ? 1.16 : 1
  const spread = area * (wide ? 1.2 : 1)
  const base = {count:1, reach:10, width:0, tech, echo, form}
  switch (id) {
    case 'emberkite':
      return {...base, damage:(26 + 6*n)*scale, wait:166 - Math.round(8*n) - 25*echo,
        radius:(1.65 + .13*n + .55*sig)*spread, reach:10 + 3*tech}
    case 'hailwheel':
      return {...base, damage:(17 + 5.2*n)*scale, wait:161 - Math.round(9*n),
        radius:(2.55 + .22*n + .7*sig)*spread}
    case 'thornshot':
      return {...base, damage:(15 + 4.5*n)*scale, wait:140 - Math.round(7*n) - 15*echo,
        radius:(4.3 + .28*n + 1.5*tech)*spread, width:60 + 35*sig}
    case 'voltlance':
      return {...base, damage:(24 + 6.4*n)*scale, wait:184 - Math.round(12*n),
        radius:(.28 + .03*n + .22*sig)*spread, reach:10 + 3*tech}
    case 'gravechoir':
      return {...base, damage:(21 + 5*n)*scale, wait:173 - Math.round(8*n),
        radius:(7.5 + .26*n + 2.5*tech)*spread, count:2 + Number(n >= 3) + sig}
    case 'firefault':
      return {...base, damage:(26 + 6*n)*scale, wait:225 - Math.round(13*n),
        radius:(1 + .095*n + .38*sig)*spread, count:3 + 2*tech}
    case 'glacialrift':
      return {...base, damage:(23 + 5.7*n)*scale, wait:208 - Math.round(11*n),
        radius:(2.55 + .22*n + sig)*spread, width:(.55 + .35*tech)*area}
    case 'briarwell':
      return {...base, damage:(18 + 5.4*n)*scale, wait:209 - Math.round(12*n),
        radius:(2.22 + .2*n + .65*sig)*spread}
    case 'thunderhead':
      return {...base, damage:(36 + 8.3*n)*scale, wait:214 - Math.round(11*n),
        radius:(3.8 + .15*n + 1.4*tech)*spread, count:2 + Number(n >= 3) + Number(n >= 5) + sig}
    case 'twinfall':
      return {...base, damage:(33 + 7.5*n)*scale, wait:267 - Math.round(15*n),
        radius:(1.8 + .2*n + .55*sig)*spread, reach:10 + 3*tech}
  }
}

type Target = 'near' | 'far' | 'weak' | 'strong'
function select(g: Ground, x: number, y: number, range: number, mode: Target, skip?: readonly Enemy[]) {
  let target: Enemy | undefined
  let best = -Infinity
  for (const e of g.foes) {
    if (!e.active || skip?.includes(e)) continue
    const d2 = (e.x-x)**2 + (e.y-y)**2
    if (d2 > range*range) continue
    const score = mode === 'strong' ? e.health : mode === 'weak' ? -e.health : mode === 'far' ? d2 : -d2
    if (score > best) { target = e; best = score }
  }
  return target
}

/** Contact order is deterministic even when a strike removes a body from
 * the live array. Assign credit and status to the trial card via Ground. */
export function castTrial(id: TrialPower, n: number, g: Ground) {
  if (!g.live || !g.foes.length) return 0
  const p = trialProfile(id, n, g.area, g.tuned(id,0), g.tuned(id,1),
    g.path(id,'signature'), g.path(id,'technique'), g.path(id,'echo'), !!g.form?.(id))
  const { x, y } = g.player
  const { radius:r, form, echo, tech } = p
  const element = trialElements[id]
  const mode = id === 'emberkite' || id === 'twinfall' ? 'far'
    : id === 'voltlance' || id === 'thunderhead' ? 'strong' : id === 'gravechoir' ? 'weak' : 'near'
  const reach = id === 'hailwheel' || id === 'thornshot' || id === 'gravechoir' ? r : p.reach
  const target = select(g,x,y,reach,mode)
  if (!target) return 0
  // Chain and choir select a fresh body on every contact. Do not retain
  // pooled enemies across ticks. An empty screen consumes no recovery.
  if (id === 'gravechoir' || id === 'thunderhead') {
    const chain = id === 'thunderhead'
    const hit: Enemy[] = []
    let ox = x, oy = y
    for (let i=0; i<p.count && g.live; i++) {
      const e = i ? select(g,ox,oy,r,chain ? 'near' : 'weak',hit) : target
      if (!e) break
      hit.push(e)
      const dx = e.x-ox, dy = e.y-oy, d = Math.hypot(dx,dy) || 1
      const bonus = chain ? (1 - (echo ? .04 : .10))**i * (!i && form ? 1.4 : 1)
        : (e.health < e.maxHealth * (form ? .5 : .3) ? 2 : 1) * (echo && !i ? 1.35 : 1)
      g.sign(id,e.x,e.y,d,dx/d,dy/d,element,!i)
      if (chain) { ox = e.x; oy = e.y }
      g.strike(e,p.damage * bonus,id,element,dx/d,dy/d)
    }
    return p.wait
  }

  const tx = target.x, ty = target.y
  const distance = Math.hypot(tx-x,ty-y)
  const ax = distance ? (tx-x)/distance : 1, ay = distance ? (ty-y)/distance : 0
  const near = id === 'twinfall' ? select(g,x,y,reach,'near') : undefined
  const nx = near?.x ?? tx, ny = near?.y ?? ty
  const centred = id === 'hailwheel' || id === 'thornshot' || id === 'voltlance'
  const cx = centred ? x : tx, cy = centred ? y : ty
  const stride = 1.65*r
  const half = Math.floor(p.count/2)
  const cone = Math.cos(p.width*Math.PI/360)
  if (id === 'firefault') {
    for (let k=-half; k<=half; k++) g.sign(id,tx+ax*stride*k,ty+ay*stride*k,r,ax,ay,element,!k)
  } else {
    const halfWidth = id === 'voltlance' ? r : id === 'thornshot' ? p.width*Math.PI/360 : p.width
    g.sign(id,cx,cy,id === 'voltlance' ? p.reach : r,ax,ay,element,true,halfWidth)
    if (id === 'twinfall' && near !== target) g.sign(id,nx,ny,r,ax,ay,element,false)
    if (id === 'glacialrift' && form) g.sign(id,cx,cy,r,-ay,ax,element,false,halfWidth)
    if ((id === 'voltlance' || id === 'thornshot') && form)
      g.sign(id,cx,cy,id === 'voltlance' ? p.reach : r,-ax,-ay,element,false,halfWidth)
  }
  for (let i=g.foes.length-1;i>=0 && g.live;i--) {
    const e = g.foes[i]
    if (!e?.active) continue
    const dx=e.x-cx, dy=e.y-cy, body=e.radius
    const forward=dx*ax+dy*ay, side=Math.abs(dx*ay-dy*ax)
    let d = Math.hypot(dx,dy), ux = d ? dx/d : ax, uy = d ? dy/d : ay
    const light = e.kind !== 'brute' && e.kind !== 'boss' && e.breed !== 'king'
    let damage = p.damage
    switch (id) {
      case 'emberkite':
        if (d > r + body) continue
        if (form || d >= .5*r) damage *= 1.3
        break
      case 'hailwheel':
        if (d > r + body) continue
        if (light && (form || d <= .5*r)) {
          e.knockX += 5*ux; e.knockY += 5*uy
          if (form) e.held = Math.max(e.held,.45)
        }
        e.chill = Math.max(e.chill,.75 + .65*tech)
        if (echo && d <= .5*r) damage *= 1.35
        break
      case 'thornshot':
        if (d > r + body || (form ? Math.abs(forward) : forward) + body < cone*d) continue
        if (e.health < e.maxHealth*.5) damage *= 1.3
        break
      case 'voltlance':
        if (side > r + body || Math.abs(forward) > p.reach + body || (!form && forward < -body)) continue
        if (e === target && echo) damage *= 1.35
        break
      case 'firefault': {
        const k = Math.max(-half,Math.min(half,Math.round(forward/stride)))
        if ((forward-k*stride)**2 + side**2 > (r+body)**2) continue
        if (!k && echo) damage *= 1.4
        if (form && light) e.liftSpeed = Math.max(e.liftSpeed,4.7)
        break
      }
      case 'glacialrift':
        if (!(side <= r + body && Math.abs(forward) <= p.width + body) &&
            !(form && side <= p.width + body && Math.abs(forward) <= r + body)) continue
        e.chill = Math.max(e.chill,1.4 + .9*echo)
        break
      case 'briarwell':
        if (d > r + body) continue
        if (light) {
          if (d > .2) { e.knockX -= ux*(4+3*tech); e.knockY -= uy*(4+3*tech) }
          if (form) e.held = Math.max(e.held,.65)
        }
        if (echo) e.slowed = Math.max(e.slowed ?? 0,g.tick+60)
        break
      case 'twinfall': {
        const alt = Math.hypot(e.x-nx,e.y-ny)
        if (Math.min(d,alt) > r + body) continue
        if (form && Math.max(d,alt) <= r + body) damage *= 1.45
        if (alt < d) { d = alt; ux = alt ? (e.x-nx)/alt : ax; uy = alt ? (e.y-ny)/alt : ay }
        if (echo && d <= .5*r) damage *= 1.3
        break
      }
    }
    g.strike(e,damage,id,element,ux,uy)
  }
  return p.wait
}
