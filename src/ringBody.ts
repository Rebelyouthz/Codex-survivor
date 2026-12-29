import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { loadSceneBody, mediaFile } from './media.ts'
import type { CombatSim } from './combat.ts'
import { liftDuration, type RingDuel } from './ringbreaker.ts'

const { sin, cos, PI, max, min } = Math
const { smoothstep: s, lerp: mix } = T.MathUtils
const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z)
const pulse = (t: number, from: number, peak: number, end: number) => s(t, from, peak) - s(t, peak, end)

// One shared PBR material. Rest-space masks follow the carved channels in the
// actual breastplate texture, including where the wearer turns away.
function forge(m: T.MeshStandardMaterial, heat: T.Vector3) {
  m.envMapIntensity = 0.72
  m.emissiveMap = m.map
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uFurnace = { value: heat }
    shader.vertexShader =
      'varying vec3 rest;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nrest=position;')
    shader.fragmentShader =
      'varying vec3 rest; uniform vec3 uFurnace;\n' +
      shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `
      #include <emissivemap_fragment>
      vec3 r=vec3(abs(rest.x),rest.yz);
      float dark = 1.-smoothstep(.007,.036,diffuseColor.r);
      float gaze = length((r.xy-vec2(.079,3.813))*vec2(.76,1.));
      float lens = 1.-smoothstep(.008,.025,gaze);
      float slit = 1.-smoothstep(.04,.087,gaze);
      float eyes = smoothstep(.16,.22,r.z) * (lens*3.0+slit*dark*.98);
      vec2 plate = (r.xy-vec2(0.,2.95))*vec2(.94,1.23);
      float maze = 1.-smoothstep(.426,.479,length(plate));
      float core = 1.-smoothstep(.028,.073,length(plate));
      float breast = smoothstep(.27,.39,r.z) * (maze*dark*.73+core*1.35);
      float rim = length(r.xy-vec2(0.,4.11));
      float halo = (1.-smoothstep(.0,.034,abs(rim-.486)))*step(3.66,r.y)*(1.-smoothstep(.035,.081,abs(r.z)));
      vec3 fire = uFurnace.z < 0. ? vec3(.08,.72,1.8) : mix(vec3(1.,.34,.056),vec3(1.65,.145,.012),uFurnace.z);
      totalEmissiveRadiance += fire*(uFurnace.x*(eyes+halo*.4)+uFurnace.y*breast);
      totalEmissiveRadiance += vec3(1.,.86,.52)*lens*uFurnace.x*step(.16,r.z);
      `,
      )
  }
}

/** Sample the grip on either side of the fractional release tick. A dropped
 * render frame must not shift the whole arc back to the last visible wrist. */
export class StoneFlight {
  private launch = v()
  private pillar?: RingDuel['intact']
  private frame = 0

  place(d: RingDuel, grip: T.Vector3, centre: T.Vector3) {
    const f = d.stoneFlight
    const frame = d.age / d.windup
    if (!f || this.pillar !== d.intact) {
      this.pillar = d.intact
      this.launch.copy(grip)
      this.frame = frame
    } else if (this.frame < d.stoneRelease) {
      this.launch.lerp(grip, (d.stoneRelease - this.frame) / (frame - this.frame))
      this.frame = frame
    }
    centre.set(d.aim.x, 0.51, d.aim.y).lerp(this.launch, 1 - f)
    // An overhand cast leaves the arm rising. A hammer blow follows it
    // down. In both cases the last half metre belongs to the stone itself.
    centre.y += 4 * f * (1 - f) * (d.mode === 'hurl' ? 1.76 : 0.46)
    return f
  }
}

