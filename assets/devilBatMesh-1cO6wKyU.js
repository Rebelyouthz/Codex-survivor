import{o as h,aF as l,h as m,F as p,e as c,I as f,aM as v,D as u,am as g,d as b}from"./three-mIO6aJ6z.js";import{l as y}from"./media-BPaYylDU.js";const x=`
attribute vec4 skin, hinges, temper, motion;
attribute vec2 tendons;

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
`,w=`
  float element = abs(vMood.z);
  if (element == 1.) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.11,.06,.052),.68);
  if (element == 2.) diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.19,.62,1.),.66);
  if (element == 3.) diffuseColor.rgb *= vec3(.68,1.,.52);
  if (element == 4.) diffuseColor.rgb *= vec3(.64,.69,1.);
`;function d(i,e){const n=i instanceof l;return i.side=h,e&&(i.defines={...i.defines,GILDED:1}),i.onBeforeCompile=t=>{t.vertexShader=x+t.vertexShader.replace("#include <beginnormal_vertex>","vec3 objectNormal=batPose(normal,0.);").replace("#include <begin_vertex>",`
        vec3 transformed=batPose(position,1.);
        vWeb=vec4(skin.yzw,motion.w);
        vMood=temper;`),t.fragmentShader=`varying vec4 vWeb, vMood;
`+t.fragmentShader.replace("#include <clipping_planes_fragment>",`
        #include <clipping_planes_fragment>
        if (vWeb.w > 0. && fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837)))) < vWeb.w) discard;`),!n&&(t.fragmentShader=t.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+w).replace("#include <emissivemap_fragment>",`
#ifdef GILDED
        totalEmissiveRadiance += diffuseColor.rgb * .55;
#else
        totalEmissiveRadiance += diffuseColor.rgb * .2;
#endif
        totalEmissiveRadiance += vec3(1.,.042,.009) * vMood.x * (.13+vWeb.x*.33);
        totalEmissiveRadiance += vec3(1.,.59,.38)*vMood.y;
        if(element == 1.) totalEmissiveRadiance += vec3(.43,.043,.005)*(vWeb.x+.15);
        if(element == 4.) totalEmissiveRadiance += vec3(.11,.26,.56)*vWeb.x;`))},i}function r(i,e){i.dispose(),e.map?.dispose(),e.map?.image?.close?.(),e.dispose()}class k{mesh;pending;retryAt=0;disposed=!1;ready=!1;gilded;constructor(e,n){this.gilded=e;const t=new m;t.setIndex([]),t.setAttribute("position",new p([],3));const s=d(new c,e);this.mesh=new f(t,s,n),this.mesh.customDepthMaterial=d(new l({depthPacking:v}),e),this.mesh.frustumCulled=this.mesh.visible=!1,this.mesh.castShadow=this.mesh.receiveShadow=!0,this.mesh.instanceMatrix.setUsage(u)}prepare(e){if(!(this.ready||this.disposed||typeof window>"u"||performance.now()<this.retryAt))return this.pending??=this.load(e).catch(n=>{this.pending=void 0,this.retryAt=performance.now()+5e3,console.warn("Flight model unavailable:",this.mesh.name,n)})}async load(e){const t=(await y(this.gilded?"gold-bat":"sable-devil",new g)).scene.children[0];if(!(t instanceof b)||!(t.material instanceof c))throw new Error("Expected one textured bat mesh");const{geometry:s,material:o}=t;if(this.disposed)return r(s,o);if(!s.hasAttribute("_bat")||!s.hasAttribute("_tendons")||!o.map)throw r(s,o),new Error("Missing wing channels or coat");s.setAttribute("skin",s.getAttribute("_bat")),s.setAttribute("tendons",s.getAttribute("_tendons")),s.deleteAttribute("_bat"),s.deleteAttribute("_tendons");for(const a of["hinges","temper","motion"])s.setAttribute(a,this.mesh.geometry.getAttribute(a));if(r(this.mesh.geometry,this.mesh.material),this.mesh.geometry=s,this.mesh.material=d(o,this.gilded),e){if(e.picture(o.map),await new Promise(a=>requestAnimationFrame(()=>a())),this.disposed)return;e.shaders(this.mesh),e.shadows(this.mesh)}this.ready=!0}dispose(){this.disposed=!0,this.mesh.removeFromParent(),r(this.mesh.geometry,this.mesh.material),this.mesh.customDepthMaterial?.dispose(),this.mesh.dispose()}}export{k as B};
