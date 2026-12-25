import * as THREE from 'three'

// Each record begins with the reaction tint, followed by three RGBA rows
// per affine joint. Sixteen records fit in a WebGL2 texture row even on a
// device with the minimum 2048-pixel limit. Rows never straddle an upload.
const BONES = 32
const TEXELS = 1 + BONES * 3
const PER_ROW = 16
const WIDTH = TEXELS * PER_ROW
const STRIDE = TEXELS * 4

const skin = /* glsl */ `
uniform highp sampler2D weaverPalette;
attribute vec4 skinIndex;
attribute vec4 skinWeight;

mat3x4 weaverPose(ivec2 base) {
  mat3x4 pose = mat3x4(0.0);
  for (int i = 0; i < 4; ++i) {
    if (skinWeight[i] <= 0.) continue;
    ivec2 at = base + ivec2(1 + 3 * int(skinIndex[i]), 0);
    pose += skinWeight[i] * mat3x4(
      texelFetch(weaverPalette, at, 0),
      texelFetch(weaverPalette, at + ivec2(1, 0), 0),
      texelFetch(weaverPalette, at + ivec2(2, 0), 0)
    );
  }
  return pose;
}
`

function bindPalette(material: THREE.Material, palette: THREE.DataTexture, shaded: boolean) {
  material.customProgramCacheKey = () => (shaded ? 'weaver-lit' : 'weaver-depth')
  material.onBeforeCompile = (shader) => {
    shader.uniforms.weaverPalette = { value: palette }
    // Both passes read exactly the same joints. Instance matrices stay at
    // identity, so Three still applies the enclosing scene's transform once.
    shader.vertexShader =
      skin +
      shader.vertexShader
        .replace(
          '#include <skinbase_vertex>',
          `ivec2 recordBase = ivec2((gl_InstanceID % ${PER_ROW}) * ${TEXELS}, gl_InstanceID / ${PER_ROW});
         mat3x4 pose = weaverPose(recordBase);
         ${shaded ? 'vWeaverTint = texelFetch(weaverPalette, recordBase, 0).rgb;' : ''}`,
        )
        .replace('#include <skinning_vertex>', 'transformed = vec4(transformed, 1.) * pose;')
    if (!shaded) return
    shader.vertexShader =
      'flat varying vec3 vWeaverTint;\n' +
      shader.vertexShader.replace('#include <skinnormal_vertex>', 'objectNormal = vec4(objectNormal, 0.) * pose;')
    shader.fragmentShader =
      'flat varying vec3 vWeaverTint;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `// Cool edge light separates overlapping legs in deep shadow.
       float edge = 1. - clamp(normal.z, 0., 1.);
       outgoingLight += diffuseColor.rgb * 0.38 + vec3(0.048, 0.075, 0.087) * edge * edge;
       outgoingLight = outgoingLight * (1. + min(0., vWeaverTint.r)) + max(vWeaverTint, vec3(0.));
       #include <opaque_fragment>`,
      )
  }
}

/** One indexed draw per pass for the whole brood. Owns the geometry and map. */
export class WeaverBatch {
  readonly mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshLambertMaterial>
  private readonly depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking })
  private readonly pixels: Float32Array
  private readonly palette: THREE.DataTexture
  private readonly ranges: { start: number; count: number }[]

  constructor(geometry: THREE.BufferGeometry, map: THREE.Texture, capacity: number) {
    const height = Math.ceil(capacity / PER_ROW)
    this.pixels = new Float32Array(WIDTH * height * 4)
    this.palette = new THREE.DataTexture(this.pixels, WIDTH, height, THREE.RGBAFormat, THREE.FloatType)
    this.ranges = Array.from({ length: height }, (_, i) => ({ start: i * WIDTH * 4, count: 0 }))
    const material = new THREE.MeshLambertMaterial({ map })
    bindPalette(material, this.palette, true)
    bindPalette(this.depth, this.palette, false)
    const mesh = new THREE.InstancedMesh(geometry, material, capacity)
    mesh.name = 'Weavers'
    mesh.castShadow = mesh.receiveShadow = true
    mesh.customDepthMaterial = this.depth
    mesh.frustumCulled = false
    this.mesh = mesh
    this.begin()
  }

  begin() {
    this.mesh.count = 0
    this.mesh.visible = false
    this.palette.clearUpdateRanges()
  }

  /** Matrices include the pose and inverse bind, expressed in the batch's space. */
  add(joints: readonly THREE.Matrix4[], tint: THREE.Color) {
    if (this.mesh.count >= this.mesh.instanceMatrix.count) return false
    if (!joints.length || joints.length > BONES) throw new RangeError('Weaver rigs support 1–32 joints')
    const dst = this.pixels
    let at = this.mesh.count++ * STRIDE
    dst[at] = tint.r
    dst[at + 1] = tint.g
    dst[at + 2] = tint.b
    at += 4
    for (let i = 0; i < joints.length; i++) {
      const m = joints[i].elements
      for (let row = 0; row < 3; row++) {
        dst[at++] = m[row]
        dst[at++] = m[row + 4]
        dst[at++] = m[row + 8]
        dst[at++] = m[row + 12]
      }
    }
    return true
  }

  finish() {
    const count = this.mesh.count
    this.mesh.visible = count > 0
    if (!count) return
    // Three clears updateRanges after upload. Reuse the objects across frames.
    for (let row = 0, left = count; left > 0; row++, left -= PER_ROW) {
      const range = this.ranges[row]
      range.count = Math.min(left, PER_ROW) * STRIDE
      this.palette.updateRanges[row] = range
    }
    this.palette.needsUpdate = true
  }

  dispose() {
    this.mesh.removeFromParent()
    this.mesh.dispose()
    this.mesh.geometry.dispose()
    this.mesh.material.map?.dispose()
    this.mesh.material.dispose()
    this.depth.dispose()
    this.palette.dispose()
  }
}
