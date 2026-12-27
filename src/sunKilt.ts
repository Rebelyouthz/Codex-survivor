import type { SkinnedMesh } from 'three'

// The export has auxiliary skirt chains, but no animation tracks for them.
// Carry each skirt panel on its own thigh, retaining the attachment at the
// belt and a little give across the rear seam. Done once before partition().
export function fitKilt(mesh: SkinnedMesh) {
  const { position, skinWeight, skinIndex } = mesh.geometry.attributes
  const bones = mesh.skeleton.bones
  const find = (name: string) => bones.findIndex(b => b.name.endsWith(name))
  const left = find('LeftUpLeg'), right = find('RightUpLeg'), hips = find('Hips')
  if (Math.min(left, right, hips) < 0) return
  const cloth = bones.map(b => /^Bone_0(0[5-9]|[12]\d|3[0-3])$/.test(b.name))
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i)
    if (y > 2.03 || y < .86) continue
    let panel = 0
    for (let j = 0; j < 4; j++)
      if (cloth[skinIndex.getComponent(i, j)]) panel += skinWeight.getComponent(i, j)
    if (panel < .15) continue
    const x = position.getX(i)
    const release = Math.max(0, Math.min(1, (2.03 - y) / .37))
    const side = Math.max(-1, Math.min(1, x / (position.getZ(i) < 0 ? .27 : .07)))
    const follow = release * release * (3 - 2 * release)
    skinIndex.setXYZW(i, hips, left, right, 0)
    skinWeight.setXYZW(i, 1 - follow, follow * (.5 + .5 * side), follow * (.5 - .5 * side), 0)
  }
}
