import * as T from 'three'
import { SUN_FOOT } from './sunGuard.ts'

// Preserve the local frame used by the staff, the impact sparks and the
// collision checks. Only the renderer combines simultaneous attacks.
export class SunMark extends T.Object3D {
  readonly tint = new T.Color()
  readonly source = new T.Vector2(0, 1)
  eye = 0
  padding = SUN_FOOT
  phase = 0
  remaining = 0

  constructor() {
    super()
    this.visible = false
    this.rotation.set(-Math.PI / 2, 0, 0, 'YXZ')
  }

  arm(color: number, eye = 0, padding = SUN_FOOT) {
    this.tint.setHex(color)
    this.eye = eye
    this.padding = padding
    this.phase = this.remaining = 0
    this.source.set(0, 1)
    this.visible = true
  }

  // Ibis leads Liv and turns the ellipse across her path. Start the
  // countdown on the side where the spell comes from, even on a diagonal.
  aimFrom(caster: T.Vector3) {
    const dx = caster.x - this.position.x, dz = caster.z - this.position.z
    if (dx * dx + dz * dz < .0001) return
    const c = Math.cos(this.rotation.y), s = Math.sin(this.rotation.y)
    this.source.set(
      (c * dx - s * dz) / (this.scale.x + this.padding),
      (-s * dx - c * dz) / (this.scale.y + this.padding),
    ).normalize()
  }

  advance(fraction: number, duration: number) {
    this.phase = T.MathUtils.clamp(fraction, 0, 1)
    this.remaining = duration * (1 - this.phase)
  }
}

// Four enemies and four falling stones. Commands are sorted back to front
// by time to impact. A fresh, slow swing cannot hide the next blow.
const CAPACITY = 8
function attribute(size = 4) {
  return new T.InstancedBufferAttribute(new Float32Array(CAPACITY * size), size).setUsage(T.DynamicDrawUsage)
}

export class SunWarnings {
  readonly mesh: T.Mesh<T.InstancedBufferGeometry, T.ShaderMaterial>
  private readonly origin = attribute()
  private readonly source = attribute(2)
  private readonly axes = attribute()
  private readonly signal = attribute()
  private readonly queue: SunMark[] = []
  private count = 0

  constructor() {
    const geometry = new T.InstancedBufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute([-1,-1,0, 1,-1,0, 1,1,0, -1,1,0], 3))
    geometry.setIndex([0,1,2, 0,2,3])
    geometry.setAttribute('origin', this.origin)
    geometry.setAttribute('source', this.source)
    geometry.setAttribute('axes', this.axes)
    geometry.setAttribute('signal', this.signal)
    geometry.instanceCount = 0
    const material = new T.ShaderMaterial({
      vertexShader, fragmentShader, transparent: true, depthWrite: false, toneMapped: false,
    })
    this.mesh = new T.Mesh(geometry, material)
    this.mesh.name = 'Sun Gate · incoming blows'
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 4
    this.mesh.visible = false
  }

  private add(mark: SunMark) {
    if (!mark.visible) return
    let i = this.count++
    while (i > 0 && this.queue[i - 1].remaining < mark.remaining) {
      this.queue[i] = this.queue[i - 1]
      i--
    }
    this.queue[i] = mark
  }

  present(foes: readonly { zone: SunMark }[], falls: readonly { mark: SunMark }[]) {
    this.count = 0
    for (const foe of foes) this.add(foe.zone)
    for (const stone of falls) this.add(stone.mark)
    this.queue.length = this.count
    const first = Math.max(0, this.count - CAPACITY)
    const n = this.count - first
    this.mesh.visible = n > 0
    this.mesh.geometry.instanceCount = n
    if (!n) return
    for (let i = 0; i < n; i++) {
      const m = this.queue[first + i]
      this.origin.setXYZW(i, m.position.x, m.position.y, m.position.z, m.rotation.y)
      this.source.setXY(i, m.source.x, m.source.y)
      this.axes.setXYZW(i, m.scale.x, m.scale.y, m.eye, m.padding)
      this.signal.setXYZW(i, m.tint.r, m.tint.g, m.tint.b, m.phase)
    }
    this.origin.needsUpdate = this.source.needsUpdate = true
    this.axes.needsUpdate = this.signal.needsUpdate = true
  }
}

// Two points of light travel around the rim, meeting on the far side
// exactly on the contact pose. The clear eye stays on the unpadded axes.
const vertexShader = /* glsl */ `
attribute vec4 origin;
attribute vec2 source;
attribute vec4 axes;
attribute vec4 signal;
varying vec2 point;
flat varying vec4 shape;
flat varying vec4 hue;
flat varying vec4 front;
void main() {
  shape = axes;
  hue = signal;
  float turn = signal.w * 3.14159265;
  front = vec4(sin(turn), cos(turn), source);
  point = position.xy * (axes.xy + axes.w + .24);
  float c = cos(origin.w), s = sin(origin.w);
  vec3 world = origin.xyz + vec3(c * point.x - s * point.y, 0., -s * point.x - c * point.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
}
`

// A dark keyline keeps a thin, bright edge legible on the gold floor in
// landscape. Measure in screen pixels so a narrow thrust cannot disappear.
const fragmentShader = /* glsl */ `
varying vec2 point;
flat varying vec4 shape;
flat varying vec4 hue;
flat varying vec4 front;
void main() {
  vec2 uv = point / (shape.xy + shape.w);
  float radius = length(uv);
  float edge = (1. - radius) / max(fwidth(radius), .0001);
  float inner = length(point / shape.xy);
  float opening = (inner - shape.z) / max(fwidth(inner), .0001);
  bool eclipse = shape.z > 0.;
  if (edge < -2. || (eclipse ? opening < 0. : edge > 8.)) discard;

  vec2 dir = uv / max(radius, .0001);
  vec2 path = vec2(abs(dir.x * front.w - dir.y * front.z), dot(dir, front.zw));
  float filled = smoothstep(-.018, .018, path.y - front.y);
  float spark = smoothstep(.986, .99995, dot(path, front.xy));
  // The moving crest grows inward, never out past the hit boundary.
  float d = abs(edge - .48);
  float width = .61 + .43 * filled;
  float crest = 2.45 * spark;
  float stroke = d - width - (edge > .48 ? crest : 0.);
  float ink = 1. - smoothstep(.1, 1.56, stroke);
  float light = 1. - smoothstep(-.51, .49, stroke);
  vec3 rim = mix(hue.rgb * (.35 + .65 * filled), vec3(1.,.98,.87), .9 * spark + .1 * filled);
  float alpha = ink * (.64 + .28 * filled + .08 * spark);
  vec3 color = mix(vec3(.006,.011,.016), rim, light);
  float bloom = (1. - smoothstep(1., 7., edge)) * (.11 * filled + .22 * spark);
  if (eclipse) {
    float seam = 1. - smoothstep(.59, 1.48, abs(opening - 1.28));
    float innerInk = 1. - smoothstep(2.4, 3.8, opening);
    vec3 inside = mix(hue.rgb, vec3(.005,.011,.018), innerInk);
    inside = mix(inside, vec3(.72,1.,.96), seam);
    color = mix(inside, color, ink);
    alpha = max(alpha, .08 + .055 * hue.w + .74 * innerInk + bloom);
  } else if (edge > .48) {
    color = mix(hue.rgb, color, ink);
    alpha += (1. - alpha) * bloom;
  }
  gl_FragColor = vec4(color, min(1., alpha));
  #include <colorspace_fragment>
}
`
