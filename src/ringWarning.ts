import * as T from 'three'
import type { RingFault } from './ringFault.ts'
import { waveHalfWidth, type RingDuel } from './ringbreaker.ts'

/** Project the standing pillar onto the floor along the camera rays. Clear
 * the entire stone if its silhouette would cover the lane or moving crest. */
export function blocksSurge(f: RingFault, p: { x: number; y: number }, eye: T.Vector3) {
  const projection = 3.2 / Math.max(1, eye.y - 3.2)
  const pad = .86 * (1 + projection)
  const x = (p.x - eye.x) * projection, y = (p.y - eye.z) * projection
  const near = f.along(p), far = near + x * f.dx + y * f.dy
  if (Math.max(near, far) < -f.halfDepth - pad || Math.min(near, far) > f.length + f.halfDepth + pad) return false
  const base = (p.x - f.x) * f.dy - (p.y - f.y) * f.dx
  const top = base + x * f.dy - y * f.dx
  return Math.min(base, top) < f.halfWidth + pad && Math.max(base, top) > -f.halfWidth - pad
}

// Independent bands in one draw. Skip the connecting triangles so there
// is no overdraw across the gap between the safe zone and the moving crest.
const spokes = 96
function bands() {
  const ring = new T.RingGeometry(0.5, 1, spokes, 3)
  const triangles = ring.index!.array
  const strip = triangles.length / 3
  ring.setIndex([...triangles.slice(0, strip), ...triangles.slice(2 * strip)])
  return ring
}

/** One pass for impact, moving collision strip and optional return tell. */
export class RingWarning {
  // Centre radius, outer extent, time to impact (-1 after impact), amber intensity.
  private readonly mark = new T.Vector4()
  // Secondary centre radius, half-width, recall flag, final dodge window.
  private readonly guide = new T.Vector4()
  // Half-length, half-width, crest position and half-depth in lane space.
  private readonly lane = new T.Vector4()
  private readonly ribbon = new T.PlaneGeometry(2, 2)
  private readonly circle = bands()
  readonly mesh = new T.Mesh<T.BufferGeometry, T.ShaderMaterial>(
    this.circle,
    new T.ShaderMaterial({
      uniforms: { mark: { value: this.mark }, guide: { value: this.guide }, lane: { value: this.lane } },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      vertexShader: `
        uniform vec4 mark;
        uniform vec4 guide;
        uniform vec4 lane;
        varying vec2 at;
        varying float secondary;
        void main() {
          if (lane.x > 0.) {
            at = position.xy * lane.xy;
            secondary = 0.;
            vec4 eye = modelViewMatrix * vec4(position.xy, 0., 1.);
            eye.xyz *= 1. - .42 / max(1., -eye.z);
            gl_Position = projectionMatrix * eye;
            return;
          }
          float inner = mark.z < 0. ? 2. * mark.x - mark.y : 0.;
          float r = length(position.xy);
          secondary = step(.75, r);
          float distanceToCentre = secondary > .5
            ? guide.x + (r < .92 ? -guide.y : guide.y)
            : (r < .58 ? inner : mark.y);
          at = position.xy * distanceToCentre / r;
          vec4 eye = modelViewMatrix * vec4(at / max(mark.y,guide.x+guide.y), 0., 1.);
          // Lift in depth only. The stair treads otherwise break up the
          // warning, but the centre must stay exactly on the locked mark.
          eye.xyz *= 1. - .31 / max(1., -eye.z);
          gl_Position = projectionMatrix * eye;
        }`,
      fragmentShader: `
        uniform vec4 mark;
        uniform vec4 guide;
        uniform vec4 lane;
        varying vec2 at;
        varying float secondary;
        void main() {
          if (lane.x > 0.) {
            // Bronze rails mark the full footprint. Paired arrowheads count
            // down at the seam. The white-hot front alone can make contact.
            vec2 inset = lane.xy - abs(at);
            float edge = min(inset.x, inset.y);
            float px = max(.012, fwidth(edge));
            float rail = 1. - smoothstep(.028,.044 + px,abs(edge - .058));
            float arrow = abs(fract((at.x + .64*abs(at.y))*.68 + max(0.,mark.z)*1.5) - .5);
            float chevron = (1. - smoothstep(.025,.051 + px,arrow)) * smoothstep(.12,.42,inset.y);
            float tick = 1. - smoothstep(.017,.036 + px,abs(abs(at.y) - lane.y * max(0.,mark.z)));
            float travel = at.x - lane.z;
            float surge = mark.z < 0. ? 1. - smoothstep(lane.w - .07,lane.w,abs(travel)) : 0.;
            float live = mark.z < 0. ? smoothstep(-lane.w-.08,-lane.w,travel) : 1.;
            vec3 gold = mix(vec3(.8,.29,.044),vec3(1.,.79,.32),max(rail,chevron));
            vec3 hue = mix(gold,vec3(1.,.97,.78),max(surge,.55*tick));
            float ink = max(.095 + .39*chevron + .23*tick, max(.92*rail,.73*surge));
            gl_FragColor = vec4(hue, live*ink);
            #include <colorspace_fragment>
            return;
          }
          float r = length(at);
          float px = max(.01, fwidth(r));
          float edge = r - mark.x;
          vec3 amber = vec3(1.,.51,.072);
          vec3 white = vec3(1.,.91,.54);
          // Fold the circle into 30-degree sectors. Keep distances in
          // metres, so the teeth stay legible as a wave crosses the arena.
          vec2 dir = abs(at);
          float u = min(dir.x,dir.y);
          float flank = min(u,abs(.5 * max(dir.x,dir.y) - .8660254 * u));
          vec4 ink;
          if (secondary > .5) {
            float arc = r - guide.x;
            if (mark.z >= 0.) {
              // Cyan arrowheads face the centre before the throw lands.
              float tip = abs(arc + .34 - flank * 1.18);
              float tick = (1. - smoothstep(.042,.042 + px,tip)) *
                (1. - smoothstep(.19,.28,flank));
              float rim = 1. - smoothstep(.027,.027 + px,abs(arc));
              ink = vec4(vec3(.16,.76,1.),max(tick,.64*rim));
            } else {
              float nick = max(0., .115 - flank);
              float rim = 1. - smoothstep(.026,.026 + px,abs(arc + nick));
              ink = vec4(vec3(.17,1.,.56), .85 * rim + .15 * (1. - abs(arc) / guide.y));
            }
          } else if (mark.z < 0.) {
            if (guide.z > .5) {
              amber = vec3(.13,.63,1.);
              white = vec3(.78,1.,1.);
            }
            float k = abs(edge) / (mark.y - mark.x);
            // The crest itself points in the direction of travel. Both
            // dark borders stay pinned to the simulation's collision band.
            float tooth = max(0., .19 - flank) * (1. - 2. * guide.z);
            float ridge = 1. - smoothstep(.025,.081 + px,abs(edge - tooth));
            float fringe = smoothstep(.64,.99,k);
            ink = vec4(mix(mix(amber, white, ridge), vec3(.07,.025,.004), fringe),
              mark.w * (.35 + .62 * ridge + .23 * fringe));
          } else {
            // A single, unbroken boundary. A dozen brass ticks count
            // down inside it without drawing a second, false hit radius.
            float width = .033 + .024 * guide.w;
            float rim = abs(edge + width);
            float stroke = 1. - smoothstep(width,width + px,rim);
            float outline = 1. - smoothstep(width + px,width + 2. * px,rim);
            float timer = abs(r - mark.x * mark.z);
            float tick = 1. - smoothstep(.037,.037 + px,timer + .25 * flank);
            // Six amber teeth point out of the crater if an aftershock is
            // coming. Keep their direction distinct from the shrinking timer.
            float side = min(dir.x, abs(.5 * dir.x - .8660254 * dir.y));
            float tooth = abs(edge - .4 + .84 * side);
            float echo = (1. - smoothstep(.033,.033 + px,tooth)) *
              (1. - smoothstep(.17,.24,side)) * mark.w;
            vec3 copper = mix(vec3(.026,.008,.004), vec3(1.,.26,.051) + guide.w * vec3(0.,.39,.14), stroke);
            float wash = (.07 + .115 * (1. - mark.z) + .11 * guide.w) * (1. - step(0.,edge));
            vec3 hue = mix(vec3(.56,.054,.009), copper, outline);
            ink = vec4(mix(mix(hue, white, tick), amber, echo),
              max(max(wash, .95 * outline), max(.9 * tick,.95 * echo)));
          }
          gl_FragColor = ink;
          #include <colorspace_fragment>
        }`,
    }),
  )

