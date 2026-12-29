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
    case 'razorwing':
      return {...base, damage:(15 + 3.5*n)*scale, wait:155 - Math.round(8*n),
        radius:(2.05 + .19*n + .62*sig)*spread, reach:8 + 2*tech, width:.26, count:form ? 3 : 2}
    case 'soulfang':
      return {...base, damage:(17 + 3.8*n)*scale, wait:195 - Math.round(9*n) - 18*echo,
        radius:(6.3 + .38*n + 1.6*tech)*spread, count:2 + Number(n >= 5) + sig}
    case 'tidefork':
      return {...base, damage:(15 + 4.2*n)*scale, wait:159 - Math.round(8*n),
        radius:(.29 + .04*n)*spread, reach:6 + .35*n + 2*tech, count:3 + 2*sig}
    case 'voidloom':
      return {...base, damage:(15 + 3.8*n)*scale, wait:208 - Math.round(10*n),
        radius:(4.2 + .27*n + 1.4*tech)*spread, reach:8, count:3 + Number(n >= 4) + sig}
    case 'cindercoil':
      return {...base, damage:(23 + 5.3*n)*scale, wait:183 - Math.round(10*n),
        radius:(2.28 + .23*n + .72*sig)*spread, reach:9, width:.44 + .26*tech, count:form ? 2 : 1}
    case 'bloodmill':
      return {...base, damage:(24 + 5.5*n)*scale, wait:181 - Math.round(10*n),
        radius:(2.15 + .22*n)*spread, reach:7 + 2*tech, width:.43 + .32*sig}
    case 'redtithe':
      return {...base, damage:(18 + 4.2*n)*scale, wait:220 - Math.round(11*n),
        radius:(2.4 + .22*n + tech)*spread, reach:9, count:3 + sig}
    case 'floodgate':
      return {...base, damage:(21 + 5*n)*scale, wait:213 - Math.round(11*n),
        radius:(1.68 + .21*n + .75*sig)*spread, reach:6 + .26*n + 1.8*tech}
    case 'nightveil':
      return {...base, damage:(22 + 5.3*n)*scale, wait:217 - Math.round(10*n) - 24*echo,
        radius:(2.2 + .22*n + .8*sig)*spread, reach:8 + 2.5*tech}
    case 'blightpool':
      return {...base, damage:(17 + 4.6*n)*scale, wait:200 - Math.round(10*n),
        radius:(.89 + .12*n + .3*sig)*spread, reach:8, count:4 + 2*tech}
  }
}

