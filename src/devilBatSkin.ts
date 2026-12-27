import * as THREE from 'three'

// This deform runs for the colour pass and the depth pass. The wrist leads
// the fingers around a second axis, folding the airfoil back during dives.
const deform = /* glsl */ `
attribute vec4 skin, hinges, temper, motion;
attribute vec2 tendons;
varying vec2 vRay;
varying vec4 vWeb, vMood;
mat2 swivel(float a) {
  float s=sin(a), c=cos(a);
  return mat2(c,s,-s,c);
}
vec3 batPose(vec3 p,float point) {
  float side = sign(position.x);
  if (skin.x == 1.) {
    if (temper.w == side || (abs(temper.w)>1.5 && temper.w*side < 0.)) return vec3(0.);
    p.x *= side;
    // The metacarpals rotate from one wrist, with progressively shorter
    // sweeps towards the flank. The same weights drive bone and membrane.
    float finger = 1.-smoothstep(0.,3.85,tendons.x);
    float distal = smoothstep(.83,2.54,tendons.y);
    float curl = .105*sin(motion.x-2.18-tendons.x*.39)*distal*(1.-hinges.z);
    p -= vec3(1.01,.135,.65)*point;
    p.xy = swivel((hinges.y+curl)*finger)*p.xy;
    p.xz = swivel(-hinges.z*(1.-min(tendons.x*.25,1.)) * finger*.89)*p.xz;
    p += vec3(1.01,.135,.65)*point;
    // Billow between the tendons. Only the free edge can flutter.
    if (point>0. && skin.y>0.) {
      float slack = skin.z*(1.-skin.z)*skin.y;
      p.y += slack*(.21*cos(motion.x-2.3*skin.y)+.076*sin(2.*motion.x-5.*tendons.x)*skin.y);
    }
    p -= vec3(.23,.05,.10)*point;
    float t = smoothstep(.22,.62,abs(position.x));
    p.xy = swivel((hinges.x + side*motion.y)*t)*p.xy;
    p.xz = swivel(-hinges.z*.23*t)*p.xz;
    p += vec3(.23,.05,.10)*point;
    p.x *= side;
    if (abs(temper.w)>1.5) p -= vec3(side*1.12,.08,0.)*point;
  } else if (abs(temper.w)>1.5) return vec3(0.);
  else if (skin.x == 2.) {
    p.yz -= vec2(-.085,.46)*point;
    p.yz = swivel(hinges.w)*p.yz;
    p.yz += vec2(-.085,.46)*point;
  } else if (skin.x == 3.) {
    p.yz -= vec2(0.,-.33)*point;
    p.yz = swivel(motion.z*side - temper.x*.57)*p.yz;
    p.yz += vec2(0.,-.33)*point;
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
// Cuts in the Sable Devil's trailing edge appear in the shadow too.
const nicks = /* glsl */ `
#ifndef GILDED
  if (vWeb.x>.71) {
    float nick = fract(vRay.x*.584+.28);
    float rip = abs(nick-.51) + .008*sin(vWeb.x*112.);
    float edge = 1.-smoothstep(.005,.047,rip);
    if (vWeb.x>1.003-.14*edge-.009*sin(vRay.x*45.)) discard;
    vec2 hole = vec2((vWeb.x-.786)*1.5, (nick-.47)*.76);
    if (length(hole)<.026+.005*sin(vWeb.x*171.)) discard;
  }
#endif
`
const tissue = /* glsl */ `
  float span=vWeb.x, chord=vWeb.y;
  if (span>0.) {
    // Radial capillaries split as they approach the trailing edge.
    float wave = .021*sin(span*16.+vRay.x*9.) + .006*sin(span*59.+vRay.x*30.);
    float vein = abs(fract((vRay.x+wave)*3. + .5)-.5);
    float branch = abs(fract((vRay.x-.51*span + wave*.6)*12. + .5)-.5);
    float veins = .58*(1.-smoothstep(.0,.043+fwidth(vein),vein))
      + .25*(1.-smoothstep(0.,.05+fwidth(branch),branch));
    float fold = pow(abs(2.*chord-1.),3.);
    float rim = smoothstep(.918,.998,span);
#ifdef GILDED
    vec3 silk = mix(vec3(1.,.51,.045),vec3(.34,.055,.006),min(1.,.44*fold+.72*span));
    float gilding = .78*fold+.93*rim+.53*veins*span;
    float sheen = pow(.5+.5*cos(span*7.+abs(vRay.x)*3.-vRay.y*.42),12.);
    diffuseColor.rgb = mix(silk,vec3(1.,.79,.215),min(1.,gilding+sheen*.36));
#else
    // Warm translucent centres framed by black skin and knuckle ridges.
    float foldShadow = min(1.,.51*fold+.36*span*span+.42*veins);
    float light = .81 + .19*cos(18.*span + wave*32.);
    vec3 silk = mix(vec3(.172,.055,.022)*light,vec3(.012,.006,.005),foldShadow);
    diffuseColor.rgb = mix(silk,vec3(.006,.003,.004),min(.98,veins*span+.91*rim));
#endif
  }
  float element = abs(vMood.z);
  if (element == 1.) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.11,.06,.052),.68);
  if (element == 2.) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.19,.62,1.),.66);
  if (element == 3.) diffuseColor.rgb *= vec3(.68,1.,.52);
  if (element == 4.) diffuseColor.rgb *= vec3(.64,.69,1.);
`

export function batSkin(depth: boolean, gilded = false) {
  const material = depth
    ? new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: gilded ? 0.36 : 0.8,
        metalness: gilded ? 0.42 : 0,
        side: THREE.DoubleSide,
      })
  if (gilded) material.defines = { ...material.defines, GILDED: 1 }
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      deform +
      shader.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=batPose(normal,0.);').replace(
        '#include <begin_vertex>',
        `
        vec3 transformed=batPose(position,1.);
        vWeb=vec4(skin.yzw,motion.w);
        vRay=vec2((tendons.x+.31)*sign(position.x),motion.x);
        vMood=temper;`,
      )
    shader.fragmentShader =
      'varying vec4 vWeb, vMood; varying vec2 vRay;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
        #include <clipping_planes_fragment>
        ${nicks}
        if (vWeb.w > 0. && fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837)))) < vWeb.w) discard;`,
      )
    if (depth) return
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + tissue)
      .replace(
        '#include <emissivemap_fragment>',
        `
#ifdef GILDED
        totalEmissiveRadiance += diffuseColor.rgb * (.54 + vWeb.z*1.45);
#else
        totalEmissiveRadiance += diffuseColor.rgb * (.12 + vWeb.z*1.92);
#endif
        totalEmissiveRadiance += vec3(1.,.042,.009) * vMood.x * (.13+vWeb.z+vWeb.x*.33);
        totalEmissiveRadiance += vec3(1.,.59,.38)*vMood.y;
        if(element == 1.) totalEmissiveRadiance += vec3(.43,.043,.005)*(vWeb.x+.15);
        if(element == 4.) totalEmissiveRadiance += vec3(.11,.26,.56)*vWeb.x;`,
      )
  }
  return material
}
