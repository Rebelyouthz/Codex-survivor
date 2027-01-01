import * as THREE from 'three'
import { LANDING_RING } from './bestiary.ts'

/** Ground shapes a foe can announce. The numbers are read by the shader. */
export const OMEN = { arc: 0, disc: 1, line: 2, leap: 3, volley: 4, ray: 5 } as const
export type OmenShape = keyof typeof OMEN

// Every one of the 256 foe slots can warn now. Leave the old 96 slots
// for traps, landing zones and cues, and room for a full boss volley.
const CAPACITY = 256 + 96 + 32

/**
 * Attack warnings painted on the ground. Every warning is one instanced quad, and the
 * shader draws its exact hit area: a crisp rim, a soft fill and a front that runs from
 * the attacker to the edge and arrives with the blow. One draw call for all of them.
 */
export class Omens {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>
  count = 0
  private readonly place = attribute(4)
  private readonly shape = attribute(4)
  private readonly tint = attribute(4)
  private readonly clock = { value: 0 }
  private readonly focus = { value: new THREE.Vector3() }
  private threats = 0

  constructor() {
    const geometry = new THREE.InstancedBufferGeometry()
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3),
    )
    // The vertex shader lays x to the right of the aim, which turns the quad over: wind it so that it faces up.
    geometry.setIndex([0, 1, 2, 0, 2, 3])
    geometry.setAttribute('aPlace', this.place)
    geometry.setAttribute('aShape', this.shape)
    geometry.setAttribute('aTint', this.tint)
    geometry.instanceCount = 0
    const material = new THREE.ShaderMaterial({
      uniforms: { clock: this.clock, focus: this.focus },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      toneMapped: false,
    })
    this.mesh = new THREE.Mesh(geometry, material)
    this.mesh.name = 'Attack warnings'
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 1
    this.mesh.visible = false
  }

  begin(dt: number, x = 0, z = 0) {
    this.focus.value.set(x, z, 0)
    this.threats = 0
    this.count = 0
    this.clock.value = (this.clock.value + dt) % 1000
  }

  /**
   * @param width half angle of an arc or a volley lane, radius of a disc, half width of a line or a leap
   * @param progress 0 when the warning appears, 1 when the blow lands
   * @param core Full-force radius on a centred disc, in metres.
   */
  add(
    shape: OmenShape,
    x: number,
    z: number,
    dx: number,
    dz: number,
    reach: number,
    width: number,
    progress: number,
    color: THREE.Color,
    strength = 1,
    hostile = false,
    core = 0,
  ) {
    if (this.count === CAPACITY) return
    const i = this.count++
    // Encode the warning style in the sign of strength. Keep the same
    // attribute footprint and avoid allocating three arrays per warning.
    if (hostile) this.threats++
    this.place.setXYZW(i, x, z, dx, dz)
    // A centred disc has zero reach. Its negative half encodes a hot centre
    // without an extra instance, texture or vertex attribute.
    const span = core > 0 && !reach && shape === 'disc' ? -core : reach
    this.shape.setXYZW(i, OMEN[shape], span, width, THREE.MathUtils.clamp(progress, 0, 1))
    this.tint.setXYZW(i, color.r, color.g, color.b, hostile ? -strength : strength)
  }

  finish() {
    const { mesh, count } = this
    mesh.visible = count > 0
    mesh.geometry.instanceCount = count
    if (!count) return
    this.focus.value.z = THREE.MathUtils.smoothstep(this.threats, 2, 10)
    for (const a of [this.place, this.shape, this.tint]) {
      a.clearUpdateRanges()
      a.addUpdateRange(0, count * 4)
      a.needsUpdate = true
    }
  }

  clear() {
    this.count = 0
    this.finish()
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}

function attribute(size: number) {
  const a = new THREE.InstancedBufferAttribute(new Float32Array(CAPACITY * size), size)
  a.setUsage(THREE.DynamicDrawUsage)
  return a
}

