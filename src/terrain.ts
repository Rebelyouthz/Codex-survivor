import { upload } from './instanceUpload.ts'
import { cloudBand } from './wind.ts'
import * as THREE from 'three'
import { readsTurf, TURF_GLSL } from './turf.ts'
import { crackMap, ISLE_GROUND } from './blakulla.ts'
import type { Biome } from './world.ts'
import { matte } from './shading.ts'
import { SITE_FLOOR } from './siteFloor.ts'
import type { Site } from './landmarks.ts'

export function surfaceFor(biome: Biome) {
  switch (biome) {
    case 'salisbury':
      return 'rain'
    case 'hideout':
      return 'grass'
    case 'antarctica':
      return 'snow'
    case 'desert':
    case 'gobekli':
      return 'sand'
    case 'witchwood':
      return 'leaf'
    case 'abbey':
      return 'flood'
    case 'blakulla':
      return 'ember'
    default:
      return 'stone'
  }
}
export type Surface = ReturnType<typeof surfaceFor>

export type Shore = {
  surface: 'rain' | 'flood'
  header: string
  pattern: string
  uniforms: Record<string, THREE.IUniform>
}

// Vertex-scale weather masks keep the large cloud and canopy bands cheap.
// Wet hollows share the ground material and the shadow from the live sun.
export function weatherGround(
  material: THREE.MeshStandardMaterial,
  surface: Surface,
  time: { value: number },
  site?: Site | 'hideout',
  coast?: Shore,
  grassTime = time,
) {
  const water = surface === 'rain' || surface === 'flood'
  const alive = surface === 'flood' || surface === 'ember'
  // Only wet ground shines.
  if (!water) matte(material)
  const floor = site && site !== 'hideout' ? SITE_FLOOR[site] : undefined
  if (surface === 'stone' && !floor) return
  const shore = coast?.surface === surface ? coast : undefined
  material.customProgramCacheKey = () => shore ? surface + '-voyage' : floor ? surface + '-' + site : surface
  material.onBeforeCompile = (shader) => {
    // Inside the dry chambers the albedo map already sampled by Three is
    // enough for erosion. No wetness, wind or turf sampling in these shaders.
    if (surface === 'stone') {
      shader.vertexShader = 'varying vec2 groundAt;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\ngroundAt=position.xz;')
      shader.fragmentShader = 'varying vec2 groundAt;\n' + shader.fragmentShader.replace(
        '#include <color_fragment>', `#include <color_fragment>
        {
          float grain = 0.;
          #ifdef USE_MAP
            grain = (sampledDiffuseColor.r-.77)*2.1;
          #endif
          ${floor}
        }`)
      return
    }
    if (shore) Object.assign(shader.uniforms, shore.uniforms)
    // The light pattern is fixed to the soil. Only water and ice drift.
    const meadow = !shore && (surface === 'grass' || surface === 'leaf' || surface === 'rain' || site === 'gobekli')
    shader.uniforms.seasonTime = meadow ? grassTime : time
    readsTurf(shader)
    if (surface === 'ember') shader.uniforms.crackMap = { value: crackMap() }
    shader.vertexShader =
      'uniform float seasonTime;varying vec2 weatherMask;varying vec2 groundAt;\n' + cloudBand +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
   vec2 worldXZ=position.xz;
   groundAt=worldXZ;
   float dapple=sin(worldXZ.x*1.23+worldXZ.y*.91+seasonTime*${meadow ? '0.' : '.47'});
   float cloud=${meadow ? 'cloudBand(worldXZ,0.) + .12*dapple' : 'cloudBand(worldXZ,seasonTime)'};
   weatherMask=vec2(cloud,dapple);
  `,
      )
    const pattern = {
      rain: `float basin=hollow+grain*1.14;
    float damp=smoothstep(.72,1.68,basin);
    float wet=smoothstep(1.47,1.96,basin);
    // Saturated soil darkens before it reflects the sky. A shallow pool
    // still shows its bed rather than a solid disc of blue paint.
    diffuseColor.rgb*=mix(.78,1.22,lightPatch)*(1.-.34*damp);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.034,.067,.074)+vec3(.023,.037,.042)*(weatherMask.y+.6+grain),wet*.56);`,
      grass: `diffuseColor.rgb*=mix(.67,1.33,lightPatch);
    diffuseColor.rgb+=vec3(.12,.067,.012)*smoothstep(.72,1.29,hollow+grain)*lightPatch;`,
      sand: `diffuseColor.rgb*=mix(.78,1.18,lightPatch);
    diffuseColor.rgb+=vec3(.08,.039,.012)*smoothstep(.51,1.32,hollow)*(.55+.45*weatherMask.y);`,
      snow: `diffuseColor.rgb*=mix(vec3(.64,.8,1.),vec3(1.07,1.15,1.19),lightPatch);
    diffuseColor.rgb+=vec3(.25,.42,.48)*smoothstep(.31,.44,grain)*smoothstep(.27,.96,weatherMask.y);`,
      ...ISLE_GROUND,
    }
    const wornGround = {
      rain: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.105,.078,.042)*(1.+grain),smoothstep(.12,.72,trodden.z)*.78);',
      grass: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.11,.058)*(1.+grain),smoothstep(.12,.72,trodden.z)*.75);',
      sand: 'diffuseColor.rgb*=1.-.36*trodden.z*(1.-.5*grain);',
      snow: 'diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.68,.86),trodden.z*(.8+grain*.5));',
      leaf: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.045,.035)*(1.+grain),smoothstep(.12,.72,trodden.z)*.7);',
      flood: '',
      ember: '',
    }
    shader.fragmentShader =
      (shore?.header ?? '') +
      'varying vec2 weatherMask;varying vec2 groundAt;' +
      (alive || surface === 'leaf' ? 'uniform float seasonTime;' : '') +
      (surface === 'ember' ? 'uniform sampler2D crackMap;' : '') +
      '\n' +
      TURF_GLSL +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
   float lightPatch=smoothstep(-1.28,1.63,weatherMask.x);
   // Reuse the ground sample. Water pools in the grain of the actual
   // soil, and worn paths and snow highlights follow the same material.
   float grain=0.;
   #ifdef USE_MAP
     grain=(sampledDiffuseColor.r-.77)*2.1;
   #endif
   // Worked out for every pixel: on the corners of the ground alone the pools came out as triangles.
   float hollow=sin(groundAt.x*1.22+sin(groundAt.y*1.84))+
     cos(groundAt.y*1.56+sin(groundAt.x*.9))+.46*sin(groundAt.x*3.1-groundAt.y*.87);
   vec4 trodden=turfAt(groundAt);
   ${shore?.pattern ?? pattern[surface]}
   ${floor ? '{' + floor + '}' : ''}
   // Where many have walked the soil shows, snow packs down blue, and fire leaves its black.
   ${wornGround[surface]}
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.016,.015),smoothstep(.5,1.,trodden.w)*.82);`,
      )
    // Transform the texture gradient from pixels to the ground plane.
    // The light follows the sun even when a cinematic circles Liv. Inland
    // rain later flattens the soil normal only inside an actual puddle.
    const relief = !shore && (surface === 'rain' || surface === 'grass' || surface === 'sand' || surface === 'leaf')
      ? `   {
     vec2 a=dFdx(groundAt), b=dFdy(groundAt);
     vec2 dg=dFdx(grain)*vec2(b.y,-b.x)+dFdy(grain)*vec2(-a.y,a.x);
     float lateral=a.x*b.y-a.y*b.x;
     float energy=max(1.e-10,lateral*lateral+.004*dot(dg,dg));
     dg*=sign(lateral)*inversesqrt(energy)*${surface === 'sand' ? '.006' : '.009'};
     normal=normalize(normal-mat3(viewMatrix)*vec3(dg.x,0.,dg.y));
   }`
      : ''
    if (relief && surface !== 'rain') shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + relief,
    )
    if (alive)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance+=alive;',
      )
    if (surface === 'flood') {
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\n roughnessFactor=mix(.42,.2,deep);',
        )
        // The waves of the surface, and those that feet send out.
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
   normal=normalize(normal+(viewMatrix*vec4(q1*.05+trodden.x*.34,0.,q2*.05+trodden.y*.34,0.)).xyz*(.4+.6*deep));`,
        )
        .replace(
          '#include <lights_fragment_end>',
          '#include <lights_fragment_end>\n reflectedLight.directSpecular=min(reflectedLight.directSpecular*.2,vec3(.16));',
        )
    }
    if (surface !== 'rain') return
    shader.fragmentShader = shader.fragmentShader
      .replace(
        'varying vec2 weatherMask;varying vec2 groundAt;',
        'varying vec2 weatherMask;varying vec2 groundAt;uniform float seasonTime;',
      )
      .replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.3,wet);',
      )
      // Water lies flat over the grain, and every drop that lands sends out a ring.
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
   ${relief}
   if(wet>.02){
     vec2 cell=groundAt*1.35,id=floor(cell),at=fract(cell)-.5;
     float seed=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);
     float age=fract(seasonTime*.85+seed);
     at-=(vec2(seed,fract(seed*7.13))-.5)*.46;
     float far=length(at)+.0001,wave=far-age*.42;
     float ring=sin(wave*62.)*exp(-wave*wave*330.)*(1.-age);
     vec3 level=normalize(nonPerturbedNormal+(viewMatrix*vec4(at.x/far,0.,at.y/far,0.)).xyz*ring*.28);
     normal=normalize(mix(normal,level,wet*.9));
   }`,
      )
      .replace(
        '#include <lights_fragment_end>',
        '#include <lights_fragment_end>\n reflectedLight.directSpecular*=1.-.66*wet;',
      )
  }
}

