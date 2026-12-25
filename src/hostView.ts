import { uploadBatch } from './instanceUpload.ts'
import * as THREE from 'three'
import type { CombatEvent, CombatSim } from './combat.ts'
import { FOURTH, FOURTH_AT, turned, type Hazard } from './host.ts'
import type { Omens } from './omens.ts'
import { crackMap } from './blakulla.ts'

/** The fire of the blue hill, and the light of an open door. Blue hurts, gold saves: nothing else is coloured so here. */
const BLUE = new THREE.Color(0x4fb0ff)
const GOLD = new THREE.Color(0xffc45e)
const TAU = Math.PI * 2
/** Fire farther away than this is outside the picture. */
const SIGHT = 19
const CARDS = 440,
  RINGS = 26,
  FLOORS = 44,
  BELLS = 16

const dynamic = (count: number, size: number) => {
  const a = new THREE.InstancedBufferAttribute(new Float32Array(count * size), size)
  a.setUsage(THREE.DynamicDrawUsage)
  return a
}

/** Three tongues of the same fire share this. The cells of the cracked lava, sent upwards, are the best flames there are. */
const FIRE = /* glsl */ `
  uniform sampler2D cells;
  uniform float clock;
  float tongues(vec2 p, float speed) {
    float a = texture2D(cells, p * .16 - vec2(0., clock * speed)).b;
    float b = texture2D(cells, p.yx * .27 + vec2(clock * speed * -1.7, .3)).b;
    return a * .62 + b * .5;
  }
  vec3 heatOf(vec3 tone, float heat) {
    // Blue has to stay blue: the deep colour first, the clear one inside it, and white only in the very heart.
    vec3 lit = mix(tone * tone * .5, tone, smoothstep(.12, .62, heat));
    return (lit + (vec3(.62, .84, 1.) - tone) * .55 * smoothstep(.72, 1.2, heat)) * smoothstep(0., .3, heat);
  }`

/**
 * Everything of the host's that burns, falls or stands open. Each kind of thing is one draw call, however many there
 * are, and what is outside the picture is never sent.
 */
export class HostView {
  readonly root = new THREE.Group()
  private readonly clock = { value: 0 }
  private readonly cards: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>
  private readonly cardAt = dynamic(CARDS, 4)
  private readonly cardLook = dynamic(CARDS, 4)
  private cardCount = 0
  private readonly rings: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>
  private readonly ringAt = dynamic(RINGS, 4)
  private readonly ringLook = dynamic(RINGS, 4)
  private readonly ringGap = dynamic(RINGS, 4)
  private ringCount = 0
  private readonly floors: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>
  private readonly floorAt = dynamic(FLOORS, 4)
  private readonly floorLook = dynamic(FLOORS, 4)
  private floorCount = 0
  private readonly bells: THREE.InstancedMesh
  private readonly doom: THREE.Mesh<THREE.CircleGeometry, THREE.ShaderMaterial>
  private readonly doors = Array.from({ length: FOURTH.doors }, () => new THREE.Vector4(0, 0, 0, 0))
  /** Rings that only show how hard something landed. */
  private readonly shocks = Array.from({ length: 10 }, () => ({ x: 0, z: 0, size: 0, age: 1, life: 0.4 }))
  private nextShock = 0
  private burst = 1
  private pulse = 1
  private readonly dummy = new THREE.Object3D()
  private seen = 0

  /** The cracks in the ground he walks on. Drawn up with his hall, not while the menu loads. */
  private readonly cells: { value: THREE.Texture | null } = { value: null }

