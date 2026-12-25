import * as THREE from 'three'

/**
 * Three.js renders every shadow caster that lacks its own depth material with
 * one shared MeshDepthMaterial. That material's shader variant depends on the
 * caster (plain, instanced, per-instance colour, skinned, morphs, side, texture
 * map), so a mixed scene makes the renderer re-select a program for most
 * casters in every shadow pass. Give each caster layout its own depth material
 * so every variant keeps one fixed program.
 */
const variants = new Map<number, THREE.MeshDepthMaterial>()

function layout(mesh: THREE.Mesh, material: THREE.Material): number | undefined {
  // Three builds its own per-material variant for these; leave them alone.
  const textured = material as THREE.Material & { map?: unknown; alphaMap?: unknown; displacementMap?: unknown }
  if (
    material.alphaTest > 0 ||
    material.alphaToCoverage ||
    textured.displacementMap ||
    (material.clippingPlanes && material.clippingPlanes.length)
  )
    return
  const instanced = (mesh as THREE.InstancedMesh).isInstancedMesh === true
  const colored = instanced && (mesh as THREE.InstancedMesh).instanceColor !== null
  const skinned = (mesh as THREE.SkinnedMesh).isSkinnedMesh === true
  const morphs = mesh.geometry.morphAttributes.position?.length ?? 0
  const side = material.shadowSide ?? material.side
  // Three side values and five independent flags. Keep the morph count
  // outside the bit field so the high bits are never truncated to int32.
  const flags =
    (instanced ? 1 : 0) | (colored ? 2 : 0) | (skinned ? 4 : 0) |
    (textured.map ? 8 : 0) | (textured.alphaMap ? 16 : 0)
  return morphs * 128 + side * 32 + flags
}

export function stabilizeShadowCaster(object: THREE.Object3D): void {
  const mesh = object as THREE.Mesh
  if (!mesh.isMesh || !mesh.castShadow) return
  const material = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material
  if (!material) return
  const key = layout(mesh, material)
  const current = mesh.customDepthMaterial
  if (current && current.userData.layout === key) return
  // Only replace depth materials this module created.
  if (current && current.userData.layout === undefined) return
  if (key === undefined) {
    if (current) mesh.customDepthMaterial = undefined
    return
  }
  let depth = variants.get(key)
  if (!depth) {
    depth = new THREE.MeshDepthMaterial()
    depth.userData.layout = key
    variants.set(key, depth)
  }
  mesh.customDepthMaterial = depth
}

/** Walk the scene and pin each shadow caster to a depth material for its layout. */
export function stabilizeShadowCasters(root: THREE.Object3D): void {
  root.traverse(stabilizeShadowCaster)
}