// A fixed-size ring of impressions, with no scene nodes or per-frame CPU
// updates for individual steps. The shoe and its ripple share one quad.
export class Footfalls {
  private cursor = 0
  private readonly steps = new THREE.InstancedBufferAttribute(new Float32Array(32 * 4), 4)
  readonly mesh: THREE.Mesh
  readonly surface: Surface
  constructor(surface: Surface, time: { value: number }) {
    this.surface = surface
    const g = new THREE.InstancedBufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1], 3))
    g.setIndex([0, 2, 1, 0, 3, 2])
    g.setAttribute('stepData', this.steps)
    g.instanceCount = 0
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        time,
        wet: { value: surface === 'rain' ? 1 : 0 },
        duration: { value: surface === 'snow' ? 6 : surface === 'sand' ? 4 : 1.75 },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: `
       uniform float time;
       uniform float duration;
       attribute vec4 stepData;
       varying vec2 floorUV;
       varying float age;
       void main(){
         floorUV=position.xz;
         age=max(0.,time-stepData.w);
         float c=cos(stepData.z),s=sin(stepData.z);
         vec2 p=stepData.xy+mat2(c,-s,s,c)*floorUV*.53;
         gl_Position=age>duration?vec4(3.,3.,3.,1.):projectionMatrix*modelViewMatrix*vec4(p.x,.011,p.y,1.);
       }`,
      fragmentShader: `
       varying vec2 floorUV;
       varying float age;
       uniform float duration;
       uniform float wet;
       void main(){
         vec2 p=floorUV;
         float toe=length((p-vec2(0.,.109))*vec2(6.6,4.7));
         float heel=length((p+vec2(0.,.18))*vec2(8.,8.));
         float mark=(1.-smoothstep(.73,1.,min(toe,heel)))*(.78+.18*sin(p.y*79.));
         float ring=(1.-smoothstep(.014,.053,abs(length(p)-.22-age*1.56)))*(1.-smoothstep(.05,.46,age))*wet;
         gl_FragColor=vec4(mix(vec3(.048,.078,.099),vec3(.74,1.,.98),ring),(.51*mark+.49*ring)*(1.-smoothstep(.1,duration,age)));
       }`,
    })
    this.mesh = new THREE.Mesh(g, mat)
    this.mesh.name = 'footfalls'
    this.mesh.frustumCulled = false
  }
  put(x: number, z: number, angle: number, now: number) {
    this.steps.setXYZW(this.cursor, x, z, angle, now)
    upload(this.steps, this.cursor, this.cursor + 1)
    this.cursor = (this.cursor + 1) % this.steps.count
    const g = this.mesh.geometry as THREE.InstancedBufferGeometry
    g.instanceCount = Math.min(this.steps.count, g.instanceCount + 1)
  }
}

