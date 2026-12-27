import * as THREE from 'three'

// This deform runs for the colour pass and the depth pass. The wrist leads
// the fingers around a second axis, folding the airfoil back during dives.
const deform = /* glsl */ `
attribute vec4 skin, hinges, temper, motion;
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
    if (abs(position.x)>1.01) {
      p -= vec3(1.01,.135,.65)*point;
      float weight = smoothstep(1.01,1.52,abs(position.x));
      p.xy = swivel(hinges.y*weight)*p.xy;
      p.xz = swivel(-hinges.z*weight)*p.xz;
      p += vec3(1.01,.135,.65)*point;
    }
    p -= vec3(.23,.05,.10)*point;
    float t = smoothstep(.22,.62,abs(position.x));
    p.xy = swivel((hinges.x + side*motion.y)*t)*p.xy;
    p.xz = swivel(-hinges.z*.39*t)*p.xz;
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
const tissue = /* glsl */ `
  // Fine capillaries run outward from the wrist. The trailing edge is
  // translucent pink, with darker folds and little tears between fingers.
  float span=vWeb.x, chord=vWeb.y;
  if (span>0.) {
    float wave = .041*sin(span*13.) + .009*sin(span*64.+chord*21.);
    float vein = abs(fract((chord+wave)*3. + .5)-.5);
    float branch = abs(fract((chord-.51*span + wave*.6)*12. + .5)-.5);
    float veins = .6*(1.-smoothstep(.0,.046+fwidth(vein),vein))
      + .26*(1.-smoothstep(0.,.052+fwidth(branch),branch));
    float blush = smoothstep(.22,1.,span)*.69 + .44*abs(2.*chord-1.);
    float rim = smoothstep(.88,.99,span);
    vec2 wound = vec2((span-.84)*1.6,chord-.38);
    float tear = length(wound) + .008*sin(span*220.) + .009*cos(chord*78.);
    if (tear < .036 || length(wound-vec2(.047,-.093)) < .018) discard;
    rim += 1.-smoothstep(.03,.065,tear);
    vec3 silk = mix(vec3(1.,.945,.84),vec3(.36,.059,.089),min(1.,blush*blush));
    diffuseColor.rgb = mix(silk,vec3(.225,.014,.026),min(.93,veins*span+rim*.59));
    if (span > .967+.036*sin(91.*chord)+.011*cos(201.*chord)) discard;
  }
  float element = abs(vMood.z);
  if (element == 1.) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.11,.06,.052),.68);
  if (element == 2.) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.19,.62,1.),.66);
  if (element == 3.) diffuseColor.rgb *= vec3(.68,1.,.52);
  if (element == 4.) diffuseColor.rgb *= vec3(.64,.69,1.);
`

export function batSkin(depth: boolean) {
  const material = depth
    ? new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      deform +
      shader.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 objectNormal=batPose(normal,0.);').replace(
        '#include <begin_vertex>',
        `
        vec3 transformed=batPose(position,1.);
        vWeb=vec4(skin.yzw,motion.w);
        vMood=temper;`,
      )
    shader.fragmentShader =
      'varying vec4 vWeb, vMood;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `
        #include <clipping_planes_fragment>
        if (vWeb.w > 0. && fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837)))) < vWeb.w) discard;`,
      )
    if (depth) return
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + tissue)
      .replace(
        '#include <emissivemap_fragment>',
        `
        totalEmissiveRadiance += diffuseColor.rgb * (.12 + vWeb.z*1.92);
        totalEmissiveRadiance += vec3(1.,.042,.009) * vMood.x * (.13+vWeb.z+vWeb.x*.33);
        totalEmissiveRadiance += vec3(1.,.59,.38)*vMood.y;
        if(element == 1.) totalEmissiveRadiance += vec3(.43,.043,.005)*(vWeb.x+.15);
        if(element == 4.) totalEmissiveRadiance += vec3(.11,.26,.56)*vWeb.x;`,
      )
  }
  return material
}
