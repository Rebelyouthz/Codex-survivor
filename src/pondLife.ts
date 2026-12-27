import * as THREE from 'three'
import { FALL } from './campBrook.ts'

const { sin, cos, PI } = Math
const flight = 0.84

function trout() {
  const fish = new THREE.Group()
  const skin = new THREE.MeshStandardMaterial({ color: 0x92ad9d, metalness: 0.44, roughness: 0.27 })
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), skin)
  body.scale.set(0.274, 0.087, 0.061)
  const fins = new THREE.BufferGeometry()
  fins.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        -0.19, 0, 0, -0.38, 0.11, 0, -0.34, 0, 0, -0.19, 0, 0, -0.34, 0, 0, -0.38, -0.11, 0, -0.13, 0.056, 0, -0.1,
        0.14, 0, 0.04, 0.075, 0,
      ],
      3,
    ),
  )
  const tail = new THREE.Mesh(fins, new THREE.MeshStandardMaterial({ color: 0x475f59, side: THREE.DoubleSide }))
  const band = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6), new THREE.MeshStandardMaterial({ color: 0xd89064 }))
  band.scale.set(0.24, 0.023, 0.063)
  fish.add(body, tail, band)
  return fish
}

// One instanced pair of wings per butterfly. Local x is the hinge axis.
function wings() {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        0, 0, 0, 0.13, 0, 0.146, 0.055, 0, 0.165, 0, 0, 0, 0.055, 0, 0.165, -0.04, 0, 0.09, 0, 0, 0, -0.04, 0, 0.09,
        -0.12, 0, 0.114, 0, 0, 0, -0.12, 0, 0.114, -0.075, 0, 0.02,
      ],
      3,
    ),
  )
  geo.computeVertexNormals()
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide }), 16)
  for (let i = 0; i < 16; i++) mesh.setColorAt(i, new THREE.Color([0xffae41, 0xffe6a4, 0x66cced][(i >> 1) % 3]))
  mesh.frustumCulled = false
  return mesh
}