type Target = 'near' | 'far' | 'weak' | 'strong'
// Petals use the same local centres for the rendered blooms and every
// collision query. The two fixed patterns never need per-enemy trig.
const bloom = (count: number) => Array.from({length:count}, (_, k) => {
  const a = 2*Math.PI*k/count
  return {x:Math.cos(a), y:Math.sin(a)}
})
const trefoil = bloom(3), cinquefoil = bloom(5)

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
    : id === 'voltlance' || id === 'thunderhead' || id === 'soulfang' || id === 'nightveil' ? 'strong'
    : id === 'gravechoir' || id === 'redtithe' ? 'weak' : 'near'
  const reach = id === 'hailwheel' || id === 'thornshot' || id === 'gravechoir' || id === 'soulfang' ? r : p.reach
  const target = select(g,x,y,reach,mode)
  if (!target) return 0
  if (id === 'soulfang' || id === 'redtithe' || id === 'voidloom') {
    // Resolve the links before dealing damage. Life drain depends on actual
    // health lost, so each victim may pay once, even when a previous hit kills.
    const altar = id === 'redtithe', loom = id === 'voidloom'
    const victims = [target]
    const tx = target.x, ty = target.y
    for (let i=1; i<p.count; i++) {
      const prev = victims[i-1]
      const next = select(g,loom ? prev.x : altar ? tx : x,loom ? prev.y : altar ? ty : y,
        r,altar ? 'near' : 'strong',victims)
      if (!next) break
      victims.push(next)
    }
    if (altar) g.sign(id,tx,ty,r,0,0,element,true)
    let ox = x, oy = y
    for (let i=0; i<victims.length && g.live; i++) {
      const e = victims[i]
      if (!e.active) continue
      const vx = e.x-ox, vy = e.y-oy, d = Math.hypot(vx,vy)
      const ux = d ? vx/d : 1, uy = d ? vy/d : 0
      g.sign(id,e.x,e.y,d,ux,uy,element,!altar && !i)
      let damage = p.damage
      if (loom) {
        ox = e.x
        oy = e.y
        if (echo && i === victims.length-1) damage *= 1.45
        if (form && e.kind !== 'brute' && e.kind !== 'boss' && e.breed !== 'king') e.held = Math.max(e.held,.45)
      } else if (altar) {
        if (!i && echo) damage *= 1.4
        if (form) e.slowed = Math.max(e.slowed ?? 0,g.tick+75)
      } else if (form && victims.length === 1) damage *= 1.55
      g.strike(e,damage,id,element,ux,uy)
    }
    return p.wait
  }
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
  const centred = id === 'hailwheel' || id === 'thornshot' || id === 'voltlance' || id === 'tidefork' || id === 'floodgate'
  // The saw's near edge passes exactly through the acquired target.
  const offset = id === 'bloodmill' ? r : 0
  const cx = centred ? x : tx + ax*offset, cy = centred ? y : ty + ay*offset
  const stride = id === 'tidefork' ? .63 + 1.45*r : id === 'blightpool' ? 1.46*r : 1.65*r
  const petals = p.count === 6 ? cinquefoil : trefoil
  const half = Math.floor(p.count/2)
  const cone = Math.cos(p.width*Math.PI/360)
  if (id === 'razorwing') {
    const h = Math.SQRT1_2
    g.sign(id,cx,cy,r,(ax-ay)*h,(ay+ax)*h,element,true,p.width)
    g.sign(id,cx,cy,r,(ax+ay)*h,(ay-ax)*h,element,false,p.width)
    if (form) g.sign(id,cx,cy,r,-ay,ax,element,false,p.width)
  } else if (id === 'tidefork') {
    for (let k=-half; k<=half; k++) g.sign(id,x-ay*stride*k,y+ax*stride*k,p.reach,ax,ay,element,!k,r)
  } else if (id === 'floodgate') {
    g.sign(id,x,y,p.reach,ax,ay,element,true,r)
  } else if (id === 'cindercoil') {
    g.sign(id,cx,cy,r,ax,ay,element,true,p.width)
    if (form) g.sign(id,cx,cy,r,-ax,-ay,element,false,p.width)
  } else if (id === 'blightpool') {
    g.sign(id,cx,cy,r,ax,ay,element,true)
    for (const petal of petals) {
      const u = petal.x*stride, v = petal.y*stride
      g.sign(id,cx+ax*u-ay*v,cy+ay*u+ax*v,r,ax,ay,element,false)
    }
  } else if (id === 'firefault') {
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
    const dx=e.x-cx, dy=e.y-cy, body=e.radius, born=e.generation
    const forward=dx*ax+dy*ay, across=dy*ax-dx*ay, side=Math.abs(across)
    let d = Math.hypot(dx,dy), ux = d ? dx/d : ax, uy = d ? dy/d : ay
    const light = e.kind !== 'brute' && e.kind !== 'boss' && e.breed !== 'king'
    let damage = p.damage
    switch (id) {
      case 'razorwing': {
        const one = Math.abs(forward+across)*Math.SQRT1_2, two = Math.abs(forward-across)*Math.SQRT1_2
        const a = one <= r+body && two <= p.width+body
        const b = two <= r+body && one <= p.width+body
        const c = form && side <= r+body && Math.abs(forward) <= p.width+body
        if (echo && a && b) damage *= 1.35
        // Blades and jets are distinct contacts. Never continue into a
        // recycled slot if the preceding strike killed its occupant.
        const h = Math.SQRT1_2
        if (a) g.strike(e,damage,id,element,(ax-ay)*h,(ay+ax)*h)
        if (b && g.live && e.active && e.generation === born)
          g.strike(e,damage*(a ? .45 : 1),id,element,(ax+ay)*h,(ay-ax)*h)
        if (c && g.live && e.active && e.generation === born)
          g.strike(e,damage*(a && b ? .35 : a || b ? .45 : 1),id,element,-ay,ax)
        continue
      }
      case 'tidefork':
      case 'floodgate': {
        if (forward < -body || forward > p.reach+body) continue
        const fork = id === 'tidefork'
        const lane = fork ? Math.min(half,Math.round(side/stride)) : 0
        if (Math.abs(side-lane*stride) > r+body) continue
        if (light) {
          const force = (fork ? 3.3 : 5.8) + echo*3
          e.knockX += ax*force
          e.knockY += ay*force
        }
        if (fork) {
          let hit = false
          for (let k=0; k<p.count && e.active && e.generation === born && g.live; k++) {
            const jet = (k % 2 ? 1 : -1) * Math.ceil(k/2)
            if (Math.abs(across-jet*stride) > r+body) continue
            g.strike(e,damage*(hit ? .35 : form && !jet ? 1.4 : 1),id,element,ax,ay)
            hit = true
          }
          continue
        }
        if (form && forward >= p.reach*2/3) damage *= 1.35
        ux = ax
        uy = ay
        break
      }
      case 'cindercoil': {
        // A single Archimedean turn. Its head and tail are round caps, so
        // the eye and the very end still hit on either side of the wrap.
        const band = p.width + body
        if (d > r + band) continue
        const turn = Math.atan2(across, forward)/(2*Math.PI)
        const trail = r*(turn < 0 ? 1+turn : turn)
        const a = d <= band || Math.abs(d-trail) <= band || (forward-r)**2+side**2 <= band*band
        const b = form && (d <= band || Math.abs(d-r*(turn+.5)) <= band || (forward+r)**2+side**2 <= band*band)
        if (echo && d >= r*.5) damage *= 1.35
        if (a) g.strike(e,damage,id,element,ux,uy)
        if (b && g.live && e.active && e.generation === born)
          g.strike(e,damage*(a ? .5 : 1),id,element,-ux,-uy)
        continue
      }
      case 'bloodmill':
        if (d > r + body + p.width) continue
        if (d < r - body - p.width) {
          if (!form) continue
          damage *= .6
        }
        if (echo && e.health < e.maxHealth*.5) damage *= 1.35
        { const u = ux; ux = -uy; uy = u }
        break
      case 'nightveil':
        if (d > r+body) continue
        if (d <= r*.5) {
          if (form) damage *= 1.5
          e.slowed = Math.max(e.slowed ?? 0,g.tick+48)
        } else if (light) {
          e.knockX += ux*4
          e.knockY += uy*4
        }
        break
      case 'blightpool': {
        if (d > stride+r+body) continue
        const edge = (r+body)**2
        let hits = Number(d <= r+body)
        for (let k=0; k<petals.length && hits < (form ? 2 : 1); k++) {
          if ((forward-petals[k].x*stride)**2 + (across-petals[k].y*stride)**2 <= edge) hits++
        }
        if (!hits) continue
        if (hits > 1) damage *= 1.35
        if (echo) e.slowed = Math.max(e.slowed ?? 0,g.tick+54)
        break
      }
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
