import * as T from 'three'
import { waveHalfWidth, type RingDuel } from './ringbreaker.ts'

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
  readonly mesh = new T.Mesh(
    bands(),
    new T.ShaderMaterial({
      uniforms: { mark: { value: this.mark }, guide: { value: this.guide } },
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      vertexShader: `
        uniform vec4 mark;
        uniform vec4 guide;
        varying vec2 at;
        varying float secondary;
        void main() {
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
        varying vec2 at;
        varying float secondary;
        void main() {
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
  }

  sync(d: RingDuel) {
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