export class RingBody {
  readonly root = new T.Group()
  readonly neck = v()
  readonly visor = v()
  readonly hand = v()
  readonly back = v()
  readonly shoulder = v()
  readonly foot = v()
  private heat = v()
  private loaded = false
  private metal?: T.MeshStandardMaterial
  private bones: T.Bone[] = []
  private pivots: T.Vector3[] = []
  private bone(parent: T.Object3D, x: number, y: number, z = 0) {
    const b = new T.Bone()
    b.position.set(x, y, z)
    const p = this.pivots[this.bones.indexOf(parent as T.Bone)]
    this.pivots.push(b.position.clone())
    if (p) b.position.sub(p)
    this.bones.push(b)
    parent.add(b)
    return b
  }
  private hips = this.bone(this.root, 0, 0)
  private spine = this.bone(this.hips, 0, 2.38)
  private helm = this.bone(this.spine, 0, 3.52, 0.04)
  private limbs = [-1, 1].map((side) => {
    const upper = this.bone(this.spine, side * 1.08, 3.2, 0.015)
    const elbow = this.bone(upper, side * 1.56, 3.19, 0.015)
    const wrist = this.bone(elbow, side * 2.02, 3.19, 0.015)
    const knuckle = this.bone(wrist, side * 2.15, 3.151, 0.115)
    const tips = this.bone(knuckle, side * 2.277, 3.14, 0.115)
    const thigh = this.bone(this.hips, side * 0.54, 2.14)
    const knee = this.bone(thigh, side * 0.64, 1.12)
    const boot = this.bone(knee, side * 0.715, 0.31)
    return { side, upper, elbow, wrist, thigh, knee, boot, knuckle, tips }
  })
  private lintel = this.bone(this.root, 0.98, 3.76)
  private tmp = v()
  private spin = new T.Quaternion()
  private direction = new T.Euler()
  get ready() {
    return !!this.metal
  }

  load() {
    if (this.loaded) return
    this.loaded = true
    void loadSceneBody('ringbreaker', new GLTFLoader()).then(
      ({ scene }) => {
        const mesh = scene.getObjectByName('Mesh_0') as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>
        this.skin(mesh)
        this.metal = mesh.material
        forge(this.metal, this.heat)
      },
      () => console.warn('Ringbreaker model unavailable. Using the combat stand-in.'),
    )
  }