  constructor() {
    this.mesh.name = 'Ringbreaker · fault line'
    this.mesh.rotation.x = -Math.PI / 2
    this.mesh.renderOrder = 4
    this.mesh.visible = false
    // Both shapes borrow the same material and are never drawn together.
    this.mesh.material.addEventListener('dispose', () => {
      if (this.mesh.geometry !== this.ribbon) this.ribbon.dispose()
      if (this.mesh.geometry !== this.circle) this.circle.dispose()
    })
  }

  sync(d: RingDuel) {
    if (d.mode === 'fault') {
      const { fault, age } = d
      this.mesh.visible = age <= fault.end && !fault.contact
      if (!this.mesh.visible) return
      const mid = fault.length * .5
      this.lane.set(mid + fault.halfDepth, fault.halfWidth, fault.front(age) - mid, fault.halfDepth)
      this.mark.z = age < fault.release ? 1 - age / fault.release : -1
      this.mesh.geometry = this.ribbon
      this.mesh.position.set(fault.x + mid * fault.dx, .115, fault.y + mid * fault.dy)
      this.mesh.rotation.set(-Math.PI / 2, -Math.atan2(fault.dy, fault.dx), 0, 'YXZ')
      this.mesh.scale.set(this.lane.x, this.lane.y, 1)
      return
    }
    if (this.mesh.geometry !== this.circle) {
      this.lane.set(0, 0, 0, 0)
      this.mesh.geometry = this.circle
      this.mesh.rotation.set(-Math.PI / 2, 0, 0)
    }
    const swing = d.mode === 'hurl' || d.mode === 'smash'
    const wave = d.wave
    this.mesh.visible = swing || !!wave || (d.mode === 'rest' && d.aftershock && d.age < 11)
    if (!this.mesh.visible) return
    const radius = swing ? d.radius : wave || d.waveOrigin
    const echo = d.aftershock && !d.recalling
    const extra = swing ? (echo ? waveHalfWidth + 0.2 : 0.16) : waveHalfWidth
    const intensity = swing ? Number(echo) : wave ? 1 : 0.34 + 0.66 * d.age / 11
    this.mark.set(radius, radius + extra, swing ? 1 - d.age / d.windup : -1, intensity)
    const guide = swing && d.recalling ? d.waveOrigin : d.captureRadius
    // Match the HUD's final 18-tick dodge cue and skip the inactive strip.
    const dodge = swing ? T.MathUtils.smoothstep(d.age - d.windup, -18, -3) : 0
    this.guide.set(guide, guide ? swing ? 0.46 : 0.15 : 0, Number(d.recalling), dodge)
    this.mesh.geometry.setDrawRange(0, spokes * (guide ? 12 : 6))
    this.mesh.position.set(d.aim.x, 0.115, d.aim.y)
    this.mesh.scale.setScalar(Math.max(radius + extra, guide + this.guide.y))
  }
}
