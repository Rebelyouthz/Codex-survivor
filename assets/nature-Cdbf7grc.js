import{a_ as J,F as A,V as N,C as ct,B as V,c as G,i as P,h as B,H as Q,U as lt,J as tt,N as et,e as ut,o as dt,b as ht,D as W,g as D,T as q,n as ft,a$ as pt,b0 as mt,_ as gt}from"./three-DcXDkg4l.js";function nt(i){return window.zeroMedia?.[i]??"./media/"+i}function $(i,t){const n=t&&!window.zeroMedia,e=nt(i+(n?".small.glb":".glb")),u=vt.has(i)?"?v=armed3":yt.has(i)?"?v=seams2":"";return{url:e.startsWith("./media/")?e+u:e,small:n}}async function Ft(i,t){const n=typeof matchMedia=="function"&&matchMedia("(pointer: coarse)").matches,{url:e,small:u}=$(i,n);try{return await t.loadAsync(e)}catch(c){if(!u)throw c;return t.loadAsync($(i,!1).url)}}const vt=new Set(["dogman","werewolf","wendigo","grey","mantid","veil","visitor","vampire","goatman","king"]),yt=new Set(["bones","skeleton","rake","visitor","troll","goblin","hollow","hexer","quiet","draugr","acolyte","cantor","ashmaw","rimejaw","vampire","ashguard","goatman","devil","frostseer","king","bockfot","reptile","jotun","lizard","draconian"]),K="reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );",L="#define RE_IndirectSpecular		RE_IndirectSpecular_Physical";function wt(i=J){const t=i.lights_physical_pars_fragment;return!t.includes(K)||!t.includes(L)?!1:(i.lights_physical_pars_fragment=t.replace(K,`#ifndef MATTE
    if ( dotNL > 0.0 )
      reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )
        * ( 1.0 + material.specularColorBlended * material.roughness * material.roughness * 0.62 );
  #endif`).replace(L,`#if defined( USE_ENVMAP ) || defined( USE_LIGHTPROBE_VOLUME )
${L}
#endif`),!0)}function xt(i){return i.defines={...i.defines,MATTE:""},i}wt();function Mt(i=J){const t=i.shadowmap_pars_fragment,n="float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;",e=t.indexOf(n),u=t.indexOf(") * 0.2;",e);if(e<0||u<0||!t.includes("goldenAngle = 2.399963229728653;"))return!1;let c=t.slice(e,u);for(let s=0;s<5;s++){const o="vogelDiskSample( "+s+", 5, phi ) * radius";if(!c.includes(o))return!1;const r=Math.sqrt((s+.5)/5),l=s*2.399963229728653,a=(r*Math.cos(l)).toFixed(12),d=(r*Math.sin(l)).toFixed(12);c=c.replace(o,"disk * vec2( "+a+", "+d+" )")}return i.shadowmap_pars_fragment=t.slice(0,e)+c.replace(n,n+`
    vec2 basis=vec2(cos(phi),sin(phi))*radius;
    mat2 disk=mat2(basis,vec2(-basis.y,basis.x));`)+t.slice(u),!0}Mt();const ot=`float cloudBand(vec2 p, float t) {
  return sin(dot(p,vec2(.4,.23))+t*.37) + sin(dot(p,vec2(-.21,.64))+t*.22);
}
`,Tt=ot+`vec3 canopyWind(vec2 p, float t) {
  float cloud = cloudBand(p, t);
  float sweep = sin(dot(p,vec2(.85,1.34))+t*2.2);
  return vec3(.34*sweep + .11*cloud, .11*sweep - .083*cloud,
              smoothstep(-1.28,1.63,cloud));
}
`;function kt(i,t){const{position:n}=i.attributes,e=new A(new Float32Array(n.count*4),4);for(let s=0;s<t.length;++s){const o=t[s],r=(t[s+1]??n.count)-1,l=.5*(n.getX(o)+n.getX(o+1)),a=.5*(n.getZ(o)+n.getZ(o+1)),d=s*.618034%1;for(let h=o;h<=r;h+=2){const m=Math.min(r,h+1),f=.5*(n.getX(h)+n.getX(m))-l,p=.5*(n.getZ(h)+n.getZ(m))-a,x=n.getY(h)/n.getY(r);e.setXYZW(h,f,p,x,d),m!==h&&e.setXYZW(m,f,p,x,d)}}i.setAttribute("stem",e),i.computeVertexNormals();const u=i.attributes.normal,c=new N;for(let s=0;s<u.count;s++)c.fromBufferAttribute(u,s),c.y=.48+.72*Math.abs(c.y),c.normalize(),u.setXYZ(s,c.x,c.y,c.z)}const bt=`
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
`,at=.77,H=new Map;function At(i){let t=H.get(i);if(t)return t;const n=Math.round(at*255);return t=new Q(new Uint8Array([n,n,n,255]),1,1),t.name="detail-"+i,t.wrapS=t.wrapT=lt,t.magFilter=tt,t.minFilter=et,t.generateMipmaps=!0,t.userData.shared=!0,t.needsUpdate=!0,H.set(i,t),typeof createImageBitmap=="function"&&typeof document<"u"&&st("detail-"+i+".webp",t),t}async function st(i,t){try{const n=await fetch(nt(i));if(!n.ok)return;const e=await createImageBitmap(await n.blob(),{colorSpaceConversion:"none",premultiplyAlpha:"none"});t.dispose(),t.source=new mt(e),t.isDataTexture=!1,t.needsUpdate=!0}catch{}}const X={tint:{value:new ct(6123586)},cover:{value:0},living:!0,leaves:void 0};function Nt(i,t){const n=i.onBeforeCompile,e=n!==pt.prototype.onBeforeCompile,u={detailMap:{value:At(t.map)},detailSpan:{value:1/t.span},capTint:X.tint,capCover:t.settles===!1?{value:0}:X.cover,relief:{value:t.relief??1},grain:{value:t.grain??1}};return i.customProgramCacheKey=()=>"weathered"+(t.own?"own":"")+(e?n.toString():""),i.onBeforeCompile=(c,s)=>{e&&n.call(i,c,s),Object.assign(c.uniforms,u),c.vertexShader=`varying vec3 dressAt;
`+c.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
        {
          vec4 at = vec4(transformed, 1.0);
          ${t.own?"dressAt = at.xyz;":`#ifdef USE_INSTANCING
            at = instanceMatrix * at;
          #endif
          dressAt = (modelMatrix * at).xyz;`}
        }`),c.fragmentShader=`varying vec3 dressAt;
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
`+c.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        float creviceLight;
        {
          vec3 up = inverseTransformDirection(normal, viewMatrix);
          vec3 grit = dressed(dressAt * detailSpan, ${t.own?"normalize(cross(dFdx(dressAt), dFdy(dressAt)))":"up"}) / ${at.toFixed(3)};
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
 reflectedLight.indirectDiffuse *= creviceLight;`)},i}function St(i){const t=(n,e,u)=>{let c=Math.imul(n,374761393)^Math.imul(e,668265263)^Math.imul(u,2147483647)^Math.imul(i,1274126177);return c=Math.imul(c^c>>>13,1274126177),((c^c>>>16)>>>0)/4294967296};return(n,e,u)=>{const c=Math.floor(n),s=Math.floor(e),o=Math.floor(u);let r=n-c,l=e-s,a=u-o;r=r*r*(3-2*r),l=l*l*(3-2*l),a=a*a*(3-2*a);const d=(f,p)=>{const x=t(c,s+f,o+p);return x+(t(c+1,s+f,o+p)-x)*r},h=d(0,0)+(d(1,0)-d(0,0))*l,m=d(0,1)+(d(1,1)-d(0,1))*l;return(h+(m-h)*a)*2-1}}function zt(i,t,n,e){const u=i.getAttribute("position").array,c=i.index.array,s=new Int32Array((t+1)*(n+1)*(e+1)).fill(-1),o=[],r=new Uint16Array(c.length);let l=0;for(let d=0;d<c.length;d++){const h=c[d]*3,m=u[h],f=u[h+1],p=u[h+2],x=(Math.round((m+.5)*t)*(n+1)+Math.round((f+.5)*n))*(e+1)+Math.round((p+.5)*e);s[x]<0&&(s[x]=l++,o.push(m,f,p)),r[d]=s[x]}const a=new B;return a.setAttribute("position",new A(o,3)),a.setIndex(new P(r,1)),a}function rt(i,t,n,e,u={}){const{cuts:c=9,bite:s=.2,round:o=.55,steps:r=9}=u;let l=i*7919+17>>>0;const a=()=>(l=Math.imul(1664525,l)+1013904223>>>0,l/4294967296);for(let g=0;g<4;g++)a();const d=Math.max(t,n,e),h=Math.min(4,r-1),m=g=>Math.max(h,Math.round(r*g/d));let f=new V(1,1,1,m(t),m(n),m(e));f.deleteAttribute("uv"),f.deleteAttribute("normal"),f=zt(f,m(t),m(n),m(e));const p=f.getAttribute("position"),x=Array.from({length:c},()=>{const g=a()*1.5-.55,w=a()*Math.PI*2,_=Math.sqrt(Math.max(.05,1-Math.min(1,g*g))),F=new N(Math.cos(w)*_,g,Math.sin(w)*_).normalize(),k=(Math.abs(F.x)+Math.abs(F.y)+Math.abs(F.z))*.5*(1-.32*o);return{n:F,at:k*(1-s*(.35+a()))}}),C=St(i),y=new N,M=new N,b=new Float32Array(p.count);for(let g=0;g<p.count;g++){y.fromBufferAttribute(p,g),M.copy(y).normalize().multiplyScalar(.56),y.lerp(M,o*.78);for(const{n:Z,at:it}of x){const O=y.dot(Z)-it;O>0&&y.addScaledVector(Z,-O*.93)}const w=y.x*t,_=y.y*n,F=y.z*e,k=C(w*.9+7,_*.7,F*.9),U=C(w*2.7,_*2.2+3,F*2.7),Y=1-Math.abs(C(w*1.5+31,_*1.1,F*1.5-9)),j=k*.075+U*.032-Y**8*.07,E=Math.min(t,n,e),R=1+j*Math.min(1.1,.35+E*.6)/Math.max(.25,Math.min(t,e)*.5);b[g]=k*.4+U*.5-Y**8*1.5,p.setXYZ(g,w*R,_*(1+j*.35),F*R)}f.computeVertexNormals();const T=f.getAttribute("normal"),v=new Float32Array(p.count*3),z=.9+a()*.2,S=(a()-.5)*.08;for(let g=0;g<p.count;g++){const w=G.smoothstep(p.getY(g)+n/2,-.05,Math.min(1.3,n*.75)),_=z*(.52+.48*w)*(.95+b[g]*.16)*(.93+.12*T.getY(g));v[g*3]=_*(1+S),v[g*3+1]=_,v[g*3+2]=_*(1-S)}return f.setAttribute("color",new P(v,3)),f}function jt(i,t,n,e,u){return rt(i,t,n,e,u).scale(1/t,1/n,1/e)}function Bt(i=4,t=13){const n=[0,0,0],e=[1,1,1,1],u=[],c=(o,r)=>{const l=o*o+r*r,a=Math.max(0,1-l)**2,d=G.smoothstep(r,-.75,.5)*(1-G.smoothstep(r,.12+o*.2,.62));return a*(.34+.95*d)+.05*Math.sin(o*7+r*3)*a};n[1]=c(0,0);for(let o=1;o<=i;o++)for(let r=0;r<t;r++){const l=r/t*Math.PI*2,a=o/i,d=1+.12*Math.sin(l*3+1)*a,h=Math.cos(l)*a,m=Math.sin(l)*a;n.push(h*d,o===i?.004:c(h,m)+.004,m*d),e.push(1,1,1,.86*Math.min(1,(1-a)*1.6)**1.4);const f=1+(o-1)*t,p=(r+1)%t;o===1?u.push(0,f+p,f+r):u.push(f-t+r,f-t+p,f+p,f-t+r,f+p,f+r)}const s=new B;return s.setAttribute("position",new A(n,3)),s.setAttribute("color",new A(e,4)),s.setIndex(u),s.computeVertexNormals(),s}function Ut(){const i=[],t=(e,u,c=0)=>{const s=e.index?e.toNonIndexed():e;s.deleteAttribute("uv");const o=s.getAttribute("position"),r=new Float32Array(o.count*3);for(let l=0;l<o.count;l++){const a=G.clamp(c+.5-o.getY(l)*.7+.25*Math.sin(o.getX(l)*9+o.getZ(l)*7),0,1),d=.55+.45*G.smoothstep(o.getY(l),0,.5);r[l*3]=d*u*(1+.35*a),r[l*3+1]=d*u*(1-.3*a),r[l*3+2]=d*u*(1-.55*a)}s.setAttribute("color",new P(r,3)),i.push(s)},n=(e,u,c)=>{const s=new V(e,u,.035,5,3,1),o=s.getAttribute("position");for(let r=0;r<o.count;r++){const l=o.getX(r),a=o.getY(r),d=a>u*.4?.07*Math.sin(l*23):0;o.setXYZ(r,l,a+d,o.getZ(r)+c*l*l+.05*Math.sin(a*9+l*4))}return s.computeVertexNormals(),s};t(new V(.62,.36,.46,2,2,2).rotateY(.3).rotateZ(.08).translate(.02,.2,0),.5,.1);for(let e=0;e<3;e++)t(new D(.075,.075,.16,9).rotateZ(.1).translate(-.17+e*.19,.44,-.02-e*.05),.86);t(n(1.15,.62,-.42).rotateX(-.62).rotateY(.22).translate(.02,.36,.42),1.02,-.15),t(n(.8,.5,.5).rotateX(.75).rotateY(-.5).translate(-.34,.27,-.42),.88,.2),t(new q(.27,.085,7,16).rotateX(1.24).rotateY(.4).translate(.66,.16,-.24),.28,-.4),t(new D(.12,.12,.09,9).rotateX(-.33).rotateY(.4).translate(.66,.15,-.24),.8);for(let e=0;e<3;e++)t(new q(.46-e*.05,.026,5,12,Math.PI*.72).rotateY(1.2+e*.12).translate(-.5+e*.27,.05,.06-e*.03),.75,.25);return t(new D(.03,.035,1.05,6).rotateZ(1.18).rotateY(.7).translate(.24,.5,.12),.7,.3),ft(i)}function Yt(i){const t=rt(i,.42,1,.38,{round:.4,cuts:12,bite:.2,steps:9}),n=t.getAttribute("position");for(let e=0;e<n.count;e++){const u=Math.max(0,n.getY(e)+.5),c=1.18-.82*u**1.4;n.setXYZ(e,n.getX(e)*c+.06*u*u,n.getY(e),n.getZ(e)*c)}return t.computeVertexNormals(),t}function Et(){const i=[],t=[],n=[],e=(s,o,r,l,a,d)=>{const h=o.clone().sub(s),m=new N(h.z,0,-h.x);m.lengthSq()<1e-4&&m.set(1,0,0),m.normalize();const f=h.clone().cross(m).normalize(),p=4,x=i.length/3,C=new N;for(let y=0;y<=p;y++){const M=y/p,b=r+(l-r)*M;C.copy(s).addScaledVector(h,M),C.y+=d*Math.sin(M*Math.PI),C.x+=.06*h.length()*Math.sin(M*7+s.y*9);for(let T=0;T<=a;T++){const v=T/a*Math.PI*2;i.push(C.x+(m.x*Math.cos(v)+f.x*Math.sin(v))*b,C.y+(m.y*Math.cos(v)+f.y*Math.sin(v))*b,C.z+(m.z*Math.cos(v)+f.z*Math.sin(v))*b),t.push(T/a*1.5,M*h.length()*1.4)}}for(let y=0;y<p;y++)for(let M=0;M<a;M++){const b=x+y*(a+1)+M;n.push(b,b+1,b+a+1,b+1,b+a+2,b+a+1)}},u=(s,o,r)=>new N(s,o,r);e(u(0,0,0),u(.1,1.7,.05),.24,.14,7,0),e(u(.1,1.66,.05),u(-.12,3.2,-.1),.14,.035,6,0);for(const[s,o,r,l,a]of[[.95,.4,1.05,.75,.085],[1.25,2.7,1.2,.95,.09],[1.6,4.5,1,.9,.075],[1.95,1.4,.85,.8,.06],[2.3,3.5,.6,.62,.045]]){const d=Math.cos(o),h=Math.sin(o),m=u(.08*(s/1.7),s,.04),f=u(d*r,s+l,h*r),p=m.clone().lerp(f,.55);e(m,f,a,.012,5,.09),e(p,u(d*r*.9-h*.42,s+l*.62,h*r*.9+d*.42),a*.5,.01,4,.05),e(p,u(d*r*.72+h*.34,s+l*1.1,h*r*.72-d*.34),a*.45,.01,4,-.04)}const c=new B;return c.setAttribute("position",new A(i,3)),c.setAttribute("uv",new A(t,2)),c.setIndex(n),c.computeVertexNormals(),c}function Gt(i=!0){const t=[],n=[],e=[],u=[[0,.36],[.05,.24],[.2,.19],[.55,.135],[1,.045]],c=8;for(const[o,r]of u)for(let l=0;l<=c;l++){const a=l/c*Math.PI*2,d=o<.03?1+.3*Math.sin(a*3+.6):1;t.push(Math.cos(a)*r*d+.03*Math.sin(o*4),o-.5,Math.sin(a)*r*d),n.push(l/c*2,o*5)}for(let o=0;o<u.length-1;o++)for(let r=0;r<c;r++){const l=o*(c+1)+r,a=l+c+1;e.push(l,a,l+1,a,a+1,l+1)}if(i)for(let o=0;o<5;o++){const r=o*2.4+.5,l=.2+o*.055-.5,a=t.length/3,d=Math.cos(r),h=Math.sin(r),m=.42+o%3*.1;t.push(d*.1-h*.028,l,h*.1+d*.028,d*.1+h*.028,l,h*.1-d*.028),t.push(d*.1,l+.02,h*.1,d*m,l+.015-o*.004,h*m),n.push(0,0,.3,0,.15,.2,.15,1),e.push(a,a+3,a+1,a+1,a+3,a+2,a+2,a+3,a)}const s=new B;return s.setAttribute("position",new A(t,3)),s.setAttribute("uv",new A(n,2)),s.setIndex(e),s.computeVertexNormals(),s}function Xt(i=8,t=3){const n=[],e=[],u=[],c=[],s=[];let o=t;const r=()=>(o=o*16807%2147483647)/2147483647,l=3;for(let d=0;d<2;d++)for(let h=0;h<i;h++){const m=(h+d*.5+(r()-.5)*.35)/i*Math.PI*2,f=Math.cos(m),p=Math.sin(m),x=(d?.82:1.1)*(.88+r()*.24),C=d?.86:.4,y=(d?.72:.86)*(.88+r()*.3),M=x*.36,b=(r()-.5)*.3,T=n.length/3;for(let v=0;v<=l;v++){const z=v/l,S=x*z*(1-.1*z),g=C-y*z**1.35+.1*Math.sin(z*3);for(const w of[-1,0,1]){const _=f*S-p*w*M,F=p*S+f*w*M;n.push(_,g-Math.abs(w)*(.15+.06*z)+w*b*M,F),e.push(.5+w*.5,.985-.97*z);const k=f*S*.9-p*w*.5,U=p*S*.9+f*w*.5,Y=.55+g*.25,j=Math.hypot(k,Y,U);c.push(k/j,Y/j,U/j);const E=(.3+.95*z)*(d?1.12:.92);u.push(E*.96,E,E*.9)}}for(let v=0;v<l;v++)for(let z=0;z<2;z++){const S=T+v*3+z;s.push(S,S+1,S+3,S+1,S+4,S+3)}}const a=new B;return a.setAttribute("position",new A(n,3)),a.setAttribute("normal",new A(c,3)),a.setAttribute("uv",new A(e,2)),a.setAttribute("color",new A(u,3)),a.setIndex(s),a}let I;function _t(){return I||(I=new Q(new Uint8Array([90,100,80,255]),1,1),I.name="bough",I.colorSpace=gt,I.magFilter=tt,I.minFilter=et,I.generateMipmaps=!0,I.userData.shared=!0,I.needsUpdate=!0,typeof createImageBitmap=="function"&&typeof document<"u"&&st("bough.webp",I),I)}function Dt(){return xt(new ut({map:_t(),alphaTest:.42,roughness:1,vertexColors:!0,side:dt}))}function Lt(){const i=[],t=[],n=(c,s,o,r,l=!1)=>{i.push(Math.cos(o)*c,s,Math.sin(o)*c),t.push(l?.9:r,l?.62:r,l?.2:r)};for(let c=0;c<5;c++){const s=c/5*Math.PI*2;for(const o of[-1,1])n(.12,0,s,.5,!0),o>0&&n(.95,.5,s+.42,1),n(1.35,.42,s,.82),o<0&&n(.95,.5,s-.42,1)}const e=new B;e.setAttribute("position",new A(i,3)),e.setAttribute("color",new A(t,3));const u=i.map((c,s)=>s%3===1?1:-c*.35);return e.setAttribute("normal",new A(u,3)),e.normalizeNormals(),e}const Ct={value:0};function Vt(i){const t=i.onBeforeCompile;return i.customProgramCacheKey=()=>"needles"+t.toString(),i.onBeforeCompile=(n,e)=>{t.call(i,n,e),Object.assign(n.uniforms,{breeze:Ct,capTint:X.tint,capCover:X.cover}),n.vertexShader=`uniform float breeze; varying float lies;
`+ot+bt+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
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
        }`),n.fragmentShader=`uniform vec3 capTint; uniform float capCover; varying float lies;
`+n.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
        // Only snow, which is pale, stays on a bough. Moss does not.
        diffuseColor.rgb = mix(diffuseColor.rgb, capTint, lies * capCover * smoothstep(0.4, 0.6, capTint.g));`).replace("#include <alphatest_fragment>",`{
          vec2 texels = vec2(256.0, 512.0) * fwidth(vMapUv);
          diffuseColor.a *= 1.0 + 0.32 * max(0.0, log2(max(texels.x, texels.y)));
        }
        #include <alphatest_fragment>`)},i}class Pt{where;shades;slots;shown=0;mesh;per;constructor(t,n){this.mesh=t,this.per=n;const e=t.count;this.where=t.instanceMatrix.array.slice(0,e*16),this.shades=t.instanceColor?t.instanceColor.array.slice(0,e*3):new Float32Array(e*3).fill(1),this.slots=new Int32Array(e).fill(-1),t.instanceColor??=new ht(new Float32Array(e*3).fill(1),3),t.instanceMatrix.setUsage(W),t.instanceColor.setUsage(W),t.frustumCulled=!1}put(t,n){n.toArray(this.where,t*16);const e=this.slots[t];e>=0&&n.toArray(this.mesh.instanceMatrix.array,e*16)}getMatrixAt(t,n){return n.fromArray(this.where,t*16)}settle(){const t=this.mesh.instanceMatrix;t.clearUpdateRanges(),t.addUpdateRange(0,this.shown*16),t.needsUpdate=!0}window=(t,n,e,u)=>{const{instanceMatrix:c,instanceColor:s}=this.mesh;let o=0;const r=this.slots.length/this.per;for(let l=0;l<r;l++){const a=l*this.per,d=this.where[a*16+12],h=this.where[a*16+14],m=d>=t&&d<=e&&h>=n&&h<=u;for(let f=a;f<a+this.per;f++){if(!m){this.slots[f]=-1;continue}for(let p=0;p<16;p++)c.array[o*16+p]=this.where[f*16+p];for(let p=0;p<3;p++)s.array[o*3+p]=this.shades[f*3+p];this.slots[f]=o++}}this.shown=this.mesh.count=o,o&&(this.settle(),s.clearUpdateRanges(),s.addUpdateRange(0,o*3),s.needsUpdate=!0)}}export{at as E,Pt as G,Xt as a,Et as b,Dt as c,At as d,Ut as e,Yt as f,nt as g,rt as h,Tt as i,bt as j,ot as k,Bt as l,xt as m,Vt as n,kt as o,Lt as p,Ct as q,Ft as r,X as s,Gt as t,jt as u,$ as v,Nt as w};
