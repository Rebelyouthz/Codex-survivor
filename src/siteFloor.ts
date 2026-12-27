import type { Site } from './landmarks.ts'
import { courts } from './tepePlan.ts'

// Work in the same oriented ovals as the excavation. Bake the coefficients
// here so the shader only needs one matrix multiply and dot per court.
const pits = courts.map((q,i) => {
  const basis = [q.c/q.rx,q.s/q.rz,-q.s/q.rx,q.c/q.rz].map(n => n.toFixed(7)).join(',')
  return `vec2 pit${i}=mat2(${basis})*(groundAt-vec2(${q.x}.,${q.z}.));
    court=min(court,dot(pit${i},pit${i}));`
}).join('\n')

/**
 * Worked ground for the campaign. One static snippet is selected when the
 * level is built, before the ground is lit. Use metre coordinates so the
 * details meet the rails, rows of columns and shaft rims at any zoom.
 * Nothing here needs its own surface, texture upload or animation clock.
 */
const courses = /* glsl */ `
  // Stagger the joints of dressed stone. A fine bevel faces the low sun.
  vec2 tile = groundAt * vec2(.5,.8);
  tile.x += .5*mod(floor(tile.y),2.);
  vec2 localTile = fract(tile);
  vec2 gap = min(localTile,1.-localTile)*vec2(2.,1.25);
  float joint = min(gap.x,gap.y)+.018*grain;
  float edge = smoothstep(.008,.047,joint);
  float worn = edge*(1.-smoothstep(.043,.092,joint));
  float facing = gap.x<gap.y ? localTile.x : localTile.y;
  float slab = fract(dot(floor(tile), vec2(.172,.611)));
  float stone = mix(.39,.89+.22*slab,edge)+worn*(.35-.53*facing);
`

export const SITE_FLOOR: Partial<Record<Site,string>> = {
  // Before the vault opened up this was a working quarry. Pale fines in
  // the ballast, rust at the ends of the ties and ruts from barrows.
  quarry: /* glsl */ `
    float track = abs(groundAt.x - 2.*sin(groundAt.y*.11));
    float bed = 1.-smoothstep(1.05,1.8,track+.44*grain);
    float wear = abs(track-1.44+.09*sin(groundAt.y*.91));
    float trail = 1.-smoothstep(.02,.23,wear+grain*.08);
    diffuseColor.rgb *= 1.+.27*bed+grain*.68;
    diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.21,.125,.065)*(1.+grain),trail*.42);
    diffuseColor.rgb += vec3(.092,.077,.055) * bed*smoothstep(-.1,.18,grain);
  `,
  vault: courses + /* glsl */ `
    float radius = length(groundAt);
    float channel = abs(fract((radius+.046)/4.55)-.5)*4.55;
    float rim = abs(channel-.092);
    float band = 1.-smoothstep(.15,.23,channel);
    vec3 plate = diffuseColor.rgb*stone;
    plate = mix(plate,vec3(.015,.033,.037),band*.62);
    float seam = (1.-smoothstep(.005,.042,rim+grain*.012))*(.56+grain)*smoothstep(3.,7.,radius);
    plate += vec3(.104,.145,.096)*seam;
    diffuseColor.rgb = plate;
  `,
  // Set a processional path between the pairs of black obelisks. Its square
  // fret repeats every metre. Worn gilding gives way to sand at the margins.
  pyramid: courses + /* glsl */ `
    float x = abs(groundAt.x);
    float path = 1.-smoothstep(4.5,5.75,x+.24*hollow+.35*grain);
    float strip = abs(x-3.85);
    float inlay = 1.-smoothstep(.44,.49,strip);
    vec2 fret = abs(vec2(strip,fract(groundAt.y)-.5));
    float weave = abs(fret.x+fret.y-.38);
    float gilding = 1.-smoothstep(.018,.056,min(abs(strip-.46),weave));
    vec3 tileTone = diffuseColor.rgb*vec3(1.14,1.08,.97)*stone;
    tileTone = mix(tileTone,vec3(.032,.067,.078),inlay*.88);
    tileTone += vec3(.41,.234,.048)*gilding*(1.+grain);
    diffuseColor.rgb = mix(diffuseColor.rgb,tileTone,path);
  `,
  desert: /* glsl */ `
    float dune = groundAt.y*.89+groundAt.x*.32+.31*hollow;
    float streak = fract(3.2*dune+.14*grain);
    float ridge = smoothstep(.31,.91,streak)*(1.-smoothstep(.9,1.,streak));
    diffuseColor.rgb *= 1.+(.27*ridge-.10)*smoothstep(-1.1,.7,hollow+grain);
  `,
  gobekli: /* glsl */ `
    float court=4.;
    ${pits}
    float exposed = 1.-smoothstep(.72,1.05,court+.084*grain);
    float dust = 1.-smoothstep(.12,.56,abs(court-1.16)+.07*hollow+.18*grain);
    float shadow = 1.-smoothstep(.04,.31,abs(court-.88)+.06*grain);
    vec3 lime = vec3(.24,.174,.116)*(.94+.58*grain+.087*hollow);
    diffuseColor.rgb = mix(diffuseColor.rgb,lime,exposed*.86);
    diffuseColor.rgb += vec3(.09,.07,.047)*dust*(.97+.39*grain);
    diffuseColor.rgb *= 1.-.56*shadow;
  `,
  // The cut ice has pressure fractures and trapped air under the edges
  // of the two decks. Keep the centre muted so the aiming reticle is clear.
  shaft: /* glsl */ `
    float radius = length(groundAt);
    float rim = min(abs(radius-6.),abs(radius-11.6));
    float rimFrost = 1.-smoothstep(.3,1.68,rim+.21*hollow+.42*grain);
    vec2 p = groundAt * mat2(.26,.13,-.09,.16);
    vec2 edge = abs(fract(p + .093*abs(fract(p.yx*3.)-.47) + .018*hollow)-.5);
    float split = abs(min(edge.x,edge.y)-.049*max(0.,edge.x-.12));
    float fracture = 1.-smoothstep(.002,.017,split+grain*.022);
    float ice = smoothstep(-1.26,.91,hollow+.54*grain);
    diffuseColor.rgb *= (.83+.24*ice+.17*grain);
    diffuseColor.rgb += vec3(.05,.17,.24)*(rimFrost*.48 + fracture*ice*.47);
  `,
  hollow: /* glsl */ `
    vec2 q = groundAt * vec2(.71,.55);
    vec2 fold = sin(q*vec2(.73,.97)+sin(q.yx*1.52));
    float ore = abs(fold.x+.73*fold.y+.21*grain);
    float vein = 1.-smoothstep(.0,.055,ore);
    float geode = 1.-smoothstep(.0,.24,ore);
    diffuseColor.rgb += vec3(.032,.132,.172)*(vein*.66+geode*.34)*smoothstep(-.59,.66,fold.x+grain);
  `,
}