  private skin(mesh: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>) {
    const g = mesh.geometry
    g.computeBoundingBox()
    const bounds = g.boundingBox!,
      c = bounds.getCenter(v()),
      k = 4.65 / bounds.getSize(v()).y
    g.translate(-c.x, -bounds.min.y, -c.z).scale(k, k, k)
    const p = g.attributes.position
    const index = new Uint16Array(p.count * 4)
    const weight = new Float32Array(p.count * 4)
    const cap = (i: number) =>
      p.getX(i) > 0.514 && p.getY(i) > 3.595 && !(p.getY(i) > 3.77 && Math.abs(p.getZ(i)) < 0.065 && p.getX(i) < 0.57)
    for (let i = 0; i < p.count; i++) {
      const x = Math.abs(p.getX(i)),
        y = p.getY(i),
        z = Math.abs(p.getZ(i))
      const arm = this.limbs[+(p.getX(i) > 0)]
      const blend = (a: T.Bone, b: T.Bone, t: number) => {
        index[i * 4] = this.bones.indexOf(a)
        index[i * 4 + 1] = this.bones.indexOf(b)
        weight[i * 4] = 1 - t
        weight[i * 4 + 1] = t
      }
      if (y > 3.535 && x > 0.512 && y < 3.9) {
        blend(this.spine, this.spine, 0)
      } else if (y > 3.405 && x < 0.588) {
        // Keep the entire halo rigidly attached to the helm.
        blend(this.spine, this.helm, s(y, 3.418, 3.61) * (1 - s(x, 0.34, 0.57) * (1 - s(y, 3.54, 3.8))))
      } else if (y > 2.9 && x > 1.046) {
        // The pauldrons are part of the mantle. The arms turn underneath them.
        const joint = 1.054 + 0.165 * s(z, 0.08, 0.28) + 0.135 * s(y, 3.26, 3.43)
        if (x < 1.46) blend(this.spine, arm.upper, s(x, joint, 1.45) * (1 - s(y, 3.43, 3.59)))
        else if (x < 1.9) blend(arm.upper, arm.elbow, s(x, 1.46, 1.69))
        else if (x < 2.1) blend(arm.elbow, arm.wrist, s(x, 1.94, 2.1))
        else if (x < 2.225) blend(arm.wrist, arm.knuckle, s(x, 2.11, 2.225))
        else blend(arm.knuckle, arm.tips, s(x, 2.225, 2.34))
      } else if (y < 2.1) {
        // The fauld, cape and centre panel share the hip, with cloth following the nearer leg.
        const split = s(x, 0.115, 0.43) * (1 - 0.62 * s(z, 0.42, 0.67))
        if (y > 1.34) blend(this.hips, arm.thigh, (1 - s(y, 1.47, 2.1)) * split)
        else if (y > 0.52) {
          blend(arm.thigh, arm.knee, s(1.34 - y, 0, 0.49))
          const f = mix(split, 1, 1 - s(y, 0.48, 0.96))
          weight[i * 4] *= f
          weight[i * 4 + 1] *= f
          weight[i * 4 + 2] = 1 - f
        } else blend(arm.knee, arm.boot, 1 - s(y, 0.23, 0.52))
      } else blend(this.hips, this.spine, s(y, 2.17, 2.68))
    }
    // Duplicate only vertices on the fracture rim. Stitch a rough stone underside
    // and two closed column tops, so breaking the lintel cannot expose the mesh.
    const corners = g.index!.array
    const top: number[] = [],
      body: number[] = []
    const edge = new Map<string, [number, number]>()
    const key = (i: number) => [p.getX(i), p.getY(i), p.getZ(i)].join(',')
    const add = (a: number, b: number) => {
      const x = key(a),
        y = key(b),
        k = x < y ? x + '|' + y : y + '|' + x
      if (edge.has(k)) edge.delete(k)
      else edge.set(k, [a, b])
    }
    for (let i = 0; i < corners.length; i += 3) {
      const a = corners[i],
        b = corners[i + 1],
        c = corners[i + 2]
      if (Number(cap(a)) + Number(cap(b)) + Number(cap(c)) >= 2) {
        top.push(a, b, c)
        add(a, b)
        add(b, c)
        add(c, a)
      } else body.push(a, b, c)
    }
    const seam = new Set<string>()
    for (const [a, b] of edge.values()) {
      seam.add(key(a))
      seam.add(key(b))
    }
    for (let i = 0; i < p.count; i++) {
      if (p.getX(i) < 0.45 || p.getY(i) < 3.5 || !seam.has(key(i))) continue
      p.setY(i, 3.595)
      index[i * 4] = 1
      weight[i * 4] = 1
      weight[i * 4 + 1] = 0
    }
    g.setIndex(body)
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(index, 4))
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weight, 4))
    const shell = new T.SkinnedMesh(g, mesh.material)
    this.root.add(shell)
    shell.frustumCulled = false
    shell.bind(
      new T.Skeleton(
        this.bones,
        this.pivots.map((p) => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)),
      ),
      new T.Matrix4(),
    )
    const capGeometry = new T.BufferGeometry()
    for (const name of ['position', 'normal', 'uv']) capGeometry.setAttribute(name, g.attributes[name])
    capGeometry.setIndex(top)
    const block = new T.Mesh(capGeometry, mesh.material)
    block.position.copy(this.lintel.position).negate()
    this.lintel.add(block)
    const fracture: number[] = []
    for (const [a, b] of edge.values()) {
      fracture.push(p.getX(a), p.getY(a), p.getZ(a), p.getX(b), p.getY(b), p.getZ(b), 0.975, 3.595, 0.01)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(fracture, 3))
    const uv: number[] = []
    for (let i = 0; i < fracture.length; i += 3) uv.push(fracture[i] - 0.485, (fracture[i + 2] + 0.55) * 0.87)
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    const rock = new T.TextureLoader().load(mediaFile('detail-rock.webp'))
    rock.colorSpace = T.SRGBColorSpace
    const cut = new T.MeshBasicMaterial({ map: rock, side: T.DoubleSide })
    cut.onBeforeCompile = (shader) => {
      shader.uniforms.uFurnace = { value: this.heat }
      shader.fragmentShader =
        'uniform vec3 uFurnace;\n' +
        shader.fragmentShader.replace(
          '#include <map_fragment>',
          `
        #include <map_fragment>
        vec2 st=vMapUv;
        float g=diffuseColor.g;
        float seam=abs(st.x-.48+.24*sin(st.y*8.)+.042*sin(st.y*51.)+.056*(g-.5));
        float vein=(1.-smoothstep(.0,.018,seam))+.48*(1.-smoothstep(.0,.09,seam));
        diffuseColor.rgb=(diffuseColor.rgb+.10)*vec3(.178,.137,.107)+vec3(1.,.165,.019)*vein*uFurnace.x;
        `,
        )
    }
    const base = new T.Mesh(geo, cut)
    const underside = base.clone()
    base.position.set(0, -2.38, 0)
    this.spine.add(base)
    underside.position.copy(block.position)
    this.lintel.add(underside)
  }

  /** The pelvis and feet share the same local ground plane. Thigh and shin solve
   * to a planted ankle, including the drop in height during a loaded swing. */
  private plant(
    leg: (typeof this.limbs)[number],
    height: number,
    reach: number,
    lift: number,
    fall: number,
    kick: number,
  ) {
    const dy = 1.83 - height - lift
    const l = min(1.829, Math.hypot(dy, reach))
    const thigh = -Math.atan2(reach, dy) - Math.acos(min(1, (l * l + 1.02 ** 2 - 0.81 ** 2) / (2 * l * 1.02)))
    const knee = PI - Math.acos(max(-1, (1.02 ** 2 + 0.81 ** 2 - l * l) / (2 * 1.02 * 0.81)))
    leg.thigh.rotation.x = mix(thigh, -0.08 - leg.side * 0.05 - 0.43 * kick, fall)
    leg.thigh.rotation.z = leg.side * (fall * 0.096 + lift * 0.11)
    leg.knee.rotation.x = mix(knee, 0.14 + kick * 0.56, fall)
    leg.boot.rotation.x = mix(-thigh - knee - lift * 0.45, 0.09, fall)
    leg.boot.rotation.y = leg.side * (0.06 + 0.33 * fall)
  }

  pose(d: RingDuel, _sim: CombatSim) {
    const dead = d.mode === 'dead'
    const e = d.foe ?? d.remains
    const a = d.age,
      time = d.clock / 60
    const phase = dead ? 3 : d.finishing ? d.phase : -1
    const frame = (i: number) => (phase < i ? -1 : phase > i || dead ? 999 : d.moving ? a : 0)
    const jump = frame(0),
      impact = frame(1),
      blade = frame(2),
      shot = frame(3)
    const rise = d.mode === 'rise' ? a : 999
    const lift = d.mode === 'lift' ? a / liftDuration : d.mode === 'hurl' || d.mode === 'smash' ? 1 : 0
    const attacking = d.mode === 'hurl' || d.mode === 'smash'
    const vault = d.leaping ? d.foe?.z ?? 0 : 0
    const recovery = d.mode === 'rest'
    const hurl = (recovery ? d.lastAttack : d.mode) === 'hurl'
    const fist = d.fist
    const sideOfBlow = fist || 1
    const t = attacking ? a / d.windup : recovery ? 1 : 0
    const gather = d.leaping ? pulse(t, 0, 0.21, 0.34) : 0
    const follow = recovery ? 1 - s(a, 8, 47) : 1
    const hold = lift * (d.intact ? s(lift, 0.08, 0.76) : s(t, 0, 0.4))
    // Let go near the apex, before the shoulder rotates down and across.
    // The bare fist keeps driving all the way to the floor.
    const crush = hurl ? s(t, 0.14, 0.61) : fist ? max(0, (t - 0.49) / 0.51) ** 1.8 : s(t, 0.65, 0.996)
    const wind = hold * (1 - crush)
    const swing = crush * follow
    const strike = fist ? swing : 0
    const extension = attacking && !fist ? (hurl ? pulse(t, 0.11, 0.4, 0.69) : pulse(t, 0.72, 0.92, 1)) : 0
    const recoil = recovery ? pulse(a, 0, 4, 20) : 0
    // A captured return hits the plated shoulder. Recoil into the knees,
    // then push upright before the next approach, without sliding the feet.
    const recoilAge = d.breakAge
    const snap = recoilAge < 0 ? 0 : pulse(recoilAge, 0, 5, 15)
    const kneel = recoilAge < 0 ? 0 : s(recoilAge, 4, 19) * (1 - s(recoilAge, 47, 72))
    const walk = d.mode === 'hunt' ? s(a, 0, 10) * min(1, d.speed / 2.4) : 0
    const gait = (d.march / 1.55) * PI + PI * 0.5
    const breath = sin(time * 2.35)
    const quake = pulse(rise, 34, 46, 74)
    const emerge = s(rise, 82, 124)
    const stand = s(rise, 128, 182)
    const plant = pulse(rise, 183, 208, 218)
    const step = pulse(rise, 217, 222, 242)
    const chest = pulse(rise, 115, 157, 191)
    const grunt = pulse(jump, 55, 64, 78)
    const latch = s(jump, 30, 70)
    const rip = s(impact, 22, 43)
    const thrash = pulse(impact, 0, 14, 24) - pulse(impact, 20, 33, 45) * 1.24 + pulse(impact, 39, 50, 62) * 0.78
    const buckle = pulse(impact, 25, 51, 77)
    const fall = s(impact, 47, 78)
    const bounce = pulse(impact, 76, 80, 89)
    const pain = pulse(blade, 30, 36, 53)
    const kick = pulse(shot, 23, 26, 38)
    const death = s(shot, 23, 58)
    const strain = (1 - death) * (1 - 0.32 * fall)
    const stagger = phase >= 0 ? 1 - fall : 0
    const alive = breath * strain
    const hit = min(1, (d.foe?.flash ?? 0) * 8)
    // Both arms meet the marked point 1.85 m forward, knuckles 17.5 cm
    // above the ground. Sink onto the back leg and rotate across the chest.
    // Suppress breathing and hit flinch until the planted arm pushes back up.
    const crouch = mix(
      0.045 +
      0.045 * walk * Math.abs(cos(gait)) +
      0.32 * (1 - stand) +
      0.17 * step +
      0.13 * wind +
      0.39 * gather +
      0.49 * kneel +
      swing * (hurl ? 0.24 : 0.56) +
      0.19 * stagger +
      0.14 * grunt +
      0.39 * buckle +
      0.015 * alive,
      1.224, strike,
    )
    const sink = 4.63 - 2.95 * s(rise, 5, 39) - 1.68 * emerge
    this.root.position.set(e.x, vault, e.y)
    this.root.rotation.y = d.face
    this.hips.position.set(
      -0.128 * plant + walk * 0.06 * sin(gait),
      -crouch * (1 - fall) - sink + 0.69 * fall + 0.084 * bounce + 0.065 * pain,
      -0.13 * (1 - stand) + 0.15 * swing + 0.173 * strike,
    )
    this.hips.rotation.set(
      -PI * 0.5 * fall + 0.035 * bounce,
      0.35 * thrash,
      -0.04 * walk * sin(gait) + 0.05 * plant - 0.06 * buckle,
      'YXZ',
    )
    const pitch = mix(
      0.047 * (1 - fall) +
      0.017 * alive +
      0.45 * (1 - stand) +
      0.13 * quake -
      0.24 * chest +
      0.14 * step -
      0.17 * wind +
      0.29 * gather +
      0.41 * kneel - 0.19 * snap +
      swing * (hurl ? 0.45 : 0.91) +
      0.065 * recoil +
      0.24 * stagger +
      0.18 * grunt +
      0.18 * buckle -
      0.092 * pain -
      0.07 * hit,
      1.236, strike,
    )
    const twist = mix(
      sideOfBlow * (0.31 * wind - 0.52 * swing + 0.18 * snap - 0.13 * kneel) + 0.105 * walk * sin(gait) +
        0.5 * thrash - 0.17 * (1 - emerge) + 0.066 * alive,
      -1.148 * sideOfBlow, strike,
    )
    this.spine.rotation.set(
      pitch,
      twist,
      mix(
        -0.15 * (1 - emerge) - 0.075 * quake + sideOfBlow * (0.07 * wind - 0.123 * swing) - 0.18 * thrash - 0.06 * hit,
        -0.398 * sideOfBlow, strike,
      ),
      'YXZ',
    )
    this.helm.rotation.set(
      0.067 * (1 - fall) +
        0.27 * (1 - s(rise, 62, 90)) -
        0.23 * chest -
        0.21 * wind +
        0.125 * swing -
        0.064 * breath * strain -
        0.2 * latch * (1 - fall) -
        0.24 * pain +
        0.14 * s(blade, 30, 51) -
        0.32 * kick -
        0.14 * hit,
      -0.64 * twist + 0.12 * alive - 0.8 * thrash - 0.28 * pain + 0.31 * death,
      0.16 * thrash + 0.114 * pain - 0.18 * s(blade, 30, 52) - 0.21 * kick,
      'YXZ',
    )
    for (const leg of this.limbs) {
      const { side, upper, elbow, wrist } = leg
      const right = side > 0
      const stride = side * sin(gait) * walk
      const up = walk * max(0, side * cos(gait))
      const driving = side === sideOfBlow
      const shift = fist && !d.leaping && attacking
        ? driving ? pulse(t, 0.07, 0.22, 0.38) : pulse(t, 0.32, 0.48, 0.64)
        : 0
      this.plant(
        leg,
        crouch,
        0.53 * stride + (right ? 0.27 * plant : 0) - side * sideOfBlow * (0.34 * swing + 0.26 * vault)
          + (driving ? 0.34 * strike : 0),
        0.21 * up + (right ? 0.49 * plant : 0) + (driving ? 0.26 : 0.44) * vault + 0.13 * shift,
        fall,
        right ? kick : 0.8 * pain + bounce,
      )
      let forward = 0.14 - 0.38 * stride + alive * 0.04
      let out = 0.28 + 0.032 * alive
      let curl = 0.33 + 0.075 * alive
      if (driving) {
        const windup = pulse(rise, 5, 36, 46)
        forward += 1.45 * windup + 0.75 * (1 - stand) + 2.96 * wind + 0.98 * extension + 0.21 * swing - 0.11 * recoil
        out += 0.2 * windup - 0.135 * (1 - stand) + 0.63 * wind - 0.15 * swing
        curl += 0.34 * windup - 0.21 * (1 - stand) + 0.2 * wind - 0.23 * extension - 0.23 * swing
        forward = mix(forward, 1.418, strike)
        out = mix(out, 0.088, strike)
        curl = mix(curl, 0.173, strike)
      } else {
        forward += 0.48 * (1 - stand) + 0.76 * wind - 1.09 * swing
        out += 0.5 * (1 - stand) + 0.36 * (wind + swing)
        curl += 0.44 * (1 - stand) + 0.28 * wind - 0.21 * swing
      }
      out += 0.61 * chest
      out += 0.36 * snap
      forward += 0.3 * kneel
      curl += driving ? 0.47 * kneel : -0.15 * kneel
      const grapple = right ? latch * (1 - rip) : s(impact, 0, 27) * (1 - s(impact, 39, 68))
      forward += 1.76 * grapple + 0.68 * thrash + (right ? 0.91 : 0.42) * buckle
      out += 0.19 * grapple + 0.47 * buckle
      curl += 0.95 * grapple + 0.22 * grunt
      forward = mix(forward, (right ? 0.013 : 0.055) + 0.37 * pain + 0.235 * kick, fall)
      out = mix(out, (right ? 0.48 : 0.85) + 0.131 * bounce + 0.08 * pain, fall)
      curl = mix(curl, (right ? 0.17 : 0.32) + 0.28 * pain + 0.12 * kick, fall)
      upper.rotation.set(-forward, 0, -side * (PI * 0.5 - out))
      elbow.rotation.set(0, -side * curl, 0.044 * side)
      const clench = (0.55 + 0.24 * walk + 0.26 * wind + 0.28 * quake + 0.23 * pain + 0.21 * grunt +
        (driving ? 0.39 * strike : 0)) * (1 - 0.83 * death)
      leg.knuckle.rotation.z = -side * 1.04 * clench
      leg.tips.rotation.z = -side * 1.43 * clench
      wrist.rotation.set(0.18 * side * wind, -side * (0.14 + 0.27 * wind), -side * 0.085)
    }
    // The hand strikes before the upper body climbs out of the breach.

    this.root.updateWorldMatrix(true, true)
    this.hand.set(0.19 * sideOfBlow, 0, 0).applyMatrix4(this.limbs[sideOfBlow > 0 ? 1 : 0].wrist.matrixWorld)
    if (rise > 36 && rise < 106) {
      this.hips.position.y += (0.168 - this.hand.y) * pulse(rise, 36, 46, 106)
      this.root.updateWorldMatrix(false, true)
      this.hand.set(0.19, 0, 0).applyMatrix4(this.limbs[1].wrist.matrixWorld)
    }
    this.foot.set(0, -0.309, 0.27).applyMatrix4(this.limbs[1].boot.matrixWorld)
    this.neck.set(0.088, -0.005, 0.236).applyMatrix4(this.helm.matrixWorld)
    this.visor.set(0.076, 0.29, 0.26).applyMatrix4(this.helm.matrixWorld)
    this.back.set(0.4, 0.47, -0.65).applyMatrix4(this.spine.matrixWorld)
    // Keep the fractured lintel in the scene. After separation it tumbles in
    // arena coordinates, independent of the giant rolling onto his back.
    this.lintel.position.set(0.98, 1.38, 0).applyMatrix4(this.spine.matrixWorld)
    this.root.worldToLocal(this.lintel.position)
    this.lintel.quaternion.copy(this.hips.quaternion).multiply(this.spine.quaternion)
    if (impact >= 22) {
      const fly = min(1, (impact - 22) / 38)
      const release = s(fly, 0, 0.18)
      const skip = pulse(impact, 60, 65, 73)
      this.tmp.set(
        1.03 + fly * 2.15 + 0.09 * skip,
        3.54 + 2.45 * fly - 5.62 * fly * fly + 0.36 * skip,
        -0.16 + 1.8 * fly,
      )
      this.lintel.position.lerp(this.tmp, release)
      this.direction.set(PI * fly, fly * 2.95, 2 * PI * fly + 0.3 * skip)
      this.lintel.quaternion.slerp(this.spin.setFromEuler(this.direction), release)
    }
    this.lintel.updateWorldMatrix(false, true)
    this.shoulder.set(0, 0.1, 0).applyMatrix4(this.lintel.matrixWorld)
    const lit = s(rise, 34, 93) * (1 - s(shot, 23, 43))
    const glow =
      lit * (0.64 + 0.074 * alive + 0.33 * wind + 0.46 * extension + 0.42 * step + 0.71 * chest + 0.45 * pain)
    this.heat.set(glow * 1.75, glow * (d.enraged ? 1.1 : 0.51), d.enraged ? 1 : 0)
    if (d.recalling) this.heat.set(glow * 1.65 + snap, glow * (1.55 - 0.63 * kneel), -1)
    this.metal?.emissive.setRGB(0.22 + 0.92 * hit, 0.193 + 0.31 * hit, 0.164 + 0.13 * hit)
  }
}
