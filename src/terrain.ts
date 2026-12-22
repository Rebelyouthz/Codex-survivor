import * as THREE from 'three'
import type { Biome } from './world.ts'
import { matte } from './shading.ts'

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
    default:
      return 'stone'
  }
}
export type Surface = ReturnType<typeof surfaceFor>

// Vertex-scale weather masks keep the large cloud and canopy bands cheap.
// Wet hollows share the ground material and the shadow from the live sun.
export function weatherGround(material: THREE.MeshStandardMaterial, surface: Surface, time: { value: number }) {
  // Only wet ground shines.
  if (surface !== 'rain') matte(material)
  if (surface === 'stone') return
  material.customProgramCacheKey = () => surface
  material.onBeforeCompile = (shader) => {
    shader.uniforms.seasonTime = time
    shader.vertexShader =
      'uniform float seasonTime;varying vec3 weatherMask;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
   vec2 worldXZ=position.xz;
   float cloud=sin(dot(worldXZ,vec2(.4,.23))+seasonTime*.37)
     +sin(dot(worldXZ,vec2(-.21,.64))+seasonTime*.22);
   float hollow=sin(worldXZ.x*1.22+sin(worldXZ.y*1.84))+
     cos(worldXZ.y*1.56+sin(worldXZ.x*.9))+.46*sin(worldXZ.x*3.1-worldXZ.y*.87);
   weatherMask=vec3(cloud,hollow,sin(worldXZ.x*1.23+worldXZ.y*.91+seasonTime*.47));
  `,
      )
    const pattern = {
      rain: `float wet=smoothstep(1.09,1.31,weatherMask.y+grain*.79);
    diffuseColor.rgb*=mix(.78,1.22,lightPatch);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.039,.099,.107)+vec3(.04,.073,.087)*(weatherMask.z+.6+grain),wet*.73);
    diffuseColor.rgb+=vec3(.12,.19,.2)*wet*smoothstep(.22,.38,grain)*lightPatch;`,
      grass: `diffuseColor.rgb*=mix(.67,1.33,lightPatch);
    diffuseColor.rgb+=vec3(.12,.067,.012)*smoothstep(.72,1.29,weatherMask.y+grain)*lightPatch;`,
      sand: `diffuseColor.rgb*=mix(.78,1.18,lightPatch);
    diffuseColor.rgb+=vec3(.08,.039,.012)*smoothstep(.51,1.32,weatherMask.y)*(.55+.45*weatherMask.z);`,
      snow: `diffuseColor.rgb*=mix(vec3(.64,.8,1.),vec3(1.07,1.15,1.19),lightPatch);
    diffuseColor.rgb+=vec3(.25,.42,.48)*smoothstep(.31,.44,grain)*smoothstep(.27,.96,weatherMask.z);`,
    }
    shader.fragmentShader =
      'varying vec3 weatherMask;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
   float lightPatch=smoothstep(-1.28,1.63,weatherMask.x);
   float grain=(texture2D(map,vMapUv*1.47).r-.77)*2.1;
   ${pattern[surface]}`,
      )
    if (surface === 'rain')
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.24,wet);',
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
    this.cursor = (this.cursor + 1) % this.steps.count
    this.steps.needsUpdate = true
    const g = this.mesh.geometry as THREE.InstancedBufferGeometry
    g.instanceCount = Math.min(this.steps.count, g.instanceCount + 1)
  }
}

// Camera footprint on the flat playfield. A row is contiguous in Three's
// PlaneGeometry index. Skip invisible rows without rebuilding the terrain.
export class GroundWindow {
  private ray = new THREE.Vector3()
  private banks: ReturnType<typeof vegetationBank>[] = []
  /** The ground in view, with six metres to spare on every side. */
  left = Infinity
  right = -Infinity
  near = Infinity
  far = -Infinity
  private floor: THREE.PlaneGeometry
  constructor(ground: THREE.PlaneGeometry) {
    this.floor = ground
  }
  register(...meshes: THREE.InstancedMesh[]) {
    this.banks.push(...meshes.map(vegetationBank))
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
    const { height, widthSegments, heightSegments } = this.floor.parameters
    const start = Math.max(0, Math.floor(((z0 - 4) / height + 0.5) * heightSegments))
    const end = Math.min(heightSegments, Math.ceil(((z1 + 4) / height + 0.5) * heightSegments))
    this.floor.setDrawRange(start * widthSegments * 6, Math.max(0, end - start) * widthSegments * 6)
    // Move the vegetation window only when its breathing room is exhausted.
    if (x0 >= this.left + 2 && x1 <= this.right - 2 && z0 >= this.near + 2 && z1 <= this.far - 2) return
    this.left = x0 - 6
    this.right = x1 + 6
    this.near = z0 - 6
    this.far = z1 + 6
    for (const refresh of this.banks) refresh(this.left, this.near, this.right, this.far)
  }
}

// Retain immutable source transforms. A move copies the visible subset into
// the same GPU buffers, using a single update range per instance attribute.
function vegetationBank(mesh: THREE.InstancedMesh) {
  const count = mesh.count,
    m = mesh.instanceMatrix,
    c = mesh.instanceColor!
  const original = m.array.slice(0, count * 16),
    tints = c.array.slice(0, count * 3)
  m.setUsage(THREE.DynamicDrawUsage)
  c.setUsage(THREE.DynamicDrawUsage)
  mesh.frustumCulled = false
  return (left: number, near: number, right: number, far: number) => {
    let n = 0
    for (let i = 0; i < count; i++) {
      const x = original[i * 16 + 12],
        z = original[i * 16 + 14]
      if (x < left || x > right || z < near || z > far) continue
      for (let j = 0; j < 16; j++) m.array[n * 16 + j] = original[i * 16 + j]
      for (let j = 0; j < 3; j++) c.array[n * 3 + j] = tints[i * 3 + j]
      n++
    }
    mesh.count = n
    if (!n) return
    m.clearUpdateRanges()
    m.addUpdateRange(0, n * 16)
    m.needsUpdate = true
    c.clearUpdateRanges()
    c.addUpdateRange(0, n * 3)
    c.needsUpdate = true
  }
}
