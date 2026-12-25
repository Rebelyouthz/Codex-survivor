import type { InstancedBufferAttribute, InstancedMesh } from 'three'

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
