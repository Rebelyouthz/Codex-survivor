import { BufferAttribute, DynamicDrawUsage, type BufferGeometry, type Mesh } from 'three'

type Rotor = 'wheel' | 'hammer' | 'stone'
type Pivot = { rotor: Rotor; x: number; y: number; z: number }
type Spark = { spark: number; mill: boolean }
type Movement = Pivot | Spark

/** Mark parts before construction. They move only once the house has settled. */
export function turning(rotor: Rotor, x: number, y: number, z: number) {
  const pivot: Pivot = { rotor, x, y, z }
  return (part: Mesh) => {
    part.userData.drive = pivot
  }
}

export function sparks(part: Mesh, spark: number, mill: boolean) {
  part.userData.drive = { spark, mill } satisfies Spark
}

/** Two opposed cams per turn. The beam rises slowly, releases, hits the
 * billet and rebounds once. An absolute clock keeps skipped frames in phase. */
export function hammerLift(phase: number) {
  if (phase < 0.13) return 0.064 * Math.sin((phase / 0.13) * Math.PI) * (1 - phase / 0.13)
  if (phase < 0.24) return 0
  if (phase < 0.77) {
    const t = (phase - 0.24) / 0.53
    return 0.62 * t * t * (3 - 2 * t)
  }
  const t = (phase - 0.77) / 0.23
  return 0.62 * (1 - t * t)
}

type Span = { start: number; end: number; motion: Movement }

/** Only moving vertices are kept in a rest pose. Reuse the building's
 * existing materials, shadow pass and cutaway, one transfer per attribute. */
export function bindDrive(geometry: BufferGeometry, parts: readonly Mesh[]) {
  const spans: Span[] = []
  let offset = 0
  for (const part of parts) {
    const end = offset + part.geometry.attributes.position.count * 3
    const motion: Movement | undefined = part.userData.drive
    if (motion) {
      const prev = spans.at(-1)
      if (prev && prev.motion === motion && prev.end === offset) prev.end = end
      else spans.push({ start: offset, end, motion })
    }
    offset = end
  }
  if (!spans.length) return
  const base = spans[0].start,
    limit = spans.at(-1)!.end
  const position = geometry.attributes.position as BufferAttribute
  const normal = geometry.attributes.normal as BufferAttribute
  const rest = position.array.slice(base, limit)
  const lit = spans.some((s) => 'rotor' in s.motion)
  const normals = lit ? normal.array.slice(base, limit) : undefined
  position.setUsage(DynamicDrawUsage)
  if (lit) normal.setUsage(DynamicDrawUsage)
  // The rotating mass stays inside the smithy. Include the spark tails in
  // frustum tests regardless of which phase was rendered first.
  geometry.computeBoundingSphere()
  geometry.boundingSphere!.radius += 0.6
  function dirty(a: BufferAttribute) {
    if (!a.updateRanges.length) a.addUpdateRange(base, limit - base)
    a.needsUpdate = true
  }
  const pos = position.array,
    norm = normal.array
  return (seconds: number) => {
    const cycle = seconds * 0.92
    const phase = cycle - Math.floor(cycle)
    for (const { start, end, motion } of spans) {
      if ('spark' in motion) {
        const { spark: i, mill } = motion
        const age = mill ? (cycle * 3 + i * 0.38197) % 1 : (phase - (i % 3) * 0.009) * 3.2
        if (age < 0 || age > 1) {
          pos.fill(0, start, end)
          continue
        }
        const life = 1 - age
        const dx = (mill ? 0.045 + (i % 5) * 0.041 : 0.29 + (i % 5) * 0.074) * (i % 2 ? -1 : 1)
        const rise = mill ? 0.12 + (i % 4) * 0.048 : 0.42 + (i % 4) * 0.25
        const gravity = mill ? 0.93 : 1.38
        const dz = (mill ? 0.52 : 0.25) + (i % 7) * 0.046
        const anchor = start - base
        // Local Z runs along the spark. Stretch it along the instantaneous
        // tangent of the parabola so it turns downwards as it cools.
        const x = rest[anchor] + dx * age
        const y = rest[anchor + 1] + age * (rise - gravity * age)
        const z = rest[anchor + 2] + dz * age
        for (let j = start; j < end; j += 3) {
          const k = j - base
          const trail = (rest[k + 2] - rest[anchor + 2]) * life
          pos[j] = x + (rest[k] - rest[anchor]) * life + dx * trail
          pos[j + 1] = y + (rest[k + 1] - rest[anchor + 1]) * life + (rise - 2 * gravity * age) * trail
          pos[j + 2] = z + dz * trail
        }
        continue
      }
      const horizontal = motion.rotor === 'stone'
      const angle = horizontal ? cycle * Math.PI * 4 : motion.rotor === 'wheel' ? -cycle * Math.PI : hammerLift(phase)
      const c = Math.cos(angle),
        s = Math.sin(angle)
      const u = horizontal ? motion.y : motion.x,
        v = horizontal ? motion.z : motion.y
      for (let j = start + (horizontal ? 1 : 0); j < end; j += 3) {
        const k = j - base
        const a = rest[k] - u,
          b = rest[k + 1] - v
        pos[j] = u + a * c - b * s
        pos[j + 1] = v + a * s + b * c
        norm[j] = normals![k] * c - normals![k + 1] * s
        norm[j + 1] = normals![k] * s + normals![k + 1] * c
      }
    }
    dirty(position)
    if (lit) dirty(normal)
  }
}