// Camera footprint on the flat playfield. A row is contiguous in Three's
// PlaneGeometry index. Skip invisible rows without rebuilding the terrain.
export class GroundWindow {
  private ray = new THREE.Vector3()
  private banks: ((left: number, near: number, right: number, far: number) => void)[] = []
  /** The ground in view, with six metres to spare on every side. */
  left = Infinity
  right = -Infinity
  near = Infinity
  far = -Infinity
  private floor: THREE.PlaneGeometry
  /** Every face of the ground, row by row. Only those near the picture are handed to the card. */
  private readonly faces: ArrayLike<number> & { subarray(from: number, to: number): ArrayLike<number> }
  private readonly shown: THREE.BufferAttribute
  constructor(ground: THREE.PlaneGeometry) {
    this.floor = ground
    this.faces = ground.index!.array as Uint32Array
    const small = ground.getAttribute('position').count < 65536
    const room = this.faces.length
    this.shown = new THREE.BufferAttribute(small ? new Uint16Array(room) : new Uint32Array(room), 1)
    this.shown.setUsage(THREE.DynamicDrawUsage)
    ground.setIndex(this.shown)
    ground.setDrawRange(0, 0)
  }
  /** Lay out the squares of ground inside the window, a row at a time. */
  private pave() {
    const { width, height, widthSegments: nx, heightSegments: nz } = this.floor.parameters
    const spare = 2
    const cell = (at: number, size: number, count: number) => THREE.MathUtils.clamp((at / size + 0.5) * count, 0, count)
    const x0 = Math.floor(cell(this.left - spare, width, nx)),
      x1 = Math.ceil(cell(this.right + spare, width, nx)),
      z0 = Math.floor(cell(this.near - spare, height, nz)),
      z1 = Math.ceil(cell(this.far + spare, height, nz))
    const into = this.shown.array
    let count = 0
    for (let z = z0; z < z1 && x1 > x0; z++) {
      into.set(this.faces.subarray((z * nx + x0) * 6, (z * nx + x1) * 6), count)
      count += (x1 - x0) * 6
    }
    this.shown.clearUpdateRanges()
    this.shown.addUpdateRange(0, count)
    this.shown.needsUpdate = true
    this.floor.setDrawRange(0, count)
  }
  register(...meshes: THREE.InstancedMesh[]) {
    this.watch(...meshes.map(mesh => vegetationBank(mesh)))
  }

