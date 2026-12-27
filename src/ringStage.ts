import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { hewnStone, weathered, detail } from './nature.ts'

/** Same count and bearings as the six uprights. Behind them, the outer trilithons disappear in the rain. */
export class RingStage {
  root = new T.Group()
  private dust = new T.BufferGeometry()
  private skylineStones: T.BufferGeometry
  private readonly edges = [0]
  private readonly order: T.TypedArray
  private sector = -1
  private sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { mist: { value: detail('soil') }, clock: { value: 0 } },
    vertexShader: `varying vec3 eye;
    void main(){eye = position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float clock;uniform sampler2D mist;varying vec3 eye;
    void main(){
      vec3 n=normalize(eye);
      vec2 uv=n.xz/(abs(n.y)+.11)*.19;
      float cloud=texture2D(mist,uv*.45+vec2(.004*clock,0.)).r*.67+texture2D(mist,uv*1.76-vec2(0.,.007*clock)).r*.33;
      vec3 horizon=vec3(.037,.067,.088);
      vec3 sky=mix(horizon,vec3(.004,.008,.013),smoothstep(.0,.54,n.y));
      float rim=pow(max(0.,dot(n,normalize(vec3(-.2,.43,-1.)))),12.);
      sky+=vec3(.35,.52,.65)*rim*.67;
      sky*=max(.11,1.+(cloud-.76)*3.*smoothstep(.0,.28,n.y));
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`,
  })
  constructor() {
    const ground = new T.Mesh(
      new T.PlaneGeometry(90, 90),
      weathered(new T.MeshStandardMaterial({ color: 0x41392e, roughness: 0.86, metalness: 0.08 }), {
        map: 'gravel',
        span: 2.1,
        relief: 1.23,
        settles: false,
      }),
    )
    ground.rotation.x = -Math.PI * 0.5
    ground.receiveShadow = true
    const skyline = new T.Mesh(new T.SphereGeometry(49, 32, 14), this.sky)
    const ring: T.BufferGeometry[] = []
    for (let i = 0; i < 12; i++) {
      const start = ring.length
      const a = (i * Math.PI) / 6 + 0.19,
        r = 10.4 + Math.cos(i * 13) * 0.84
      const h = 5.34 + Math.sin(7 * i) * 0.67
      for (const k of [-1, 1]) {
        const full = i % 4 !== 1 || k === 1
        const rise = full ? h : h * 0.54
        ring.push(
          hewnStone(523 + i * 2 + k, 1.55, rise, 1.46, { round: 0.17, steps: 9 })
            .rotateZ(0.04 * k)
            .translate(k * 1.38, rise * 0.48, r)
            .rotateY(a),
        )
      }
      if (i % 4 !== 1)
        ring.push(
          hewnStone(927 + i, 4.54, 0.9, 1.67, { round: 0.1, steps: 10 })
            .rotateZ(0.028 * Math.sin(i))
            .translate(0, h + 0.25, r)
            .rotateY(a),
        )
      let end = this.edges[i]
      for (let j = start; j < ring.length; j++) end += ring[j].index!.count
      this.edges.push(end)
    }
    this.skylineStones = mergeGeometries(ring)
    const indices = this.skylineStones.index!
    this.order = indices.array.slice()
    indices.setUsage(T.DynamicDrawUsage)
    const lintel = new T.Mesh(
      this.skylineStones,
      weathered(new T.MeshStandardMaterial({ color: 0x555553, roughness: 0.96, vertexColors: true }), {
        map: 'rock',
        span: 2.55,
        relief: 1.34,
      }),
    )
    for (const g of ring) g.dispose()
    const motes = []
    for (let i = 0; i < 350; i++) motes.push(Math.sin(i * 179) * 7, ((i * 47) % 379) * 0.017, Math.cos(i * 2.7) * 7)
    this.dust.setAttribute('position', new T.Float32BufferAttribute(motes, 3))
    const points = new T.Points(
      this.dust,
      new T.PointsMaterial({
        color: 0xf9cd7e,
        size: 0.014,
        transparent: true,
        opacity: 0.59,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    this.root.add(ground, skyline, lintel, points)
    this.root.visible = false
  }
  // A portrait lens can sit outside the stone circle. Keep the seven far
  // trilithons in world space, retiring whole foreground bays (including
  // their lintels) before they can cross either performer. A shot change
  // only reorders one index buffer. There is still just one draw.
  private openSightline(dx: number, dz: number) {
    const sector = (Math.round((Math.atan2(dx, dz) - 0.19) * 6 / Math.PI) + 12) % 12
    if (sector === this.sector) return
    this.sector = sector
    const index = this.skylineStones.index!
    const first = (sector + 3) % 12
    const start = this.edges[first]
    const end = this.edges[Math.min(12, first + 7)]
    index.array.set(this.order.subarray(start, end))
    const wrap = this.edges[Math.max(0, first + 7 - 12)]
    if (wrap) index.array.set(this.order.subarray(0, wrap), end - start)
    const count = end - start + wrap
    index.clearUpdateRanges()
    index.addUpdateRange(0, count)
    index.needsUpdate = true
    this.skylineStones.setDrawRange(0, count)
  }
  sync(x: number, z: number, clock: number, eye: T.Vector3) {
    this.openSightline(eye.x - x, eye.z - z)
    this.root.position.set(x, 0, z)
    this.sky.uniforms.clock.value = clock / 60
    const motes = this.root.children[3]
    motes.rotation.y = clock * 0.00084
    motes.position.y = Math.sin(clock * 0.009) * 0.6
  }
}
