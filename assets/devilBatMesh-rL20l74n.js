import{o as q,aG as x,h as E,F as _,e as g,I as D,aM as G,D as B,am as C,d as W}from"./three-D0D2PT2A.js";import{r as S}from"./impactMotion-DgdV5GZR.js";import{l as T}from"./media-BPaYylDU.js";const P=1,R=2,F=3,I=4,L=5,U=6;function K(s,e,i){if(s.lingering||s.zone!=="arm"||s.source==="round-arc"||e.transfer<=0)return i;const n=e.load==="edge",t=e.load==="scatter",o=e.load==="shaft",a=e.reflex==="heat",m=e.reflex==="cold";if(!(n||t||o||e.load==="bullet"||a||m))return i;const y=t?I:o?R:a?L:m?U:n?F:P,p=Math.max(.19,Math.min(.94,s.limbPoint??.5)),w=Math.max(0,Math.min(1,(p-.58)/.32)),h=Math.round((.69+2.08*p)*64),u=128+Math.round((-.18+.37*w+.027*(S(s)-2))*64),M=n?.24:t?.32:o?.205:s.weapon==="railgun"||s.weapon==="keelbolt"||s.weapon==="machineGun"?.192:s.weapon==="smg"||s.weapon==="hornetgun"?.115:.15,z=e.transfer*(s.openedPayload?1.15:1)*(s.primed?1.11:1),r=Math.max(1,Math.min(192,Math.round(384*M*z*(1+.25*e.cluster)))),A=Math.round(15.5+15.5*(e.across*e.side*.69+e.along*.31)),l=h<<24|u<<16|r<<8|A<<3|y;if(!i)return l;const v=(i>>>24)-h,b=(i>>>16&255)-u,d=i>>>8&255;if(v*v+b*b>112)return r>d?l:i;const k=Math.min(192,Math.round(Math.sqrt(d*d+r*r*.61)));return i&4294901760|k<<8|(r>d?l:i)&255}const $=`
#ifdef WEB_DAMAGE
  vTear = vec3(0.);
  if (skin.x == 1.) {
    vec2 wound = position.x < 0. ? membrane.xy : membrane.zw;
    if (wound.y > 0.) {
      vec2 centre = vec2(floor(wound.x/256.),mod(wound.x,256.)-128.)/64.;
      vec2 d = vec2(abs(position.x),position.z)-centre;
      float angle = floor(mod(wound.y,256.)/8.)/15.5-1.;
      d.y -= d.x*angle;
      vTear = vec3(d*(384./floor(wound.y/256.)),mod(wound.y,8.));
    }
  }
#endif
`,j=`
#ifdef WEB_DAMAGE
  float lip = 0.;
  float tear = floor(vTear.z+.5);
  if (tear > .5) {
    vec2 q = vTear.xy;
    if (max(abs(q.x),abs(q.y)) < 2.1) {
      float dist = length(q);
      if (tear == 2.) dist = abs(q.x)*.69 + abs(q.y)*1.76;
      else if (tear == 3.) dist = .53*abs(q.x) + 3.4*abs(q.y + .09*q.x*q.x);
      else if (tear == 4.) {
        vec2 l = q+vec2(.65,.39), r = q-vec2(.77,.24), t = q-vec2(.1,.79);
        dist = min(dist*1.72,sqrt(min(dot(l,l)*8.,min(dot(r,r)*12.,dot(t,t)*17.))));
      } else if (tear == 5.) {
        // Uneven, scalloped scorch front.
        dist += .34*abs(fract(q.x*1.1-q.y*.61)-.5) - .16;
      } else if (tear == 6.) {
        // Angular core with two narrow travelling splits along the grain.
        vec2 a = abs(q);
        dist = min(max(a.x,a.y)+.4*min(a.x,a.y),
          min(.51*a.x+3.1*abs(q.y-.49*q.x),.65*a.y+4.*abs(q.x+.34*q.y)));
      }
      dist += .18*abs(fract(q.x*1.63+q.y*2.7)-.5);
      if (dist < .73) discard;
      lip = 1.-smoothstep(.75,1.15,dist);
    }
  }
#endif
`,N=`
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
`,O=`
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
`;function f(s,e,i=!1){const n=s instanceof x;return s.side=q,i&&(s.defines={...s.defines,WEB_DAMAGE:1}),e&&(s.defines={...s.defines,GILDED:1}),s.onBeforeCompile=t=>{t.vertexShader=N+t.vertexShader.replace("#include <beginnormal_vertex>","vec3 objectNormal=batPose(normal,0.);").replace("#include <begin_vertex>",`
        vec3 transformed=batPose(position,1.);
        vWeb=vec4(skin.yzw,motion.w);
        vMood=temper;
        ${$}`),t.fragmentShader=`varying vec4 vWeb, vMood;
#ifdef WEB_DAMAGE
varying vec3 vTear;
#endif
`+t.fragmentShader.replace("#include <clipping_planes_fragment>",`
        #include <clipping_planes_fragment>
        if (vWeb.w > 0. && fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837)))) < vWeb.w) discard;
        ${j}`),!n&&(t.fragmentShader=t.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+O).replace("#include <emissivemap_fragment>",`
#ifdef GILDED
        totalEmissiveRadiance += diffuseColor.rgb * .55;
#else
        totalEmissiveRadiance += diffuseColor.rgb * .2;
#endif
        totalEmissiveRadiance += vec3(1.,.042,.009) * vMood.x * (.13+vWeb.x*.33);
        totalEmissiveRadiance += vec3(1.,.59,.38)*vMood.y;
        if(element == 1.) totalEmissiveRadiance += vec3(.43,.043,.005)*(vWeb.x+.15);
        if(element == 4.) totalEmissiveRadiance += vec3(.11,.26,.56)*vWeb.x;`))},s}function c(s,e){s.dispose(),e.map?.dispose(),e.map?.image?.close?.(),e.dispose()}class Q{mesh;pending;retryAt=0;disposed=!1;ready=!1;gilded;wounds;constructor(e,i,n=!1){this.wounds=n,this.gilded=e;const t=new E;t.setIndex([]),t.setAttribute("position",new _([],3));const o=f(new g,e,n);this.mesh=new D(t,o,i),this.mesh.customDepthMaterial=f(new x({depthPacking:G}),e,n),this.mesh.frustumCulled=this.mesh.visible=!1,this.mesh.castShadow=this.mesh.receiveShadow=!0,this.mesh.instanceMatrix.setUsage(B)}prepare(e){if(!(this.ready||this.disposed||typeof window>"u"||performance.now()<this.retryAt))return this.pending??=this.load(e).catch(i=>{this.pending=void 0,this.retryAt=performance.now()+5e3,console.warn("Flight model unavailable:",this.mesh.name,i)})}async load(e){const n=(await T(this.gilded?"gold-bat":"sable-devil",new C)).scene.children[0];if(!(n instanceof W)||!(n.material instanceof g))throw new Error("Expected one textured bat mesh");const{geometry:t,material:o}=n;if(this.disposed)return c(t,o);if(!t.hasAttribute("_bat")||!t.hasAttribute("_tendons")||!o.map)throw c(t,o),new Error("Missing wing channels or coat");t.setAttribute("skin",t.getAttribute("_bat")),t.setAttribute("tendons",t.getAttribute("_tendons")),t.deleteAttribute("_bat"),t.deleteAttribute("_tendons");for(const a of["hinges","temper","motion"])t.setAttribute(a,this.mesh.geometry.getAttribute(a));if(this.wounds&&t.setAttribute("membrane",this.mesh.geometry.getAttribute("membrane")),c(this.mesh.geometry,this.mesh.material),this.mesh.geometry=t,this.mesh.material=f(o,this.gilded,this.wounds),e){if(e.picture(o.map),await new Promise(a=>requestAnimationFrame(()=>a())),this.disposed)return;e.shaders(this.mesh),e.shadows(this.mesh)}this.ready=!0}dispose(){this.disposed=!0,this.mesh.removeFromParent(),c(this.mesh.geometry,this.mesh.material),this.mesh.customDepthMaterial?.dispose(),this.mesh.dispose()}}export{Q as B,K as w};