const vertexShader = /* glsl */ `
uniform vec3 focus;
attribute vec4 aPlace;
attribute vec4 aShape;
attribute vec4 aTint;
varying vec2 vSpot;
flat varying vec4 vShape;
flat varying vec4 vTint;
flat varying float vPriority;
void main() {
  float kind = aShape.x, reach = max(0., aShape.y), width = aShape.z;
  // The quad hugs the shape: x runs across the aim, y along it.
  float landing = width * ${LANDING_RING.toFixed(2)};
  float across = kind < .5 ? reach * sin(min(width, 1.5708)) : kind < 2.5 ? width : kind < 3.5 ? landing : kind < 4.5 ? reach * sin(min(width * 2.5, 1.5708)) + .16 : width;
  float near = kind < .5 ? min(0., cos(width) * reach) : kind < 1.5 ? reach - width : 0.;
  float far = kind > .5 && kind < 1.5 ? reach + width : kind > 2.5 && kind < 3.5 ? reach + landing : reach;
  if (kind > 2.5 && kind < 3.5) near = min(0., reach - landing);
  float pad = .16;
  vSpot = vec2(position.x * (across + pad), mix(near - pad, far + pad, position.z * .5 + .5));
  vShape = aShape;
  vTint = aTint;
  vec2 along = aPlace.zw;
  // Measure distance to the entire footprint, not to the enemy. A long
  // charge from off screen crossing the player must retain its contrast.
  vec2 toHero = focus.xy - aPlace.xy;
  vec2 local = vec2(dot(toHero, vec2(-along.y, along.x)), dot(toHero, along));
  vec2 outside = local - clamp(local, vec2(-across, near), vec2(across, far));
  vPriority = 1. - smoothstep(.5, 3.5, length(outside)) * (.35 + .65 * focus.z);
  vec2 ground = aPlace.xy + along * vSpot.y + vec2(-along.y, along.x) * vSpot.x;
  gl_Position = projectionMatrix * viewMatrix * vec4(ground.x, .045, ground.y, 1.);
}`

