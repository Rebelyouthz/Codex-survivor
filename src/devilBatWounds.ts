import type { CombatEvent } from './combat.ts'
import type { ContactMotion } from './contactMotion.ts'
import { responseIndex } from './impactMotion.ts'

// One persistent opening per membrane. Pack each into two unsigned shorts:
// bind X and Z in 1/64 m, then radius in 1/384 m, shear (5 bits) and kind.
// Both colour and depth read this same word, even on a tumbling wing.
const puncture=1, broadhead=2, slice=3, pellets=4, scorch=5, fracture=6

export function wingMark(e: CombatEvent, hit: ContactMotion, old: number) {
  if (e.lingering || e.zone !== 'arm' || e.source === 'round-arc' || hit.transfer <= 0) return old
  const blade = hit.load === 'edge'
  const shot = hit.load === 'scatter'
  const arrow = hit.load === 'shaft'
  const burn = hit.reflex === 'heat'
  const frozen = hit.reflex === 'cold'
  if (!(blade || shot || arrow || hit.load === 'bullet' || burn || frozen)) return old
  // A Firestorm ring carries an edge for hit placement, but burns the web.
  // Shot and broadheads retain their profiles when infused.
  const kind = shot ? pellets : arrow ? broadhead : burn ? scorch : frozen ? fracture : blade ? slice : puncture
  // The three swept wing contacts are .34, .62, .90. Keep the point in
  // the web between the fingers, including the notch behind the wrist.
  const along = Math.max(.19,Math.min(.94,e.limbPoint ?? .5))
  const distal = Math.max(0, Math.min(1, (along-.58)/.32))
  const x = Math.round((.69 + 2.08*along)*64)
  const z = 128 + Math.round((-.18 + .37*distal + .027*(responseIndex(e)-2))*64)
  const base = blade ? .24 : shot ? .32 : arrow ? .205 :
    e.weapon === 'railgun' || e.weapon === 'keelbolt' || e.weapon === 'machineGun' ? .192 :
      e.weapon === 'smg' || e.weapon === 'hornetgun' ? .115 : .15
  const force = hit.transfer*(e.openedPayload ? 1.15 : 1)*(e.primed ? 1.11 : 1)
  const size = Math.max(1,Math.min(192,Math.round(384 * base * force * (1+.25*hit.cluster))))
  const slope = Math.round(15.5 + 15.5 * (hit.across*hit.side*.69 + hit.along*.31))
  const mark = (x<<24) | (z<<16) | (size<<8) | (slope<<3) | kind
  if (!old) return mark
  const dx = (old>>>24)-x, dz = ((old>>>16)&255)-z
  const radius = (old>>>8)&255
  // Transfer area, never diameter, into a nearby hole. A distant graze
  // cannot make the most prominent damage vanish or jump up the wing.
  if (dx*dx + dz*dz > 112) return size>radius ? mark : old
  const grew = Math.min(192,Math.round(Math.sqrt(radius*radius+size*size*.61)))
  return (old & 0xffff0000) | (grew<<8) | ((size>radius ? mark : old)&255)
}

export const webVertex = /* glsl */ `
#ifdef WEB_DAMAGE
  vTear = vec3(0.);
  if (skin.x == 1.) {
    vec2 wound = position.x < 0. ? membrane.xy : membrane.zw;
    if (wound.y > 0.) {
      vec2 centre = vec2(floor(wound.x/256.),mod(wound.x,256.)-128.)/64.;
      vec2 d = vec2(abs(position.x),position.z)-centre;
      float angle = floor(mod(wound.y,256.)/8.)/15.5-1.;
      d.y -= d.x*angle;
      vTear = vec3(d*(384./floor(wound.y/256.)),mod(wound.y,8.));
    }
  }
#endif
`

// A cross-grain slit, a tapered cut along the stroke, or the irregular
// cluster left by shot. No atlas, extra noise fetch or second draw.
export const webCut = /* glsl */ `
#ifdef WEB_DAMAGE
  float lip = 0.;
  float tear = floor(vTear.z+.5);
  if (tear > .5) {
    vec2 q = vTear.xy;
    if (max(abs(q.x),abs(q.y)) < 2.1) {
      float dist = length(q);
      if (tear == 2.) dist = abs(q.x)*.69 + abs(q.y)*1.76;
      else if (tear == 3.) dist = .53*abs(q.x) + 3.4*abs(q.y + .09*q.x*q.x);
      else if (tear == 4.) {
        vec2 l = q+vec2(.65,.39), r = q-vec2(.77,.24), t = q-vec2(.1,.79);
        dist = min(dist*1.72,sqrt(min(dot(l,l)*8.,min(dot(r,r)*12.,dot(t,t)*17.))));
      } else if (tear == 5.) {
        // Uneven, scalloped scorch front.
        dist += .34*abs(fract(q.x*1.1-q.y*.61)-.5) - .16;
      } else if (tear == 6.) {
        // Angular core with two narrow travelling splits along the grain.
        vec2 a = abs(q);
        dist = min(max(a.x,a.y)+.4*min(a.x,a.y),
          min(.51*a.x+3.1*abs(q.y-.49*q.x),.65*a.y+4.*abs(q.x+.34*q.y)));
      }
      dist += .18*abs(fract(q.x*1.63+q.y*2.7)-.5);
      if (dist < .73) discard;
      lip = 1.-smoothstep(.75,1.15,dist);
    }
  }
#endif
`
