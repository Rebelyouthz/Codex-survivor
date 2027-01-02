import { InstancedMesh, type BufferGeometry, type InstancedBufferAttribute, type Material } from 'three'

// Three updates every matrix, even for an invisible pool with no live
// instances. Never suppress child transforms. A move of the parent while
// empty must be reflected on the first frame back, even without force.
export class InstancePool<G extends BufferGeometry = BufferGeometry, M extends Material | Material[] = Material | Material[]> extends InstancedMesh<G, M> {
  override updateMatrixWorld(force?: boolean) {
    if (this.count === 0 && !this.children.length) {
      this.matrixWorldNeedsUpdate = true
      return
    }
    super.updateMatrixWorld(force)
  }
}

// Merge with any changes still waiting for the renderer (e.g. while hidden).
export function upload(attr: InstancedBufferAttribute, first: number, end: number) {
  if (end <= first) return
  const start = first * attr.itemSize
  const limit = end * attr.itemSize
  const pending = attr.updateRanges[0]
  if (pending) {
    const right = Math.max(limit, pending.start + pending.count)
    pending.start = Math.min(start, pending.start)
    pending.count = right - pending.start
  } else attr.addUpdateRange(start, limit - start)
  attr.needsUpdate = true
}

// For batches rebuilt from slot zero. Mesh.count is also the GPU draw count.
export function uploadBatch(mesh: InstancedMesh) {
  if (!mesh.count) return
  upload(mesh.instanceMatrix, 0, mesh.count)
  if (mesh.instanceColor) upload(mesh.instanceColor, 0, mesh.count)
}
