import { ShaderChunk } from 'three'

/**
 * Three r182 corrects every highlight for light that bounces twice inside a rough surface. That is two table
 * lookups per light and four more for a surrounding picture, in every pixel of every lit thing, and this game
 * has four to six lights and no surrounding picture at all. On a phone most of a frame went there, and the
 * phone grew warm and slowed down. The same light, without the lookups:
 *
 * - the bounce comes from a curve that follows the table within two percent,
 * - without a surrounding picture its part is skipped, for it only ever added zero,
 * - a surface marked `MATTE` has no highlight to work out.
 */
const DIRECT =
  'reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );'
const INDIRECT = '#define RE_IndirectSpecular		RE_IndirectSpecular_Physical'

export function lightenShading(chunk: { lights_physical_pars_fragment: string } = ShaderChunk) {
  const source = chunk.lights_physical_pars_fragment
  // A later Three may word it differently. Then its own shading simply stays.
  if (!source.includes(DIRECT) || !source.includes(INDIRECT)) return false
  chunk.lights_physical_pars_fragment = source
    .replace(
      DIRECT,
      `#ifndef MATTE
    if ( dotNL > 0.0 )
      reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )
        * ( 1.0 + material.specularColorBlended * material.roughness * material.roughness * 0.62 );
  #endif`,
    )
    .replace(INDIRECT, `#if defined( USE_ENVMAP ) || defined( USE_LIGHTPROBE_VOLUME )\n${INDIRECT}\n#endif`)
  return true
}

/** Dry stone, grass, snow and sand: light spreads evenly, and no eye finds the missing highlight. */
export function matte<T extends { defines?: Record<string, unknown> }>(material: T): T {
  material.defines = { ...material.defines, MATTE: '' }
  return material
}

lightenShading()

// The five PCF taps share one per-pixel rotation. Factor it out of the
// golden-angle sequence. Keep Three's radii, noise, weights and sample order.
export function rotateShadowKernel(chunk: Pick<typeof ShaderChunk, 'shadowmap_pars_fragment'> = ShaderChunk) {
  const source = chunk.shadowmap_pars_fragment
  const phi = 'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;'
  const start = source.indexOf(phi)
  const end = source.indexOf(') * 0.2;', start)
  if (start < 0 || end < 0 || !source.includes('goldenAngle = 2.399963229728653;')) return false
  let kernel = source.slice(start, end)
  for (let i = 0; i < 5; i++) {
    const sample = 'vogelDiskSample( ' + i + ', 5, phi ) * radius'
    if (!kernel.includes(sample)) return false
    const radius = Math.sqrt((i + 0.5) / 5),
      angle = i * 2.399963229728653
    const x = (radius * Math.cos(angle)).toFixed(12),
      y = (radius * Math.sin(angle)).toFixed(12)
    kernel = kernel.replace(sample, 'disk * vec2( ' + x + ', ' + y + ' )')
  }
  chunk.shadowmap_pars_fragment =
    source.slice(0, start) +
    kernel.replace(
      phi,
      phi +
        `
    vec2 basis=vec2(cos(phi),sin(phi))*radius;
    mat2 disk=mat2(basis,vec2(-basis.y,basis.x));`,
    ) +
    source.slice(end)
  return true
}

rotateShadowKernel()
