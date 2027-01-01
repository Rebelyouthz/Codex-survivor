import { Color, Vector4 } from 'three'
import { afterTargets } from './afterRoutes.ts'
import type { Shore } from './terrain.ts'

// These replace the old rain and abbey equations in the existing material.
// The turbulence, footfall, shadow and normal inputs are still shared. Two
// programs cover every coast, with the local constants set once on entry.
const pool = /* glsl */ `
  vec2 bed = vec2(dot(groundAt, tide.xy), dot(groundAt, vec2(-tide.y,tide.x)));
  float inlet = sin(bed.y*1.41+sin(bed.x*tide.z)*1.13)
    + .72*cos(bed.x*tide.z*1.68+bed.y*.42) + .29*sin(bed.x*2.08-bed.y*2.93);
  float wet = smoothstep(tide.w,tide.w+.33,inlet+.68*grain);
  float bank = wet*(1.-wet);
  diffuseColor.rgb *= mix(.74,1.19,lightPatch)*(1.-1.16*bank);
  vec3 reflected = shoal*(.69+.38*lightPatch+.24*weatherMask.y+.29*grain);
  diffuseColor.rgb = mix(diffuseColor.rgb,reflected,wet*.84);
  diffuseColor.rgb += vec3(.12,.167,.18)*wet*smoothstep(.22,.38,grain)*lightPatch;
`

const current = /* glsl */ `
  vec2 drift = groundAt + .39*trodden.xy;
  vec2 swell = vec2(dot(drift,tide.xy),dot(drift,vec2(-tide.y,tide.x)))*tide.z;
  float t = seasonTime*tide.w;
  float eddy = sin(.87*swell.x+.37*swell.y+.41*t);
  float q1 = sin(2.18*swell.y + 1.91*eddy + .39*weatherMask.y - t);
  float q2 = sin(1.34*swell.x+5.73*swell.y+1.63*eddy+1.24*weatherMask.y+.89*t);
  float glint = sin(1.83*swell.x+14.28*swell.y+2.56*q1+1.97*q2+grain-t);
  float wave = .46*q1+.32*q2+.22*glint;
  float deep = smoothstep(-1.22,1.27,eddy+.42*q1+.31*q2);
  float crest = smoothstep(.59,.96,wave+grain*.53);
  diffuseColor.rgb *= mix(vec3(.48,.62,.56),vec3(.11,.23,.31),deep);
  diffuseColor.rgb += shoal*(.75+.29*lightPatch+.47*wave-.32*deep);

  // Split a narrow light path under the real fixtures at the head of the
  // approach. A crossing foot displaces both the water and its reflection.
  vec2 ray = drift - mooring.xy;
  // The emissive part of a sunlit crest can erase the baked shadow
  // under the skiff, particularly with live shadows off. Dim both
  // components in the water itself. No additional mesh or texture.
  float shelter = 1.;
  if (keel > 0.) {
    vec2 foot = vec2(ray.x*.311,(ray.y+ray.x*.087)*.92);
    shelter -= keel*max(0.,1.-dot(foot,foot));
    diffuseColor.rgb *= shelter;
  }
  float path = max(0.,1.-abs(abs(ray.x+.31*q1-.42*q2)-mooring.z)*.88);
  float shine = path*path*max(0.,1.-abs(ray.y-3.1)*.172);
  float wake = clamp(1.2*trodden.z + .61*length(trodden.xy),0.,1.);
  vec3 alive = harbourLight*shine*(.037+.73*smoothstep(.31,.89,wave+grain*.41+.14*glint))
    + vec3(.71,.91,.94)*crest*mooring.w*(.18+.82*lightPatch)
    + vec3(.14,.41,.42)*wake*wake*(.51+.32*q1);
  alive *= shelter;
`

function marsh(tint: number, x: number, y: number, period: number, edge: number): Shore {
  return {
    surface: 'rain',
    pattern: pool,
    header: 'uniform vec4 tide; uniform vec3 shoal;\n',
    uniforms: { tide: { value: new Vector4(x, y, period, edge) }, shoal: { value: new Color(tint) } },
  }
}

function bay(
  tint: number,
  x: number,
  y: number,
  period: number,
  speed: number,
  foam: number,
  originX: number,
  originY: number,
  offset: number,
  light: number,
  keel = 0,
): Shore {
  return {
    surface: 'flood',
    pattern: current,
    header: 'uniform float keel; uniform vec4 tide, mooring; uniform vec3 shoal, harbourLight;\n',
    uniforms: {
      tide: { value: new Vector4(x, y, period, speed) },
      shoal: { value: new Color(tint) },
      mooring: { value: new Vector4(originX, originY, offset, foam) },
      harbourLight: { value: new Color(light) },
      keel: { value: keel },
    },
  }
}

export function shore(index: number, phase: number) {
  if (index === 0) {
    // Wind-run peat pools graduate from copper dusk to the blue meridian.
    if (phase === 1) return marsh(0x865948, 0.87, 0.49, 0.59, 1.01)
    if (phase === 2) return marsh(0x4b6664, 0.96, -0.28, 0.44, 0.79)
    return marsh(0x574e7b, 0.74, 0.67, 0.67, 0.94)
  }
  if (index === 17 && phase === 1) return marsh(0x315e51, 0.58, 0.814, 0.78, 1.24)
  if (index === 3 && phase === 2) return marsh(0x526653, 0.61, -0.79, 1.32, 1.26)
  if (index === 7 && phase !== 3)
    return phase === 1 ? marsh(0x306364, 0.64, -0.77, 0.33, 0.32) : marsh(0x476665, 0.85, -0.53, 0.39, 0.86)
  const { x, y } = afterTargets(index)[phase - 1]
  if (index === 18 && phase === 2) return bay(0x168994, 0.76, 0.65, 1.07, 0.93, 0.28, x, y - 6.32, 1.8, 0xffcf6b, .65)
  if (index === 16 && phase === 1) return bay(0x207e83, 0.95, 0.31, 1.18, 0.86, 0.22, x, y - 5.3, 3.75, 0xffcb69)
  if (index === 16 && phase === 3) return bay(0x153768, 0.93, -0.37, 1.58, 0.97, 0.12, x, y - 5.9, 0, 0x57ffbd)
  if (index === 2 && phase === 1) return bay(0x1d5158, 0.91, -0.41, 1.32, 1.09, 0.34, x + 2.9, y - 5.06, 0, 0xffa34a)
  if (index === 3 && phase === 3) return bay(0x254375, 0.81, 0.59, 0.96, 0.78, 0.192, x, y - 5.811, 0, 0xffc069)
  if (index === 4 && phase === 1) return bay(0x286961, 0.99, 0.14, 1.56, 0.54, 0.11, x, y - 5.08, 3.98, 0xffb248)
  if (index === 4 && phase === 3) return bay(0x2a3875, 0.97, -0.24, 1.36, 0.71, 0.12, x, y - 6.46, 2.819, 0xf7a642)
  if (index === 7 && phase === 3) return bay(0x31535b, 0.78, 0.63, 1.17, 1.19, 0.3, x, y - 5.52, 1.28, 0xff7638)
}
