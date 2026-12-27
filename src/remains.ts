/** A severed piece keeps its source texture, cut plane, cap and skinning.
 * At rest it occupies a fraction of a standing actor's screen area. Give
 * the impact and airborne silhouettes their full budget. Hysteresis keeps
 * adjacent frames from swapping meshes while Liv circles the same patch.
 */
export function remainsFar(
  distanceSq: number, detail: number, size: number, loose: boolean,
  settled: boolean, age: number, previous: boolean,
) {
  const scale = !settled || age < .48 || detail >= 20
    ? 1
    : Math.min(1, (loose ? .39 : .63) * Math.max(.83, size / 1.94))
  const limit = detail * scale * (previous ? .91 : 1)
  return distanceSq > limit * limit
}
