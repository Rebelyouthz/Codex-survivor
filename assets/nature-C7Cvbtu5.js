import{a$ as H,F as A,V as U,C as rt,B as V,c as G,i as P,h as k,H as J,U as it,J as Q,N as tt,e as ct,o as lt,b as ut,D as W,g as D,T as $,n as ht,b0 as dt,b1 as ft,_ as pt}from"./three-D0D2PT2A.js";import{m as mt}from"./media-BPaYylDU.js";const q="reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );",L="#define RE_IndirectSpecular		RE_IndirectSpecular_Physical";function gt(l=H){const t=l.lights_physical_pars_fragment;return!t.includes(q)||!t.includes(L)?!1:(l.lights_physical_pars_fragment=t.replace(q,`#ifndef MATTE
    if ( dotNL > 0.0 )
      reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )
        * ( 1.0 + material.specularColorBlended * material.roughness * material.roughness * 0.62 );
  #endif`).replace(L,`#if defined( USE_ENVMAP ) || defined( USE_LIGHTPROBE_VOLUME )
${L}
#endif`),!0)}function vt(l){return l.defines={...l.defines,MATTE:""},l}gt();function xt(l=H){const t=l.shadowmap_pars_fragment,e="float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;",n=t.indexOf(e),h=t.indexOf(") * 0.2;",n);if(n<0||h<0||!t.includes("goldenAngle = 2.399963229728653;"))return!1;let i=t.slice(n,h);for(let a=0;a<5;a++){const o="vogelDiskSample( "+a+", 5, phi ) * radius";if(!i.includes(o))return!1;const r=Math.sqrt((a+.5)/5),c=a*2.399963229728653,s=(r*Math.cos(c)).toFixed(12),u=(r*Math.sin(c)).toFixed(12);i=i.replace(o,"disk * vec2( "+s+", "+u+" )")}return l.shadowmap_pars_fragment=t.slice(0,n)+i.replace(e,e+`
    vec2 basis=vec2(cos(phi),sin(phi))*radius;
    mat2 disk=mat2(basis,vec2(-basis.y,basis.x));`)+t.slice(h),!0}xt();const et=`float cloudBand(vec2 p, float t) {
  return sin(dot(p,vec2(.4,.23))+t*.37) + sin(dot(p,vec2(-.21,.64))+t*.22);
}
`,zt=et+`vec3 canopyWind(vec2 p, float t) {
  float cloud = cloudBand(p, t);
  float sweep = sin(dot(p,vec2(.85,1.34))+t*2.2);
  return vec3(.34*sweep + .11*cloud, .11*sweep - .083*cloud,
              smoothstep(-1.28,1.63,cloud));
}
`;function It(l,t){const{position:e}=l.attributes,n=new A(new Float32Array(e.count*4),4);for(let a=0;a<t.length;++a){const o=t[a],r=(t[a+1]??e.count)-1,c=.5*(e.getX(o)+e.getX(o+1)),s=.5*(e.getZ(o)+e.getZ(o+1)),u=a*.618034%1;for(let d=o;d<=r;d+=2){const m=Math.min(r,d+1),f=.5*(e.getX(d)+e.getX(m))-c,p=.5*(e.getZ(d)+e.getZ(m))-s,w=e.getY(d)/e.getY(r);n.setXYZW(d,f,p,w,u),m!==d&&n.setXYZW(m,f,p,w,u)}}l.setAttribute("stem",n),l.computeVertexNormals();const h=l.attributes.normal,i=new U;for(let a=0;a<h.count;a++)i.fromBufferAttribute(h,a),i.y=.48+.72*Math.abs(i.y),i.normalize(),h.setXYZ(a,i.x,i.y,i.z)}const yt=`
vec2 grassWind(vec2 p, float t, float blade) {
  vec3 h = fract(p.xyx * vec3(.1031, .11369, .13787));
  h += dot(h, h.yzx + 19.19);
  vec2 seed = fract((h.xx + h.yz) * h.zy);
  float phase = fract(seed.x + t * (.109 + .127 * seed.y));
  float breath = max(0., 1. - abs(phase - .5) * 5.);
  breath = breath * breath * (3. - 2. * breath);
  float spring = fract(seed.x * 17. + blade);
  float flick = sin(t * (3.1 + spring * 2.2) + 6.283 * fract(seed.y + blade));
  float draft = (.016 + .068 * seed.y) * breath * (.45 + .55 * spring);
  float twitch = flick * (.0025 + .012 * breath) * spring;
  return vec2(draft + twitch, draft * (.3 - .5 * seed.x) - twitch);
}
`,nt=.77,K=new Map;function wt(l){let t=K.get(l);if(t)return t;const e=Math.round(nt*255);return t=new J(new Uint8Array([e,e,e,255]),1,1),t.name="detail-"+l,t.wrapS=t.wrapT=it,t.magFilter=Q,t.minFilter=tt,t.generateMipmaps=!0,t.userData.shared=!0,t.needsUpdate=!0,K.set(l,t),typeof createImageBitmap=="function"&&typeof document<"u"&&ot("detail-"+l+".webp",t),t}async function ot(l,t){try{const e=await fetch(mt(l));if(!e.ok)return;const n=await createImageBitmap(await e.blob(),{colorSpaceConversion:"none",premultiplyAlpha:"none"});t.dispose(),t.source=new ft(n),t.isDataTexture=!1,t.needsUpdate=!0}catch{}}const X={tint:{value:new rt(6123586)},cover:{value:0},living:!0,leaves:void 0};function Ft(l,t){const e=l.onBeforeCompile,n=e!==dt.prototype.onBeforeCompile,h={detailMap:{value:wt(t.map)},detailSpan:{value:1/t.span},capTint:X.tint,capCover:t.settles===!1?{value:0}:X.cover,relief:{value:t.relief??1},grain:{value:t.grain??1}};return l.customProgramCacheKey=()=>"weathered"+(t.own?"own":"")+(n?e.toString():""),l.onBeforeCompile=(i,a)=>{n&&e.call(l,i,a),Object.assign(i.uniforms,h),i.vertexShader=`varying vec3 dressAt;
`+i.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
        {
          vec4 at = vec4(transformed, 1.0);
          ${t.own?"dressAt = at.xyz;":`#ifdef USE_INSTANCING
            at = instanceMatrix * at;
          #endif
          dressAt = (modelMatrix * at).xyz;`}
        }`),i.fragmentShader=`varying vec3 dressAt;
      uniform sampler2D detailMap;
      uniform float detailSpan, capCover, relief, grain;
      uniform vec3 capTint;
      vec3 dressed(vec3 p, vec3 n) {
        vec3 dx = dFdx(p), dy = dFdy(p);
        n = abs(n);
        // A tie on a bevel (or at the corner of a cube) must still
        // select two distinct planes. The former min/max test could
        // derive a negative third index on the exact diagonal.
        ivec3 major = (n.x >= n.y && n.x >= n.z) ? ivec3(0, 1, 2) : (n.y >= n.z) ? ivec3(1, 2, 0) : ivec3(2, 0, 1);
        vec2 u = vec2(p[major.y], p[major.z]), ux = vec2(dx[major.y], dx[major.z]), uy = vec2(dy[major.y], dy[major.z]);
        vec3 seen = textureGrad(detailMap, u, ux, uy).rgb;
        // Only where the surface turns from one side to the next does it take a second look.
        ivec3 median = n[major.y] >= n[major.z] ? major.yzx : major.zxy;
        float share = clamp((n[median.x] - 0.52) / 0.187, 0.0, 1.0) * 0.5;
        if (share > 0.0) {
          u = vec2(p[median.y], p[median.z]);
          ux = vec2(dx[median.y], dx[median.z]);
          uy = vec2(dy[median.y], dy[median.z]);
          seen = mix(seen, textureGrad(detailMap, u, ux, uy).rgb, share);
        }
        return seen;
      }
`+i.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        float creviceLight;
        {
          vec3 up = inverseTransformDirection(normal, viewMatrix);
          vec3 grit = dressed(dressAt * detailSpan, ${t.own?"normalize(cross(dFdx(dressAt), dFdy(dressAt)))":"up"}) / ${nt.toFixed(3)};
          float height = grit.g;
          diffuseColor.rgb *= mix(vec3(1.0), grit * grit, 0.86 * grain);
          // The same look, felt: lean the normal along the slope of the grain.
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 rx = cross(sy, normal), ry = cross(normal, sx);
          float area = dot(sx, rx);
          // Keep the entire slope tangent to the facet. A smooth vector
          // limit avoids a checkerboard of clipped X/Y components at
          // grazing angles and the 2x2 derivative steps in close shots.
          vec3 slope = (dFdx(height) * rx + dFdy(height) * ry) * (.023 * relief);
          float divisor = max(1.e-10, area * area + 5.76 * dot(slope, slope));
          normal = normalize(normal - slope * (sign(area) * inversesqrt(divisor)));
          // Only the sky is occluded. Sunlight can still reach a crack.
          creviceLight = 1. - .32 * grain * smoothstep(.015,.22,1. - height);
          #ifndef MATTE
            roughnessFactor = clamp(roughnessFactor + (1.-height)*.34, .18, 1.);
          #endif
          // In patches, thicker where the stone holds water and torn by its grain.
          if (capCover > 0.) {
            float patches = sin(dressAt.x * 1.9 + sin(dressAt.z * 1.3)) * sin(dressAt.z * 2.3 - dressAt.x * 0.7 + dressAt.y);
            float cap = capCover * smoothstep(0.5, 0.92, up.y + (height - 1.0) * 0.9 + patches * 0.17 - 0.06);
            diffuseColor.rgb = mix(diffuseColor.rgb, capTint * (0.42 + 0.58 * height), cap);
          }
        }`).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
 reflectedLight.indirectDiffuse *= creviceLight;`)},l}function Mt(l){const t=(e,n,h)=>{let i=Math.imul(e,374761393)^Math.imul(n,668265263)^Math.imul(h,2147483647)^Math.imul(l,1274126177);return i=Math.imul(i^i>>>13,1274126177),((i^i>>>16)>>>0)/4294967296};return(e,n,h)=>{const i=Math.floor(e),a=Math.floor(n),o=Math.floor(h);let r=e-i,c=n-a,s=h-o;r=r*r*(3-2*r),c=c*c*(3-2*c),s=s*s*(3-2*s);const u=(f,p)=>{const w=t(i,a+f,o+p);return w+(t(i+1,a+f,o+p)-w)*r},d=u(0,0)+(u(1,0)-u(0,0))*c,m=u(0,1)+(u(1,1)-u(0,1))*c;return(d+(m-d)*s)*2-1}}function bt(l,t,e,n){const h=l.getAttribute("position").array,i=l.index.array,a=new Int32Array((t+1)*(e+1)*(n+1)).fill(-1),o=[],r=new Uint16Array(i.length);let c=0;for(let u=0;u<i.length;u++){const d=i[u]*3,m=h[d],f=h[d+1],p=h[d+2],w=(Math.round((m+.5)*t)*(e+1)+Math.round((f+.5)*e))*(n+1)+Math.round((p+.5)*n);a[w]<0&&(a[w]=c++,o.push(m,f,p)),r[u]=a[w]}const s=new k;return s.setAttribute("position",new A(o,3)),s.setIndex(new P(r,1)),s}function st(l,t,e,n,h={}){const{cuts:i=9,bite:a=.2,round:o=.55,steps:r=9}=h;let c=l*7919+17>>>0;const s=()=>(c=Math.imul(1664525,c)+1013904223>>>0,c/4294967296);for(let g=0;g<4;g++)s();const u=Math.max(t,e,n),d=Math.min(4,r-1),m=g=>Math.max(d,Math.round(r*g/u));let f=new V(1,1,1,m(t),m(e),m(n));f.deleteAttribute("uv"),f.deleteAttribute("normal"),f=bt(f,m(t),m(e),m(n));const p=f.getAttribute("position"),w=Array.from({length:i},()=>{const g=s()*1.5-.55,y=s()*Math.PI*2,_=Math.sqrt(Math.max(.05,1-Math.min(1,g*g))),F=new U(Math.cos(y)*_,g,Math.sin(y)*_).normalize(),N=(Math.abs(F.x)+Math.abs(F.y)+Math.abs(F.z))*.5*(1-.32*o);return{n:F,at:N*(1-a*(.35+s()))}}),z=Mt(l),x=new U,M=new U,b=new Float32Array(p.count);for(let g=0;g<p.count;g++){x.fromBufferAttribute(p,g),M.copy(x).normalize().multiplyScalar(.56),x.lerp(M,o*.78);for(const{n:Z,at}of w){const O=x.dot(Z)-at;O>0&&x.addScaledVector(Z,-O*.93)}const y=x.x*t,_=x.y*e,F=x.z*n,N=z(y*.9+7,_*.7,F*.9),B=z(y*2.7,_*2.2+3,F*2.7),Y=1-Math.abs(z(y*1.5+31,_*1.1,F*1.5-9)),j=N*.075+B*.032-Y**8*.07,E=Math.min(t,e,n),R=1+j*Math.min(1.1,.35+E*.6)/Math.max(.25,Math.min(t,n)*.5);b[g]=N*.4+B*.5-Y**8*1.5,p.setXYZ(g,y*R,_*(1+j*.35),F*R)}f.computeVertexNormals();const T=f.getAttribute("normal"),v=new Float32Array(p.count*3),C=.9+s()*.2,S=(s()-.5)*.08;for(let g=0;g<p.count;g++){const y=G.smoothstep(p.getY(g)+e/2,-.05,Math.min(1.3,e*.75)),_=C*(.52+.48*y)*(.95+b[g]*.16)*(.93+.12*T.getY(g));v[g*3]=_*(1+S),v[g*3+1]=_,v[g*3+2]=_*(1-S)}return f.setAttribute("color",new P(v,3)),f}function Tt(l,t,e,n,h){return st(l,t,e,n,h).scale(1/t,1/e,1/n)}function Nt(l=4,t=13){const e=[0,0,0],n=[1,1,1,1],h=[],i=(o,r)=>{const c=o*o+r*r,s=Math.max(0,1-c)**2,u=G.smoothstep(r,-.75,.5)*(1-G.smoothstep(r,.12+o*.2,.62));return s*(.34+.95*u)+.05*Math.sin(o*7+r*3)*s};e[1]=i(0,0);for(let o=1;o<=l;o++)for(let r=0;r<t;r++){const c=r/t*Math.PI*2,s=o/l,u=1+.12*Math.sin(c*3+1)*s,d=Math.cos(c)*s,m=Math.sin(c)*s;e.push(d*u,o===l?.004:i(d,m)+.004,m*u),n.push(1,1,1,.86*Math.min(1,(1-s)*1.6)**1.4);const f=1+(o-1)*t,p=(r+1)%t;o===1?h.push(0,f+p,f+r):h.push(f-t+r,f-t+p,f+p,f-t+r,f+p,f+r)}const a=new k;return a.setAttribute("position",new A(e,3)),a.setAttribute("color",new A(n,4)),a.setIndex(h),a.computeVertexNormals(),a}function Ut(){const l=[],t=(n,h,i=0)=>{const a=n.index?n.toNonIndexed():n;a.deleteAttribute("uv");const o=a.getAttribute("position"),r=new Float32Array(o.count*3);for(let c=0;c<o.count;c++){const s=G.clamp(i+.5-o.getY(c)*.7+.25*Math.sin(o.getX(c)*9+o.getZ(c)*7),0,1),u=.55+.45*G.smoothstep(o.getY(c),0,.5);r[c*3]=u*h*(1+.35*s),r[c*3+1]=u*h*(1-.3*s),r[c*3+2]=u*h*(1-.55*s)}a.setAttribute("color",new P(r,3)),l.push(a)},e=(n,h,i)=>{const a=new V(n,h,.035,5,3,1),o=a.getAttribute("position");for(let r=0;r<o.count;r++){const c=o.getX(r),s=o.getY(r),u=s>h*.4?.07*Math.sin(c*23):0;o.setXYZ(r,c,s+u,o.getZ(r)+i*c*c+.05*Math.sin(s*9+c*4))}return a.computeVertexNormals(),a};t(new V(.62,.36,.46,2,2,2).rotateY(.3).rotateZ(.08).translate(.02,.2,0),.5,.1);for(let n=0;n<3;n++)t(new D(.075,.075,.16,9).rotateZ(.1).translate(-.17+n*.19,.44,-.02-n*.05),.86);t(e(1.15,.62,-.42).rotateX(-.62).rotateY(.22).translate(.02,.36,.42),1.02,-.15),t(e(.8,.5,.5).rotateX(.75).rotateY(-.5).translate(-.34,.27,-.42),.88,.2),t(new $(.27,.085,7,16).rotateX(1.24).rotateY(.4).translate(.66,.16,-.24),.28,-.4),t(new D(.12,.12,.09,9).rotateX(-.33).rotateY(.4).translate(.66,.15,-.24),.8);for(let n=0;n<3;n++)t(new $(.46-n*.05,.026,5,12,Math.PI*.72).rotateY(1.2+n*.12).translate(-.5+n*.27,.05,.06-n*.03),.75,.25);return t(new D(.03,.035,1.05,6).rotateZ(1.18).rotateY(.7).translate(.24,.5,.12),.7,.3),ht(l)}function jt(l){const t=st(l,.42,1,.38,{round:.4,cuts:12,bite:.2,steps:9}),e=t.getAttribute("position");for(let n=0;n<e.count;n++){const h=Math.max(0,e.getY(n)+.5),i=1.18-.82*h**1.4;e.setXYZ(n,e.getX(n)*i+.06*h*h,e.getY(n),e.getZ(n)*i)}return t.computeVertexNormals(),t}function kt(){const l=[],t=[],e=[],n=(a,o,r,c,s,u)=>{const d=o.clone().sub(a),m=new U(d.z,0,-d.x);m.lengthSq()<1e-4&&m.set(1,0,0),m.normalize();const f=d.clone().cross(m).normalize(),p=4,w=l.length/3,z=new U;for(let x=0;x<=p;x++){const M=x/p,b=r+(c-r)*M;z.copy(a).addScaledVector(d,M),z.y+=u*Math.sin(M*Math.PI),z.x+=.06*d.length()*Math.sin(M*7+a.y*9);for(let T=0;T<=s;T++){const v=T/s*Math.PI*2;l.push(z.x+(m.x*Math.cos(v)+f.x*Math.sin(v))*b,z.y+(m.y*Math.cos(v)+f.y*Math.sin(v))*b,z.z+(m.z*Math.cos(v)+f.z*Math.sin(v))*b),t.push(T/s*1.5,M*d.length()*1.4)}}for(let x=0;x<p;x++)for(let M=0;M<s;M++){const b=w+x*(s+1)+M;e.push(b,b+1,b+s+1,b+1,b+s+2,b+s+1)}},h=(a,o,r)=>new U(a,o,r);n(h(0,0,0),h(.1,1.7,.05),.24,.14,7,0),n(h(.1,1.66,.05),h(-.12,3.2,-.1),.14,.035,6,0);for(const[a,o,r,c,s]of[[.95,.4,1.05,.75,.085],[1.25,2.7,1.2,.95,.09],[1.6,4.5,1,.9,.075],[1.95,1.4,.85,.8,.06],[2.3,3.5,.6,.62,.045]]){const u=Math.cos(o),d=Math.sin(o),m=h(.08*(a/1.7),a,.04),f=h(u*r,a+c,d*r),p=m.clone().lerp(f,.55);n(m,f,s,.012,5,.09),n(p,h(u*r*.9-d*.42,a+c*.62,d*r*.9+u*.42),s*.5,.01,4,.05),n(p,h(u*r*.72+d*.34,a+c*1.1,d*r*.72-u*.34),s*.45,.01,4,-.04)}const i=new k;return i.setAttribute("position",new A(l,3)),i.setAttribute("uv",new A(t,2)),i.setIndex(e),i.computeVertexNormals(),i}function Bt(l=!0){const t=[],e=[],n=[],h=[[0,.36],[.05,.24],[.2,.19],[.55,.135],[1,.045]],i=8;for(const[o,r]of h)for(let c=0;c<=i;c++){const s=c/i*Math.PI*2,u=o<.03?1+.3*Math.sin(s*3+.6):1;t.push(Math.cos(s)*r*u+.03*Math.sin(o*4),o-.5,Math.sin(s)*r*u),e.push(c/i*2,o*5)}for(let o=0;o<h.length-1;o++)for(let r=0;r<i;r++){const c=o*(i+1)+r,s=c+i+1;n.push(c,s,c+1,s,s+1,c+1)}if(l)for(let o=0;o<5;o++){const r=o*2.4+.5,c=.2+o*.055-.5,s=t.length/3,u=Math.cos(r),d=Math.sin(r),m=.42+o%3*.1;t.push(u*.1-d*.028,c,d*.1+u*.028,u*.1+d*.028,c,d*.1-u*.028),t.push(u*.1,c+.02,d*.1,u*m,c+.015-o*.004,d*m),e.push(0,0,.3,0,.15,.2,.15,1),n.push(s,s+3,s+1,s+1,s+3,s+2,s+2,s+3,s)}const a=new k;return a.setAttribute("position",new A(t,3)),a.setAttribute("uv",new A(e,2)),a.setIndex(n),a.computeVertexNormals(),a}function Yt(l=8,t=3){const e=[],n=[],h=[],i=[],a=[];let o=t;const r=()=>(o=o*16807%2147483647)/2147483647,c=3;for(let u=0;u<2;u++)for(let d=0;d<l;d++){const m=(d+u*.5+(r()-.5)*.35)/l*Math.PI*2,f=Math.cos(m),p=Math.sin(m),w=(u?.82:1.1)*(.88+r()*.24),z=u?.86:.4,x=(u?.72:.86)*(.88+r()*.3),M=w*.36,b=(r()-.5)*.3,T=e.length/3;for(let v=0;v<=c;v++){const C=v/c,S=w*C*(1-.1*C),g=z-x*C**1.35+.1*Math.sin(C*3);for(const y of[-1,0,1]){const _=f*S-p*y*M,F=p*S+f*y*M;e.push(_,g-Math.abs(y)*(.15+.06*C)+y*b*M,F),n.push(.5+y*.5,.985-.97*C);const N=f*S*.9-p*y*.5,B=p*S*.9+f*y*.5,Y=.55+g*.25,j=Math.hypot(N,Y,B);i.push(N/j,Y/j,B/j);const E=(.3+.95*C)*(u?1.12:.92);h.push(E*.96,E,E*.9)}}for(let v=0;v<c;v++)for(let C=0;C<2;C++){const S=T+v*3+C;a.push(S,S+1,S+3,S+1,S+4,S+3)}}const s=new k;return s.setAttribute("position",new A(e,3)),s.setAttribute("normal",new A(i,3)),s.setAttribute("uv",new A(n,2)),s.setAttribute("color",new A(h,3)),s.setIndex(a),s}let I;function At(){return I||(I=new J(new Uint8Array([90,100,80,255]),1,1),I.name="bough",I.colorSpace=pt,I.magFilter=Q,I.minFilter=tt,I.generateMipmaps=!0,I.userData.shared=!0,I.needsUpdate=!0,typeof createImageBitmap=="function"&&typeof document<"u"&&ot("bough.webp",I),I)}function Et(){return vt(new ct({map:At(),alphaTest:.42,roughness:1,vertexColors:!0,side:lt}))}function Gt(){const l=[],t=[],e=(i,a,o,r,c=!1)=>{l.push(Math.cos(o)*i,a,Math.sin(o)*i),t.push(c?.9:r,c?.62:r,c?.2:r)};for(let i=0;i<5;i++){const a=i/5*Math.PI*2;for(const o of[-1,1])e(.12,0,a,.5,!0),o>0&&e(.95,.5,a+.42,1),e(1.35,.42,a,.82),o<0&&e(.95,.5,a-.42,1)}const n=new k;n.setAttribute("position",new A(l,3)),n.setAttribute("color",new A(t,3));const h=l.map((i,a)=>a%3===1?1:-i*.35);return n.setAttribute("normal",new A(h,3)),n.normalizeNormals(),n}const St={value:0};function Xt(l){const t=l.onBeforeCompile;return l.customProgramCacheKey=()=>"needles"+t.toString(),l.onBeforeCompile=(e,n)=>{t.call(l,e,n),Object.assign(e.uniforms,{breeze:St,capTint:X.tint,capCover:X.cover}),e.vertexShader=`uniform float breeze; varying float lies;
`+et+yt+e.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
        {
          vec2 stands = vec2(0.0);
          #ifdef USE_INSTANCING
            stands = instanceMatrix[3].xz;
          #endif
          vec2 tips = grassWind(stands, breeze, .41);
          float light = smoothstep(-1.28,1.63,cloudBand(stands,0.));
          // The texture runs from the stem (v=.985) out to the free needles.
          // Ease into the bend so anchored boughs stay attached when gusts pass.
          float tip = clamp((.985-uv.y)/.97,0.,1.);
          float bend = tip*tip;
          transformed.y += .27 * bend * tips.y;
          #ifdef USE_INSTANCING
            vec2 sway = tips * (.26*bend / max(.001,length(instanceMatrix[0].xz)));
            transformed.xz += vec2(dot(instanceMatrix[0].xz,sway),dot(instanceMatrix[2].xz,sway));
          #endif
          #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA) || defined(USE_INSTANCING_COLOR)
            vColor.rgb *= mix(vec3(.87,.91,.98),vec3(1.06,1.04,.99) + tip*vec3(.1,.065,.01),light);
          #endif
          lies = smoothstep(.3,1.05,color.g) * (.49+.5*tip);
        }`),e.fragmentShader=`uniform vec3 capTint; uniform float capCover; varying float lies;
`+e.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
        // Only snow, which is pale, stays on a bough. Moss does not.
        diffuseColor.rgb = mix(diffuseColor.rgb, capTint, lies * capCover * smoothstep(0.4, 0.6, capTint.g));`).replace("#include <alphatest_fragment>",`{
          vec2 texels = vec2(256.0, 512.0) * fwidth(vMapUv);
          diffuseColor.a *= 1.0 + 0.32 * max(0.0, log2(max(texels.x, texels.y)));
        }
        #include <alphatest_fragment>`)},l}class Dt{where;shades;slots;shown=0;mesh;per;constructor(t,e){this.mesh=t,this.per=e;const n=t.count;this.where=t.instanceMatrix.array.slice(0,n*16),this.shades=t.instanceColor?t.instanceColor.array.slice(0,n*3):new Float32Array(n*3).fill(1),this.slots=new Int32Array(n).fill(-1),t.instanceColor??=new ut(new Float32Array(n*3).fill(1),3),t.instanceMatrix.setUsage(W),t.instanceColor.setUsage(W),t.frustumCulled=!1}put(t,e){e.toArray(this.where,t*16);const n=this.slots[t];n>=0&&e.toArray(this.mesh.instanceMatrix.array,n*16)}getMatrixAt(t,e){return e.fromArray(this.where,t*16)}settle(){const t=this.mesh.instanceMatrix;t.clearUpdateRanges(),t.addUpdateRange(0,this.shown*16),t.needsUpdate=!0}window=(t,e,n,h)=>{const{instanceMatrix:i,instanceColor:a}=this.mesh;let o=0;const r=this.slots.length/this.per;for(let c=0;c<r;c++){const s=c*this.per,u=this.where[s*16+12],d=this.where[s*16+14],m=u>=t&&u<=n&&d>=e&&d<=h;for(let f=s;f<s+this.per;f++){if(!m){this.slots[f]=-1;continue}for(let p=0;p<16;p++)i.array[o*16+p]=this.where[f*16+p];for(let p=0;p<3;p++)a.array[o*3+p]=this.shades[f*3+p];this.slots[f]=o++}}this.shown=this.mesh.count=o,o&&(this.settle(),a.clearUpdateRanges(),a.addUpdateRange(0,o*3),a.needsUpdate=!0)}}export{nt as E,Dt as G,Yt as a,kt as b,Et as c,wt as d,Ut as e,jt as f,zt as g,st as h,yt as i,et as j,Nt as k,It as l,vt as m,Xt as n,Gt as o,St as p,X as s,Bt as t,Tt as u,Ft as w};