  // Static monuments can span an entire sector in one batch. Retain the
  // original transforms for World.open() even when panning away. These CPU
  // meshes never join a scene or allocate their own geometry or GPU buffers.
  private readonly monuments = new Map<THREE.Object3D, THREE.InstancedMesh>()
  landmarkSource(piece: THREE.Object3D) {
    return this.monuments.get(piece) ?? piece
  }
  registerLandmarks(group: THREE.Group) {
    const box = new THREE.Box3(), matrix = new THREE.Matrix4()
    for (const mesh of group.children) {
      // Only fixed, world-coordinate pieces. Nested assemblies animate.
      if (!(mesh instanceof THREE.InstancedMesh) || mesh.count < 24) continue
      const source = new THREE.InstancedMesh(mesh.geometry, mesh.material, 0)
      source.count = mesh.count
      source.instanceMatrix = mesh.instanceMatrix
      mesh.instanceMatrix = new THREE.InstancedBufferAttribute(source.instanceMatrix.array.slice(), 16).setUsage(THREE.DynamicDrawUsage)
      this.monuments.set(mesh, source)
      if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox()
      const reach = new Float32Array(mesh.count)
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix)
        box.copy(mesh.geometry.boundingBox!).applyMatrix4(matrix)
        const x = matrix.elements[12], z = matrix.elements[14]
        // Keep the entire footprint, plus the longest on-ground projection
        // of a shadow cast by the campaign sun (-15, 23, -10).
        reach[i] = Math.max(box.max.x-x, x-box.min.x, box.max.z-z, z-box.min.z) +
          (mesh.castShadow ? Math.max(0, box.max.y) * .7 : 0)
      }
      this.watch(vegetationBank(mesh, undefined, { source, reach }))
    }
  }

  /** A change of building footprint only affects the planted layers. Keep
   * the current camera window and any outstanding GPU writes intact. */
  registerPlots(classify: (x: number, z: number) => number, ...meshes: THREE.InstancedMesh[]) {
    const plots = { mask: 0, classify }
    const banks = meshes.map(mesh => vegetationBank(mesh, plots))
    this.watch(...banks)
    return (mask: number) => {
      if (mask === plots.mask) return
      plots.mask = mask
      if (Number.isFinite(this.left)) {
        for (const refresh of banks) refresh(this.left, this.near, this.right, this.far)
      }
    }
  }
  /** Call back whenever the ground in view has moved on. */
  watch(...banks: typeof this.banks) {
    this.banks.push(...banks)
    // Trim the new layers on the next fit even if the camera has not moved.
    this.left = Infinity
  }
  fit(camera: THREE.PerspectiveCamera) {
    let x0 = Infinity,
      z0 = Infinity,
      x1 = -Infinity,
      z1 = -Infinity
    const origin = camera.position
    for (let i = 0; i < 4; i++) {
      const d = this.ray
        .set(i & 1 ? 1 : -1, i & 2 ? 1 : -1, 0.5)
        .unproject(camera)
        .sub(origin)
      if (d.y >= 0) {
        x0 = z0 = -1000
        x1 = z1 = 1000
        break
      }
      const t = -origin.y / d.y
      const x = origin.x + d.x * t,
        z = origin.z + d.z * t
      x0 = Math.min(x, x0)
      z0 = Math.min(z, z0)
      x1 = Math.max(x, x1)
      z1 = Math.max(z, z1)
    }
    // A visible point above ground lies between the eye and the ground
    // footprint, including the near face of a tall tower at low angles.
    if (this.monuments.size) {
      x0 = Math.min(x0, origin.x)
      z0 = Math.min(z0, origin.z)
      x1 = Math.max(x1, origin.x)
      z1 = Math.max(z1, origin.z)
    }
    // Move the window only when its breathing room is exhausted.
    if (x0 >= this.left + 2 && x1 <= this.right - 2 && z0 >= this.near + 2 && z1 <= this.far - 2) return
    this.left = x0 - 6
    this.right = x1 + 6
    this.near = z0 - 6
    this.far = z1 + 6
    this.pave()
    for (const refresh of this.banks) refresh(this.left, this.near, this.right, this.far)
  }
}