function swarm() {
  const seeds = []
  for (let i = 0; i < 70; i++) {
    const radius = 3 + (i % 13)
    seeds.push(cos(i * 2.4) * radius, 0.48 + 0.07 * (i % 13), sin(i * 2.4) * radius - (i >= 60 ? 22 : 0))
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(seeds, 3))
  return new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      uniforms: { seconds: { value: 0 }, night: { value: 0 } },
      vertexShader: `
      uniform float seconds, night;
      varying float flash;
      void main(){
        float phase = position.x + position.y * 8.;
        float t = seconds * (.55 + .16*sin(phase)) + phase;
        vec3 p = position + vec3(sin(t),.32*sin(t*2.2),cos(t*1.35));
        vec4 v = modelViewMatrix*vec4(p,1.);
        gl_Position = projectionMatrix*v;
        flash = night * pow(.5+.5*sin(2.4*t),3.);
        gl_PointSize = clamp((120.+125.*flash)/max(1.,-v.z), 3., 25.);
      }`,
      fragmentShader: `
      varying float flash;
      void main(){
        float d = length(gl_PointCoord-.5);
        float a = exp(-d*d*30.)*.42 + (1.-smoothstep(.025,.092,d));
        gl_FragColor = vec4(1.,.88,.36,a*flash);
      }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
}

export class PondLife extends THREE.Group {
  volume = 0
  splash = false
  croak = false
  private age = 0
  private nextJump = 1.65
  private nextCall = 3
  private leap = -1
  private direction = 1
  private startX = 0
  private readonly pondZ: number
  private readonly fish = trout()
  private readonly flies = swarm()
  private readonly butterflies = wings()
  private readonly temp = new THREE.Object3D()
  private readonly spray = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({
      size: 0.048,
      color: 0xcdfaff,
      transparent: true,
      depthWrite: false,
    }),
  )
  private readonly rings = [0, 1].map(
    () =>
      new THREE.Mesh(
        new THREE.RingGeometry(0.96, 1, 44),
        new THREE.MeshBasicMaterial({ color: 0xb9f9ff, transparent: true, depthWrite: false }),
      ),
  )

  constructor(radius: number) {
    super()
    this.pondZ = -radius - 1.09
    this.spray.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(54), 3))
    this.spray.frustumCulled = false
    this.spray.renderOrder = 2
    for (const ring of this.rings) {
      ring.rotation.x = -PI / 2
      ring.renderOrder = 1
    }
    for (const piece of [this.fish, this.spray, ...this.rings]) piece.visible = false
    this.add(this.fish, this.spray, ...this.rings, this.flies, this.butterflies)
    this.update(0, 1, 0, 0)
  }

  update(dt: number, light: number, x: number, z: number) {
    this.age += dt
    const t = this.age
    const d = Math.hypot(x - 0.2, z - this.pondZ)
    // The small cascade shares the lake's sound bed. Only the distant lake has trout.
    const local = 1 - THREE.MathUtils.smoothstep(Math.hypot(x - FALL.x, z - FALL.z), 1.3, 5.3)
    this.volume = Math.max(1 - THREE.MathUtils.smoothstep(d, 2.4, 15), 0.64 * local)
    this.splash = this.croak = false
    this.flies.visible = light < 0.6
    this.flies.material.uniforms.seconds.value = t
    this.flies.material.uniforms.night.value = 1 - THREE.MathUtils.smoothstep(light, 0.04, 0.6)
    this.butterflies.visible = light > 0.34
    if (this.butterflies.visible) {
      const o = this.temp
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4,
          b = t * (0.66 + i * 0.027) + a,
          r = 4 + (i % 4)
        o.position.set(
          cos(a) * r + 1.3 * sin(b),
          0.78 + 0.22 * sin(b * 3) + 0.12 * sin(7 * b),
          (i < 6 ? sin(a) * r : this.pondZ + 1.6) + 0.76 * cos(b),
        )
        o.scale.setScalar(THREE.MathUtils.smoothstep(light, 0.34, 0.65) * (0.72 + 0.2 * sin(a)))
        for (let j = 0; j < 2; j++) {
          const hinge = 0.24 + 0.91 * sin(34 * b)
          o.rotation.set(j ? PI + hinge : -hinge, b, 0.11 * cos(b * 3), 'YXZ')
          o.updateMatrix()
          this.butterflies.setMatrixAt(2 * i + j, o.matrix)
        }
      }
      this.butterflies.instanceMatrix.needsUpdate = true
    }
    if (d < 10 && light < 0.42 && (this.nextCall -= dt) <= 0) {
      this.croak = true
      this.nextCall = 10 + 6 * (1 + sin(t * 1.7))
    }
    if (this.leap < 0 && d < 8 && (this.nextJump -= dt) <= 0) {
      this.leap = 0
      this.direction *= -1
      this.startX = 0.2 + 1.6 * sin(t * 1.87) - this.direction
      this.nextJump = 8 + 4 * (1 + cos(t * 1.17))
    }
    if (this.leap < 0) return
    const before = this.leap
    this.leap += dt
    const u = this.leap / flight
    this.fish.visible = u < 1
    this.fish.position.set(
      this.startX + 2 * this.direction * u,
      0.08 + 4.905 * this.leap * (flight - this.leap),
      this.pondZ,
    )
    this.fish.rotation.set(
      0,
      this.direction === 1 ? 0.13 * sin(21 * t) : PI + 0.13 * sin(21 * t),
      Math.atan((4.905 * flight * flight * (1 - 2 * u)) / 2),
      'YXZ',
    )
    if (before < flight && u >= 1) this.splash = true
    const s = this.leap - flight
    const impactX = this.startX + 2 * this.direction
    for (let i = 0; i < 2; i++) {
      const ring = this.rings[i],
        a = s - 0.15 * i
      ring.visible = a >= 0 && a < 1.08
      ring.position.set(impactX, 0.088, this.pondZ)
      ring.scale.setScalar(0.06 + 0.86 * a)
      ring.material.opacity = 0.64 * (1 - a / 1.08)
    }
    this.spray.visible = s >= 0 && s < 0.5
    if (this.spray.visible) {
      const points = this.spray.geometry.getAttribute('position')
      this.spray.position.set(impactX, 0.09, this.pondZ)
      for (let i = 0; i < points.count; i++) {
        const a = i * 2.4,
          reach = s * (0.6 + 0.11 * (i % 7))
        points.setXYZ(i, reach * cos(a), s * (1.55 + 0.21 * (i % 6) - 4.905 * s), reach * sin(a))
      }
      points.needsUpdate = true
      this.spray.material.opacity = 1 - 2 * s
    }
    if (s > 1.3) this.leap = -1
  }
}
