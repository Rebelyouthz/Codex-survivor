import { webCut, webVertex } from './devilBatWounds.ts'
import * as THREE from 'three'

// This deform runs for the colour pass and the depth pass. The wrist leads
// the fingers around a second axis, folding the airfoil back during dives.
const deform = /* glsl */ `
attribute vec4 skin, hinges, temper, motion;
attribute vec2 tendons;
#ifdef WEB_DAMAGE
attribute vec4 membrane;
varying vec3 vTear;
#endif

varying vec4 vWeb, vMood;
mat2 swivel(float a) {
  float s=sin(a), c=cos(a);
  return mat2(c,s,-s,c);
}
vec3 batPose(vec3 p,float point) {
  float side = sign(position.x);
  // Measured on the two Meshy surfaces. Gold arrived with its wings high
  // on the upstroke. Remove that rest angle before applying the live beat.
#ifdef GILDED
  const vec3 carpus = vec3(1.11,1.23,.33);
  const vec3 shoulder = vec3(.52,.12,.17);
  const float rest = .67;
#else
  const vec3 carpus = vec3(1.49,.21,.55);
  const vec3 shoulder = vec3(.51,.025,.18);
  const float rest = .105;
#endif
  if (skin.x == 1.) {
    if (temper.w == side || (abs(temper.w)>1.5 && temper.w*side < 0.)) return vec3(0.);
    p.x *= side;
    // The metacarpals rotate from one wrist, with progressively shorter
    // sweeps towards the flank. The same weights drive bone and membrane.
    float t = smoothstep(.76,1.1,abs(position.x));
    float finger = (1.-smoothstep(0.,3.85,tendons.x))*t;
    float distal = smoothstep(.83,2.54,tendons.y);
    float curl = .105*sin(motion.x-2.18-tendons.x*.39)*distal*(1.-hinges.z);
    p -= carpus*point;
    p.xy = swivel((hinges.y+curl)*finger)*p.xy;
    p.xz = swivel(-hinges.z*(1.-min(tendons.x*.25,1.)) * finger*.89)*p.xz;
    p += carpus*point;
    // Billow between the tendons. Only the free edge can flutter.
    if (point>0. && skin.y>0.) {
      float slack = skin.z*(1.-skin.z)*skin.y*t;
      p.y += slack*(.21*cos(motion.x-2.3*skin.y)+.076*sin(2.*motion.x-5.*tendons.x)*skin.y);
    }
    p -= shoulder*point;
    p.xy = swivel((hinges.x - rest + side*motion.y)*t)*p.xy;
    p.xz = swivel(-hinges.z*.23*t)*p.xz;
    p += shoulder*point;
    p.x *= side;
    if (abs(temper.w)>1.5) p -= vec3(side*1.12,.08,0.)*point;
  } else if (abs(temper.w)>1.5) return vec3(0.);
  else if (skin.x == 2.) {
    p.yz -= vec2(.085,.91)*point;
    p.yz = swivel(hinges.w*skin.z)*p.yz;
    p.yz += vec2(.085,.91)*point;
  } else if (skin.x == 3.) {
    p.yz -= vec2(-.18,-.68)*point;
    p.yz = swivel((motion.z*side - temper.x*.57)*skin.z)*p.yz;
    p.yz += vec2(-.18,-.68)*point;
  }
  if (point>0.) {
    // The tips and ears yield on contact with the floor.
    float h = (instanceMatrix * vec4(p,1.)).y;
    if (h < .017) p += (.017-h)*vec3(instanceMatrix[0].y,instanceMatrix[1].y,instanceMatrix[2].y)
      /max(.0001,dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz));
  }
  return p;
}
`
// Keep the full colour atlas, including its painted wing veins and edge
// damage. Mask the opening in both passes and tint only its surviving rim.
const tissue = /* glsl */ `
  float element = abs(vMood.z);
#ifdef WEB_DAMAGE
  if (lip > 0.) {
    vec3 torn = element == 2. || tear == 6. ? vec3(.38,.57,.72) :
      element == 1. || tear == 5. ? vec3(.05,.016,.009) : vec3(.078,.002,.0015) * (.44 + .56*lip);
    diffuseColor.rgb = mix(diffuseColor.rgb,torn,lip);
  }
#endif
  if (element == 1.) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.11,.06,.052),.68);
  if (element == 2.) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.19,.62,1.),.66);
  if (element == 3.) diffuseColor.rgb *= vec3(.68,1.,.52);
  if (element == 4.) diffuseColor.rgb *= vec3(.64,.69,1.);
`

export function batSkin<M extends THREE.MeshStandardMaterial | THREE.MeshDepthMaterial>(material: M, gilded: boolean, wounds = false) {
  const depth = material instanceof THREE.MeshDepthMaterial
  material.side = THREE.DoubleSide
  if (wounds) material.defines = { ...material.defines, WEB_DAMAGE: 1 }
  if (gilded) material.defines = { ...material.defines, GILDED: 1 }
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      deform +
      shader.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=batPose(normal,0.);').replace(
        '#include <begin_vertex>',
        `
        vec3 transformed=batPose(position,1.);
        vWeb=vec4(skin.yzw,motion.w);
        vMood=temper;
        ${webVertex}`,
      )
    shader.fragmentShader =
      'varying vec4 vWeb, vMood;\n#ifdef WEB_DAMAGE\nvarying vec3 vTear;\n#endif\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
        #include <clipping_planes_fragment>
        if (vWeb.w > 0. && fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837)))) < vWeb.w) discard;
        ${webCut}`,
      )
    if (depth) return
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + tissue)
      .replace(
        '#include <emissivemap_fragment>',
        `
#ifdef GILDED
        totalEmissiveRadiance += diffuseColor.rgb * .55;
#else
        totalEmissiveRadiance += diffuseColor.rgb * .2;
#endif
        totalEmissiveRadiance += vec3(1.,.042,.009) * vMood.x * (.13+vWeb.x*.33);
        totalEmissiveRadiance += vec3(1.,.59,.38)*vMood.y;
        if(element == 1.) totalEmissiveRadiance += vec3(.43,.043,.005)*(vWeb.x+.15);
        if(element == 4.) totalEmissiveRadiance += vec3(.11,.26,.56)*vWeb.x;`,
      )
  }
  return material
}