const fragmentShader = /* glsl */ `
uniform float clock;
varying vec2 vSpot;
flat varying vec4 vShape;
flat varying vec4 vTint;
flat varying float vPriority;
float box(vec2 p, vec2 c, vec2 h, float r) {
  vec2 d = abs(p - c) - h + r;
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r;
}
void main() {
  float kind = vShape.x, reach = vShape.y, width = vShape.z, progress = vShape.w;
  vec2 p = vec2(abs(vSpot.x), vSpot.y);
  float d, run, marker = 1.;
  if (kind < .5) {
    vec2 c = vec2(sin(width), cos(width));
    float l = length(p) - reach;
    float m = length(p - c * clamp(dot(p, c), 0., reach));
    d = max(l, m * sign(c.y * p.x - c.x * p.y));
    run = length(p) / reach;
  } else if (kind < 1.5) {
    float l = length(vSpot - vec2(0., max(0., reach)));
    d = l - width;
    run = l / width;
  } else if (kind < 2.5) {
    d = box(vSpot, vec2(0., reach * .5), vec2(width, reach * .5), .06);
    run = vSpot.y / reach;
  } else if (kind < 3.5) {
    // A lane that ends in the landing ring.
    float l = length(vSpot - vec2(0., reach));
    d = min(box(vSpot, vec2(0., reach * .5), vec2(width, reach * .5), .06), l - width * ${LANDING_RING.toFixed(2)});
    run = vSpot.y / (reach + width * ${LANDING_RING.toFixed(2)});
  } else if (kind < 4.5) {
    float a = atan(vSpot.x, vSpot.y);
    a -= clamp(floor(a / width + .5), -2., 2.) * width;
    float l = length(vSpot);
    // The five projectiles keep their collision radius throughout flight.
    d = max(abs(sin(a)) * l - .16, l - reach);
    run = l / reach;
  } else {
    // A small travelling barb keeps the boss's inward and outward
    // spokes distinguishable even with no colour or glow.
    marker = max(abs(progress*reach - p.y - p.x*1.6) - .028, p.x - .105);
    d = max(min(p.x, marker), max(-p.y, p.y-reach));
    run = vSpot.y / reach;
  }
  float px = fwidth(d) + .004;
  float inside = 1. - smoothstep(-px, px, d);
  if (vTint.a < 0.) {
    // Silhouette + a narrow advancing crest. There is no travelling
    // stripe texture and no additive glow. The charcoal outer edge
    // keeps the outline legible against snow and on bright stone.
    bool ray = kind > 4.5;
    float urgency = smoothstep(.65, 1., progress);
    float lineWidth = max(.018, .47 * px) * (1. + .28 * urgency);
    float distanceToEdge = abs(d);
    float rim = 1. - smoothstep(lineWidth*.35, lineWidth + px*.68, distanceToEdge);
    float edge = 1. - smoothstep(lineWidth, lineWidth + px*1.65, distanceToEdge);
    float span = kind > .5 && kind < 1.5 ? width : reach;
    float frontWidth = max(fwidth(run), .042 / max(.8, span));
    float crest = 1. - smoothstep(frontWidth*.32, frontWidth*1.45, abs(run - progress));
    if (ray) crest = 1. - smoothstep(0., px, marker);
    float face = ray ? rim : inside;
    float wash = ray ? 0. : (.033 + .037*urgency)*vPriority;
    float stroke = ray ? .50 + .28*urgency : .72 + .23*urgency;
    float ink = max(rim*stroke, face*(wash + crest*.68));
    float contrast = (1. - smoothstep(frontWidth*.8, frontWidth*2.35, abs(run-progress))) * inside;
    float alpha = max(max(ink, edge*.54), contrast*.38);
    float weight = -vTint.a * (.56 + .44*vPriority) * (.48 + .52*smoothstep(0., .1, progress));
    vec3 ivory = vec3(1., .91, .71);
    vec3 paint = mix(vTint.rgb, ivory, max(crest * .76, .38 * urgency * rim));
    if (reach < 0.) {
      // Same smooth falloff as the hammer. Two etched chevrons point
      // across the swing even when the colour difference is lost.
      float hot = 1. - smoothstep(-reach, width, d + width);
      float notch = abs(p.x + abs(p.y)*.65 + reach - .12);
      float cut = 1. - smoothstep(.024, .024 + px, max(notch, abs(p.y) - .36));
      ink = max(ink, max(cut*.94, hot*(.16 + urgency*.09)));
      alpha = max(alpha, max(ink, hot*.39));
      paint = mix(paint, mix(vec3(1.,.51,.13), ivory, cut), hot);
    }
    if (alpha*weight < .008) discard;
    gl_FragColor = vec4(paint, 1.);
    #include <colorspace_fragment>
    gl_FragColor = vec4(gl_FragColor.rgb * (ink * weight), alpha * weight);
    return;
  }
  float rim = 1. - smoothstep(.02, .02 + px * 1.6, abs(d + .035));
  float glow = exp(-abs(d + .035) * 15.) * .4;
  // The front reaches the rim exactly when the blow lands.
  float gone = run - progress;
  // On a long road it stays a wave a pace deep.
  float front = exp(-gone * gone * 190. * max(1., reach * reach * .04));
  float filled = 1. - smoothstep(-.01, .03, gone);
  float stripes = .5 + .5 * sin((vSpot.x + vSpot.y) * 15. - clock * 5.);
  float urgent = smoothstep(.72, 1., progress);
  float fade = kind > 3.5 ? 1. - run * .7 : 1.;
  float appear = smoothstep(0., .12, progress);
  float body = inside * (.1 + .17 * filled + .05 * stripes * filled + .4 * front) * fade;
  float line = (rim * .92 + glow * inside) * (.72 + .28 * urgent) * fade;
  float alpha = clamp((body + line) * appear * vTint.a, 0., 1.);
  if (alpha < .004) discard;
  vec3 hot = mix(vTint.rgb, vec3(1., .93, .82), clamp(front * inside * .5 + urgent * .4 * rim, 0., .75));
  gl_FragColor = vec4(hot, 1.);
  #include <colorspace_fragment>
  // Mostly paint, partly light, so it stays legible on snow and in the dark.
  gl_FragColor = vec4(gl_FragColor.rgb * alpha, alpha * .62);
}`