// Retain immutable source transforms. A move copies the visible subset into
// the same GPU buffers, using a single update range per instance attribute.
function vegetationBank(
  mesh: THREE.InstancedMesh,
  plots?: { mask: number; classify(x: number, z: number): number },
  monument?: { source: THREE.InstancedMesh; reach: Float32Array },
) {
  const count = mesh.count,
    m = mesh.instanceMatrix,
    c = mesh.instanceColor
  const original = monument?.source.instanceMatrix.array ?? m.array.slice(0, count * 16),
    tints = c?.array.slice(0, count * 3)
  const footprint = plots ? new Uint16Array(count) : undefined
  if (footprint && plots) {
    for (let i = 0; i < count; i++) footprint[i] = plots.classify(original[i * 16 + 12], original[i * 16 + 14])
  }
  m.setUsage(THREE.DynamicDrawUsage)
  c?.setUsage(THREE.DynamicDrawUsage)
  mesh.frustumCulled = false
  return (left: number, near: number, right: number, far: number) => {
    let n = 0
    const cleared = plots?.mask ?? 0
    const dst = m.array, tint = c?.array
    for (let i = 0; i < count; i++) {
      const x = original[i * 16 + 12], z = original[i * 16 + 14]
      const pad = monument ? monument.reach[i] : 0
      if (x + pad < left || x - pad > right || z + pad < near || z - pad > far || (cleared && (footprint![i] & cleared))) continue
      // Fixed-width copy avoids a temporary subarray per tuft during a pan.
      const a = i * 16, b = n * 16
      dst[b] = original[a]
      dst[b + 1] = original[a + 1]
      dst[b + 2] = original[a + 2]
      dst[b + 3] = original[a + 3]
      dst[b + 4] = original[a + 4]
      dst[b + 5] = original[a + 5]
      dst[b + 6] = original[a + 6]
      dst[b + 7] = original[a + 7]
      dst[b + 8] = original[a + 8]
      dst[b + 9] = original[a + 9]
      dst[b + 10] = original[a + 10]
      dst[b + 11] = original[a + 11]
      dst[b + 12] = x
      dst[b + 13] = original[a + 13]
      dst[b + 14] = z
      dst[b + 15] = original[a + 15]
      if (tint && tints) {
        tint[n * 3] = tints[i * 3]
        tint[n * 3 + 1] = tints[i * 3 + 1]
        tint[n * 3 + 2] = tints[i * 3 + 2]
      }
      n++
    }
    mesh.count = n
    if (!n) return
    m.clearUpdateRanges()
    upload(m, 0, n)
    if (c) {
      c.clearUpdateRanges()
      upload(c, 0, n)
    }
  }
}