  constructor() {
    const shared = { clock: this.clock, cells: this.cells }
    const lit = {
      uniforms: shared,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      toneMapped: false,
    }
    // ---- flames that turn with the camera
    const card = new THREE.InstancedBufferGeometry()
    card.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3))
    card.setIndex([0, 1, 2, 0, 2, 3])
    card.setAttribute('aAt', this.cardAt)
    card.setAttribute('aLook', this.cardLook)
    this.cards = new THREE.Mesh(
      card,
      new THREE.ShaderMaterial({
        ...lit,
        vertexShader: /* glsl */ `
          attribute vec4 aAt, aLook;
          varying vec2 at; varying vec4 look;
          void main() {
            at = position.xy; look = aLook;
            // Half upright in the world, half upright on the screen: from this high up a standing card is only a sliver.
            vec3 up = normalize(mat3(viewMatrix) * vec3(0., 1., 0.) + vec3(0., 1.15, 0.));
            vec4 foot = viewMatrix * vec4(aAt.xyz, 1.);
            foot.xyz += (up * position.y * 1.25 + vec3(position.x * .5, 0., 0.)) * aAt.w;
            gl_Position = projectionMatrix * foot;
          }`,
        fragmentShader: /* glsl */ `
          ${FIRE}
          varying vec2 at; varying vec4 look;
          void main() {
            float y = at.y, seed = look.y * 31.;
            // Tongues: thin, tall noise that runs upwards and pulls the body apart towards the tip.
            float x = at.x + sin(y * 4.6 - clock * 6. + seed) * .16 * y;
            // The grain keeps its size, so a tall flame has more tongues instead of larger ones.
            float grain = clamp(look.w * .62, 1., 2.3);
            float a = texture2D(cells, vec2(x * .34, y * .15) * grain + vec2(seed, -clock * .31)).b;
            float b = texture2D(cells, vec2(x * .62, y * .3) * grain + vec2(-seed, -clock * .52)).b;
            float gnaw = a * .75 + b * .55;
            float slim = 1. + .5 * fract(seed * 1.7) * step(1.2, grain);
            float body = 1. - length(vec2(x * (1.05 + y * .55) * slim, (y - .2) * (y > .2 ? 1.2 : 4.6)));
            float heat = clamp(body * 2. + .12 - gnaw * (.55 + y * 1.7), 0., 1.) * look.x;
            if (heat < .015) discard;
            vec3 tone = mix(vec3(.05, .32, 1.), vec3(1., .56, .14), look.z);
            gl_FragColor = vec4(heatOf(tone, heat), 1.);
            #include <colorspace_fragment>
            float cover = smoothstep(.02, .5, heat);
            gl_FragColor = vec4(gl_FragColor.rgb * cover, cover * mix(.72, .3, look.z));
          }`,
      }),
    )
    // ---- rings: a strip on the ground and a wall above it
    const around = 72,
      at: number[] = [],
      index: number[] = []
    for (let i = 0; i <= around; i++) {
      const a = (i / around) * TAU
      // x: bearing, y: height, z: across the strip
      at.push(a, 0, -1, a, 0, 1, a, 0, 0, a, 1, 0)
      if (i === around) break
      const k = i * 4
      index.push(k, k + 1, k + 5, k, k + 5, k + 4, k + 2, k + 6, k + 7, k + 2, k + 7, k + 3)
    }
    const ring = new THREE.InstancedBufferGeometry()
    ring.setAttribute('position', new THREE.Float32BufferAttribute(at, 3))
    ring.setIndex(index)
    ring.setAttribute('aAt', this.ringAt)
    ring.setAttribute('aLook', this.ringLook)
    ring.setAttribute('aGap', this.ringGap)
    this.rings = new THREE.Mesh(
      ring,
      new THREE.ShaderMaterial({
        ...lit,
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
          attribute vec4 aAt, aLook, aGap;
          varying vec3 spot; varying float far; flat varying vec4 look; flat varying vec4 gap;
          void main() {
            spot = position; look = aLook; gap = aGap; far = aAt.z;
            float r = aAt.z + position.z * aAt.w * 1.7;
            // The crest leans the way it runs.
            r += position.y * aLook.x * .22;
            vec3 p = vec3(aAt.x + cos(position.x) * r, .05 + position.y * aLook.x, aAt.y + sin(position.x) * r);
            gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
          }`,
        fragmentShader: /* glsl */ `
          ${FIRE}
          varying vec3 spot; varying float far; flat varying vec4 look; flat varying vec4 gap;
          void main() {
            float open = 1.;
            if (gap.z > 0.) {
              float turn = 6.2831853 / gap.y, off = mod(spot.x - gap.x + turn * .5, turn) - turn * .5;
              open = smoothstep(0., .28 / max(1., far), abs(off) - gap.z);
            }
            float along = spot.x * far;
            vec3 tone = mix(vec3(.05, .32, 1.), vec3(1., .56, .14), look.z);
            float heat;
            if (spot.y > 0. || abs(spot.z) < .001) {
              float gnaw = tongues(vec2(along * 2.1, spot.y * 1.7), look.z > .5 ? .1 : .5);
              heat = look.z > .5 ? (1. - spot.y) * (1. - spot.y) * (.5 + .5 * gnaw) : clamp((1. - spot.y) * 1.7 - gnaw * (.55 + spot.y), 0., 1.) * 1.35;
            } else {
              float across = 1. - abs(spot.z);
              heat = across * across * (.55 + .7 * tongues(vec2(along, spot.z * 2.), .2));
            }
            heat *= look.y * open;
            if (heat < .012) discard;
            gl_FragColor = vec4(heatOf(tone, heat * .95), 1.);
            #include <colorspace_fragment>
            float cover = smoothstep(0., .55, heat);
            gl_FragColor = vec4(gl_FragColor.rgb * cover, cover * mix(.66, .12, look.z));
          }`,
      }),
    )
    // ---- what burns on the floor: bands and pools, with the exact edge of what hurts
    const floor = new THREE.InstancedBufferGeometry()
    floor.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3))
    floor.setIndex([0, 2, 1, 0, 3, 2])
    floor.setAttribute('aAt', this.floorAt)
    floor.setAttribute('aLook', this.floorLook)
    this.floors = new THREE.Mesh(
      floor,
      new THREE.ShaderMaterial({
        ...lit,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
          attribute vec4 aAt, aLook;
          varying vec2 at; varying vec2 ground; flat varying vec4 look;
          void main() {
            look = aLook;
            at = vec2(position.x * (aLook.x + .3), position.z * (aLook.y + .3));
            ground = aAt.xy + aAt.zw * at.x + vec2(-aAt.w, aAt.z) * at.y;
            gl_Position = projectionMatrix * viewMatrix * vec4(ground.x, .04, ground.y, 1.);
          }`,
        fragmentShader: /* glsl */ `
          ${FIRE}
          varying vec2 at; varying vec2 ground; flat varying vec4 look;
          void main() {
            // look: half length, half width, heat, and whether it is round.
            float d = look.w > .5 ? length(at) - look.y : max(abs(at.x) - look.x, abs(at.y) - look.y);
            float inside = 1. - smoothstep(-.05, .06, d);
            float rim = exp(-abs(d + .05) * 13.);
            float boil = tongues(ground * 1.7, .12);
            float heat = (inside * (.2 + .62 * smoothstep(.34, .8, boil)) + rim * .6) * look.z;
            if (heat < .012) discard;
            gl_FragColor = vec4(heatOf(vec3(.04, .27, 1.), heat), 1.);
            #include <colorspace_fragment>
            gl_FragColor = vec4(gl_FragColor.rgb * min(1., heat * 1.6), inside * look.z * .62);
          }`,
      }),
    )
    // ---- the fourth knock: the whole floor, but for the doors
    this.doom = new THREE.Mesh(
      new THREE.CircleGeometry(39, 64).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        ...lit,
        uniforms: {
          ...shared,
          doors: { value: this.doors },
          rise: { value: 0 },
          burst: { value: 1 },
          pulse: { value: 1 },
          host: { value: new THREE.Vector2() },
        },
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
        vertexShader: `varying vec2 ground; void main() { ground = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, .03, position.z, 1.); }`,
        fragmentShader: /* glsl */ `
          ${FIRE}
          uniform vec4 doors[${FOURTH.doors}]; uniform float rise, burst, pulse; uniform vec2 host;
          varying vec2 ground;
          void main() {
            float safe = 0., glow = 0.;
            for (int i = 0; i < ${FOURTH.doors}; i++) {
              float d = length(ground - doors[i].xy) - doors[i].z;
              safe = max(safe, (1. - smoothstep(-.06, .03, d)) * doors[i].w);
              glow += (exp(-abs(d) * 9.) + (1. - smoothstep(-.4, 0., d)) * .16) * doors[i].w;
            }
            float boil = tongues(ground * 1.3, .05 + .1 * rise);
            // The fire comes up through the cracks of the floor: first in threads, at last everywhere.
            float crack = min(texture2D(cells, ground * .058 + .37).r, texture2D(cells, ground.yx * .021 + .11).r * 1.6);
            float wide = .012 + .1 * rise * rise;
            float vein = 1. - smoothstep(wide * .25, wide, crack);
            float haze = (1. - smoothstep(wide, wide * 3.4, crack)) * .3 * rise * (.4 + boil);
            float far = length(ground - host);
            float ring = exp(-pow((far - pulse * 34.) * .42, 2.)) * (1. - pulse);
            float heat = (vein * (.42 + .75 * boil) + haze) * smoothstep(.08, .5, rise) + ring * .8;
            float flash = (1. - burst) * (1. - burst);
            // The fourth: every crack splits open, and the fire eats the plates between them from their edges.
            float torn = .34 * flash + .02;
            float split = 1. - smoothstep(torn * .12, torn, crack + (boil - .5) * .1);
            float front = exp(-pow((far - burst * 46.) * .2, 2.));
            heat = mix(heat + flash * (split * 1.5 + .16 * (1. - boil)) + front * flash * .45, 0., safe);
            vec3 lit = heatOf(vec3(.04, .27, 1.), heat) + vec3(1., .66, .22) * glow * (.7 + .3 * sin(clock * 6.));
            gl_FragColor = vec4(lit, 1.);
            #include <colorspace_fragment>
            float shade = (.5 * smoothstep(0., .25, rise) + .8 * smoothstep(1., .55, burst)) * (1. - safe);
            gl_FragColor = vec4(gl_FragColor.rgb, clamp(shade, 0., .8));
          }`,
      }),
    )
    // ---- the bells
    const bell = new THREE.LatheGeometry(
      [
        [0.4, 0.03],
        [0.45, -0.02],
        [0.52, 0],
        [0.51, 0.05],
        [0.43, 0.14],
        [0.392, 0.25],
        [0.4, 0.28],
        [0.37, 0.31],
        [0.345, 0.46],
        [0.33, 0.62],
        [0.315, 0.7],
        [0.322, 0.73],
        [0.29, 0.76],
        [0.23, 0.81],
        [0.11, 0.85],
        [0.1, 0.92],
        [0.13, 0.97],
        [0.09, 1.04],
        [0, 1.06],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
      18,
    )
    // Old bronze: bright where it has been struck and handled, green-black in the waist.
    const bronze = bell.attributes.position!,
      tones = new Float32Array(bronze.count * 3)
    for (let i = 0; i < bronze.count; i++) {
      const y = bronze.getY(i),
        band = y < 0.06 || Math.abs(y - 0.28) < 0.02 || Math.abs(y - 0.73) < 0.02 || y > 0.9
      const [r, g, b] = band ? [0.62, 0.45, 0.2] : [0.075 + 0.04 * y, 0.095 + 0.05 * y, 0.08 + 0.03 * y]
      tones.set([r!, g!, b!], i * 3)
    }
    bell.setAttribute('color', new THREE.BufferAttribute(tones, 3))
    const metal = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.5 })
    // The fire it brings lights it from below, and the black sun draws its edge.
    metal.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float edge = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);
        totalEmissiveRadiance += vec3(.95, .62, .3) * edge * edge * edge * .55 + vec3(.05, .3, 1.) * edge * .16;`,
      )
    }
    metal.customProgramCacheKey = () => 'host-bell'
    this.bells = new THREE.InstancedMesh(bell, metal, BELLS)
    this.bells.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    this.bells.castShadow = true
    this.root.name = 'The host’s fire'
    for (const [i, mesh] of [this.doom, this.floors, this.rings, this.cards, this.bells].entries()) {
      mesh.frustumCulled = false
      mesh.visible = false
      if (mesh !== this.bells) mesh.renderOrder = 1 + i
      this.root.add(mesh)
    }
  }

  private card(x: number, y: number, z: number, size: number, heat: number, seed: number, gold = 0) {
    if (this.cardCount === CARDS || heat <= 0.02) return
    const i = this.cardCount++ * 4,
      a = this.cardAt.array,
      b = this.cardLook.array
    a[i] = x
    a[i + 1] = y
    a[i + 2] = z
    a[i + 3] = size
    b[i] = heat
    b[i + 1] = seed - Math.floor(seed)
    b[i + 2] = gold
    b[i + 3] = size
  }
  private ring(x: number, z: number, r: number, half: number, height: number, heat: number, gold = 0, h?: Hazard) {
    if (this.ringCount === RINGS || heat <= 0.02) return
    const i = this.ringCount++ * 4
    this.ringAt.array.set([x, z, r, half], i)
    this.ringLook.array.set([height, heat, gold, 0], i)
    this.ringGap.array.set(h ? [h.gap, h.gaps, h.open, 0] : [0, 1, 0, 0], i)
  }
  private floor(x: number, z: number, dx: number, dz: number, long: number, wide: number, heat: number, round = 0) {
    if (this.floorCount === FLOORS || heat <= 0.02) return
    const i = this.floorCount++ * 4
    this.floorAt.array.set([x, z, dx, dz], i)
    this.floorLook.array.set([long, wide, heat, round], i)
  }

  /** A row of flames from one point to another; only what the picture can hold. */
  private hedge(
    x: number,
    z: number,
    dx: number,
    dz: number,
    from: number,
    to: number,
    size: number,
    heat: number,
    id: number,
  ) {
    const gap = Math.max(0.52, size * 0.42)
    for (let s = from, k = 0; s <= to; s += gap, k++) {
      const px = x + dx * s,
        pz = z + dz * s
      if (Math.abs(px - this.heroX) > SIGHT || Math.abs(pz - this.heroZ) > SIGHT * 0.8) continue
      const seed = Math.abs(Math.sin(id * 12.9 + k * 4.7))
      const other = (seed * 7.13) % 1
      this.card(px + (seed - 0.5) * 0.7, 0, pz + (other - 0.5) * 0.6, size * (0.62 + 0.75 * other), heat, seed)
    }
  }
  private heroX = 0
  private heroZ = 0

  /** Things that happen once: the ring of a landing, the pulse of a knock, the flash of the fourth. */
  feel(event: CombatEvent) {
    const what = event.source
    if (what === 'land' || what === 'knock' || what === 'tap' || what === 'charge' || what === 'stuck') {
      const s = this.shocks[this.nextShock++ % this.shocks.length]!
      s.x = event.x
      s.z = event.y
      s.size = what === 'land' ? event.power * 1.5 : what === 'charge' ? 1.6 : 3
      s.age = 0
      s.life = what === 'land' ? 0.34 : 0.42
    }
    if (what === 'tap' || what === 'doom' || what === 'part') this.pulse = 0
    if (what === 'doom') this.burst = 0
  }

  draw(sim: CombatSim, dt: number, omens: Omens) {
    const { host } = sim
    this.clock.value = (this.clock.value + dt) % 500
    this.burst = Math.min(1, this.burst + dt * 1.7)
    this.pulse = Math.min(1, this.pulse + dt * 1.35)
    this.cardCount = this.ringCount = this.floorCount = 0
    this.heroX = sim.player.x
    this.heroZ = sim.player.y
    let bells = 0
    if (host.here) this.cells.value ??= crackMap()
    if (host.here) for (const h of host.hazards) if (h.active) bells = this.hazard(h, omens, bells)
    for (const s of this.shocks) {
      if (s.age >= s.life) continue
      s.age += dt
      const u = Math.min(1, s.age / s.life)
      this.ring(s.x, s.z, 0.3 + s.size * (1 - (1 - u) ** 2.4), 0.3, 0.75 * (1 - u), (1 - u) * 1.2)
    }
    // ---- the count
    const { doom } = this,
      counting = host.counting
    let rise = 0
    if (counting) {
      const knocks = Math.max(0, (host.time - FOURTH.first) / (FOURTH_AT - FOURTH.first))
      rise = 0.16 + 0.8 * Math.max(0, Math.min(1, knocks))
    }
    for (const [i, d] of host.doors.entries()) {
      const v = this.doors[i]!
      const open = !d.shut && host.here ? 1 : 0
      if (open && v.w < 0.05) v.set(d.x, d.y, d.r, 0.06)
      v.w += (open - v.w) * (1 - Math.exp(-dt * (open ? 7 : 16)))
      if (v.w < 0.03) {
        if (!open) v.w = 0
        continue
      }
      // The light in the doorway, and a little of it in the air above.
      this.ring(v.x, v.y, v.z, 0.12, 2.9 * v.w, 0.95 * v.w, 1)
      this.ring(v.x, v.y, v.z * 0.7, 0.05, 4.6 * v.w, 0.34 * v.w, 1)
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * TAU + i
        this.card(v.x + Math.cos(a) * v.z, 0, v.y + Math.sin(a) * v.z, 0.55, v.w * 0.8, k * 0.37 + i * 0.13, 1)
      }
    }
    doom.visible = rise > 0 || this.burst < 1 || (this.pulse < 1 && host.here)
    if (doom.visible) {
      const u = doom.material.uniforms
      u.rise!.value = rise
      u.burst!.value = this.burst
      u.pulse!.value = this.pulse
      const goat = sim.enemies.find((e) => e.active && e.kind === 'boss')
      if (goat) (u.host!.value as THREE.Vector2).set(goat.x, goat.y)
      // Geysers: a tall one with two small ones at its foot, up in a twentieth of a second and slowly down again.
      const up = Math.min(1, this.burst * 9 + 0.25) * (1 - this.burst * 0.55)
      if (this.burst < 0.8)
        for (let k = 0; k < 150; k++) {
          const tall = k % 3 === 0,
            j = Math.floor(k / 3),
            a = j * 2.399963,
            r = 2.05 * Math.sqrt(j + 0.6),
            lean = k * 2.1,
            off = tall ? 0 : 0.75,
            x = this.heroX + Math.cos(a) * r + Math.cos(lean) * off,
            z = this.heroZ + Math.sin(a) * r + Math.sin(lean) * off
          if (this.doors.every((d) => d.w < 0.4 || Math.hypot(x - d.x, z - d.y) > d.z + 0.5))
            this.card(
              x,
              0,
              z,
              (tall ? 4.2 + 2.6 * ((j * 0.37) % 1) : 1.5 + 0.9 * ((k * 0.61) % 1)) * up,
              1.35 * Math.min(1, (0.8 - this.burst) * 2.4),
              k * 0.618,
            )
        }
    }
    this.finish(bells)
  }

  private hazard(h: Hazard, omens: Omens, bells: number) {
    const t = h.age - h.warn,
      progress = Math.max(0, Math.min(1, h.age / h.warn)),
      near = Math.hypot(h.x - this.heroX, h.y - this.heroZ)
    // How strongly it burns: up at once, down softly at the end.
    const fire = t < 0 ? 0 : Math.min(1, t * 9 + 0.35) * Math.min(1, Math.max(0, h.life - t) * 5)
    switch (h.kind) {
      case 'wave':
        if (t < 0) {
          omens.add('disc', h.x, h.y, 0, 1, 0, 1.5, progress, BLUE, 0.9)
          // The way out is shown before the fire is.
          for (let i = 0; i < h.gaps; i++) {
            const a = h.gap + (i * TAU) / h.gaps
            omens.add('arc', h.x, h.y, Math.cos(a), Math.sin(a), 9, h.open * 0.92, progress, GOLD, 0.42)
          }
        } else {
          const r = h.from + h.speed * t
          if (Math.abs(r - near) < SIGHT + 2)
            this.ring(h.x, h.y, r, h.width, 1.5, 1.15 * Math.min(1, (h.reach - r) / 6), 0, h)
        }
        break
      case 'row':
        if (t < 0)
          omens.add(
            'line',
            h.x - h.dx * h.reach,
            h.y - h.dy * h.reach,
            h.dx,
            h.dy,
            h.reach * 2,
            h.width,
            progress,
            BLUE,
            0.85,
          )
        else {
          this.floor(h.x, h.y, h.dx, h.dy, h.reach, h.width, fire)
          this.hedge(h.x, h.y, h.dx, h.dy, -h.reach + 0.4, h.reach - 0.3, h.width > 1 ? 2.1 : 1.2, fire, h.id)
        }
        break
      case 'lane':
        if (t < 0) omens.add('line', h.x, h.y, h.dx, h.dy, h.reach + 0.8, h.width, progress, BLUE, 1)
        break
      case 'beam': {
        if (t < 0) omens.add('line', h.x, h.y, h.dx, h.dy, h.reach, h.width, progress, BLUE, 0.9)
        else {
          const a = turned(h.speed, h.life, t),
            c = Math.cos(a),
            s = Math.sin(a),
            dx = h.dx * c - h.dy * s,
            dy = h.dx * s + h.dy * c,
            half = (h.reach - h.from) / 2
          this.floor(h.x + dx * (h.from + half), h.y + dy * (h.from + half), dx, dy, half, h.width, fire)
          this.hedge(h.x, h.y, dx, dy, h.from + 0.4, h.reach, 1.45, fire, h.id)
        }
        break
      }
      case 'bell': {
        if (t < 0) omens.add('disc', h.x, h.y, 0, 1, 0, h.width, progress, BLUE, 1)
        // The leap of the host lands the same way, but he is his own bell.
        if (h.damage === 20 || bells === BELLS || near > SIGHT + 4) break
        const left = -t
        if (left > 0.62) break
        const size = h.width * 1.15,
          y = Math.max(0, left) * 24
        this.dummy.position.set(h.x, y, h.y)
        this.dummy.rotation.set(Math.sin(h.id) * 0.2 * Math.min(1, y), h.id, Math.cos(h.id * 2) * 0.16)
        this.dummy.scale.setScalar(size)
        this.dummy.updateMatrix()
        this.bells.setMatrixAt(bells++, this.dummy.matrix)
        break
      }
      case 'pool':
        if (t >= 0) {
          this.floor(h.x, h.y, 1, 0, h.width, h.width, fire, 1)
          for (let k = 0; k < 6; k++) {
            const a = k * 2.4 + h.id,
              r = h.width * 0.72 * Math.sqrt((k + 0.4) / 6)
            this.card(h.x + Math.cos(a) * r, 0, h.y + Math.sin(a) * r, 1.05, fire * 0.95, k * 0.31 + h.id * 0.17)
          }
        }
        break
    }
    return bells
  }

  private finish(bells: number) {
    const send = (
      mesh: THREE.Mesh<THREE.InstancedBufferGeometry>,
      count: number,
      attributes: readonly THREE.InstancedBufferAttribute[],
    ) => {
      mesh.visible = count > 0
      mesh.geometry.instanceCount = count
      if (!count) return
      for (const a of attributes) {
        a.clearUpdateRanges()
        a.addUpdateRange(0, count * 4)
        a.needsUpdate = true
      }
    }
    send(this.cards, this.cardCount, [this.cardAt, this.cardLook])
    send(this.rings, this.ringCount, [this.ringAt, this.ringLook, this.ringGap])
    send(this.floors, this.floorCount, [this.floorAt, this.floorLook])
    this.bells.visible = bells > 0
    this.bells.count = bells
    uploadBatch(this.bells)
    this.seen = this.cardCount + this.ringCount + this.floorCount + bells
  }
  /** For the measuring tools. */
  get load() {
    return this.seen
  }

  clear() {
    this.cardCount = this.ringCount = this.floorCount = 0
    for (const s of this.shocks) s.age = s.life
    for (const d of this.doors) d.w = 0
    this.burst = this.pulse = 1
    this.doom.visible = false
    this.finish(0)
  }

  dispose() {
    this.root.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.geometry.dispose()
      ;(o.material as THREE.Material).dispose()
    })
  }
}
