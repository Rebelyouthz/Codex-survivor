import * as THREE from 'three'
import { LANDING_RING } from './bestiary.ts'

/** Ground shapes a foe can announce. The numbers are read by the shader. */
export const OMEN = { arc: 0, disc: 1, line: 2, leap: 3, volley: 4 } as const
export type OmenShape = keyof typeof OMEN

const CAPACITY = 96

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
      uniforms: { clock: this.clock },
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

  begin(dt: number) {
    this.count = 0
    this.clock.value = (this.clock.value + dt) % 1000
  }

  /**
   * @param width half angle of an arc or a volley lane, radius of a disc, half width of a line or a leap
   * @param progress 0 when the warning appears, 1 when the blow lands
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
  ) {
    if (this.count === CAPACITY) return
    const i = this.count++ * 4
    this.place.array.set([x, z, dx, dz], i)
    this.shape.array.set([OMEN[shape], reach, width, progress], i)
    this.tint.array.set([color.r, color.g, color.b, strength], i)
  }

  finish() {
    const { mesh, count } = this
    mesh.visible = count > 0
    mesh.geometry.instanceCount = count
    if (!count) return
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
attribute vec4 aPlace;
attribute vec4 aShape;
attribute vec4 aTint;
varying vec2 vSpot;
flat varying vec4 vShape;
flat varying vec4 vTint;
void main() {
  float kind = aShape.x, reach = aShape.y, width = aShape.z;
  // The quad hugs the shape: x runs across the aim, y along it.
  float across = kind < .5 ? reach * sin(min(width, 1.5708)) : kind < 1.5 ? width : kind < 2.5 ? width : kind < 3.5 ? width * 1.7 : reach * sin(min(width * 2.5, 1.5708));
  float near = kind < .5 ? min(0., cos(width) * reach) : kind < 1.5 ? reach - width : 0.;
  float far = kind > .5 && kind < 1.5 ? reach + width : kind > 2.5 && kind < 3.5 ? reach + width * 1.7 : reach;
  float pad = .16;
  vSpot = vec2(position.x * (across + pad), mix(near - pad, far + pad, position.z * .5 + .5));
  vShape = aShape;
  vTint = aTint;
  vec2 along = aPlace.zw;
  vec2 ground = aPlace.xy + along * vSpot.y + vec2(-along.y, along.x) * vSpot.x;
  gl_Position = projectionMatrix * viewMatrix * vec4(ground.x, .045, ground.y, 1.);
}`

const fragmentShader = /* glsl */ `
uniform float clock;
varying vec2 vSpot;
flat varying vec4 vShape;
flat varying vec4 vTint;
float box(vec2 p, vec2 c, vec2 h, float r) {
  vec2 d = abs(p - c) - h + r;
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r;
}
void main() {
  float kind = vShape.x, reach = vShape.y, width = vShape.z, progress = vShape.w;
  vec2 p = vec2(abs(vSpot.x), vSpot.y);
  float d, run;
  if (kind < .5) {
    vec2 c = vec2(sin(width), cos(width));
    float l = length(p) - reach;
    float m = length(p - c * clamp(dot(p, c), 0., reach));
    d = max(l, m * sign(c.y * p.x - c.x * p.y));
    run = length(p) / reach;
  } else if (kind < 1.5) {
    float l = length(vSpot - vec2(0., reach));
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
  } else {
    float a = atan(vSpot.x, vSpot.y);
    a -= clamp(floor(a / width + .5), -2., 2.) * width;
    float l = length(vSpot);
    d = max(abs(sin(a)) * l - .1 - .02 * l, l - reach);
    run = l / reach;
  }
  float px = fwidth(d) + .004;
  float inside = 1. - smoothstep(-px, px, d);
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
