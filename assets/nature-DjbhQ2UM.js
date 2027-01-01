import{a_ as J,F as A,V as T,C as it,B as P,c as G,i as R,h as U,H as Q,U as ct,J as tt,N as et,e as lt,o as ut,b as dt,D as W,g as V,T as q,n as ft,a$ as ht,b0 as pt,_ as mt}from"./three-c2oVjEG1.js";function nt(i){return window.zeroMedia?.[i]??"./media/"+i}function $(i,t){const n=t&&!window.zeroMedia,e=nt(i+(n?".small.glb":".glb")),u=gt.has(i)?"?v=armed3":vt.has(i)?"?v=seams2":"";return{url:e.startsWith("./media/")?e+u:e,small:n}}async function Ft(i,t){const n=typeof matchMedia=="function"&&matchMedia("(pointer: coarse)").matches,{url:e,small:u}=$(i,n);try{return await t.loadAsync(e)}catch(c){if(!u)throw c;return t.loadAsync($(i,!1).url)}}const gt=new Set(["dogman","werewolf","wendigo","grey","mantid","veil","visitor","vampire","goatman","king"]),vt=new Set(["bones","skeleton","rake","visitor","troll","goblin","hollow","hexer","quiet","draugr","acolyte","cantor","ashmaw","rimejaw","vampire","ashguard","goatman","devil","frostseer","king","bockfot","reptile","jotun","lizard","draconian"]),H="reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );",D="#define RE_IndirectSpecular		RE_IndirectSpecular_Physical";function yt(i=J){const t=i.lights_physical_pars_fragment;return!t.includes(H)||!t.includes(D)?!1:(i.lights_physical_pars_fragment=t.replace(H,`#ifndef MATTE
    if ( dotNL > 0.0 )
      reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material )
        * ( 1.0 + material.specularColorBlended * material.roughness * material.roughness * 0.62 );
  #endif`).replace(D,`#if defined( USE_ENVMAP ) || defined( USE_LIGHTPROBE_VOLUME )
${D}
#endif`),!0)}function wt(i){return i.defines={...i.defines,MATTE:""},i}yt();function xt(i=J){const t=i.shadowmap_pars_fragment,n="float phi = interleavedGradientNoise( gl_FragCoord.xy ) * 6.28318530718;",e=t.indexOf(n),u=t.indexOf(") * 0.2;",e);if(e<0||u<0||!t.includes("goldenAngle = 2.399963229728653;"))return!1;let c=t.slice(e,u);for(let a=0;a<5;a++){const o="vogelDiskSample( "+a+", 5, phi ) * radius";if(!c.includes(o))return!1;const r=Math.sqrt((a+.5)/5),l=a*2.399963229728653,s=(r*Math.cos(l)).toFixed(12),d=(r*Math.sin(l)).toFixed(12);c=c.replace(o,"disk * vec2( "+s+", "+d+" )")}return i.shadowmap_pars_fragment=t.slice(0,e)+c.replace(n,n+`
    vec2 basis=vec2(cos(phi),sin(phi))*radius;
    mat2 disk=mat2(basis,vec2(-basis.y,basis.x));`)+t.slice(u),!0}xt();const Mt=`float cloudBand(vec2 p, float t) {
  return sin(dot(p,vec2(.4,.23))+t*.37) + sin(dot(p,vec2(-.21,.64))+t*.22);
}
`,bt=Mt+`vec3 canopyWind(vec2 p, float t) {
  float cloud = cloudBand(p, t);
  float sweep = sin(dot(p,vec2(.85,1.34))+t*2.2);
  return vec3(.34*sweep + .11*cloud, .11*sweep - .083*cloud,
              smoothstep(-1.28,1.63,cloud));
}
`;function Nt(i,t){const{position:n}=i.attributes,e=new A(new Float32Array(n.count*4),4);for(let a=0;a<t.length;++a){const o=t[a],r=(t[a+1]??n.count)-1,l=.5*(n.getX(o)+n.getX(o+1)),s=.5*(n.getZ(o)+n.getZ(o+1)),d=a*.618034%1;for(let f=o;f<=r;f+=2){const m=Math.min(r,f+1),h=.5*(n.getX(f)+n.getX(m))-l,p=.5*(n.getZ(f)+n.getZ(m))-s,x=n.getY(f)/n.getY(r);e.setXYZW(f,h,p,x,d),m!==f&&e.setXYZW(m,h,p,x,d)}}i.setAttribute("stem",e),i.computeVertexNormals();const u=i.attributes.normal,c=new T;for(let a=0;a<u.count;a++)c.fromBufferAttribute(u,a),c.y=.48+.72*Math.abs(c.y),c.normalize(),u.setXYZ(a,c.x,c.y,c.z)}const kt=`
vec2 grassWind(vec2 p, float t, float blade) {
  vec2 seed = fract(vec2(dot(p, vec2(3.71, 5.37)), dot(p, vec2(-7.23, 2.69))));
  float eddy = sin(dot(p, vec2(.43, -.79)) + t * .43);
  float gust = max(0., sin(t * 1.24 - dot(p, vec2(.62, .28)) + eddy + seed.x * .92));
  gust *= gust;
  float sway = sin(t * (2.2 + 1.37 * seed.x) + 6.283 * (seed.y + .28 * blade) + .38 * gust);
  float flick = sin(t * (4.1 + 2.5 * seed.y + blade) + 6.283 * blade + .45 * sway);
  float push = .062 + .13 * gust + (.066 + .033 * gust) * sway;
  return vec2(push + .032 * flick, .36 * push + .044 * eddy - .049 * flick) * (.83 + .34 * blade);
}
`,ot=.77,K=new Map;function At(i){let t=K.get(i);if(t)return t;const n=Math.round(ot*255);return t=new Q(new Uint8Array([n,n,n,255]),1,1),t.name="detail-"+i,t.wrapS=t.wrapT=ct,t.magFilter=tt,t.minFilter=et,t.generateMipmaps=!0,t.userData.shared=!0,t.needsUpdate=!0,K.set(i,t),typeof createImageBitmap=="function"&&typeof document<"u"&&st("detail-"+i+".webp",t),t}async function st(i,t){try{const n=await fetch(nt(i));if(!n.ok)return;const e=await createImageBitmap(await n.blob(),{colorSpaceConversion:"none",premultiplyAlpha:"none"});t.dispose(),t.source=new pt(e),t.isDataTexture=!1,t.needsUpdate=!0}catch{}}const X={tint:{value:new it(6123586)},cover:{value:0},living:!0,leaves:void 0};function Tt(i,t){const n=i.onBeforeCompile,e=n!==ht.prototype.onBeforeCompile,u={detailMap:{value:At(t.map)},detailSpan:{value:1/t.span},capTint:X.tint,capCover:t.settles===!1?{value:0}:X.cover,relief:{value:t.relief??1},grain:{value:t.grain??1}};return i.customProgramCacheKey=()=>"weathered"+(t.own?"own":"")+(e?n.toString():""),i.onBeforeCompile=(c,a)=>{e&&n.call(i,c,a),Object.assign(c.uniforms,u),c.vertexShader=`varying vec3 dressAt;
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
        ivec3 major = (n.x > n.y && n.x > n.z) ? ivec3(0, 1, 2) : (n.y > n.z) ? ivec3(1, 2, 0) : ivec3(2, 0, 1);
        vec2 u = vec2(p[major.y], p[major.z]), ux = vec2(dx[major.y], dx[major.z]), uy = vec2(dy[major.y], dy[major.z]);
        vec3 seen = textureGrad(detailMap, u, ux, uy).rgb;
        // Only where the surface turns from one side to the next does it take a second look.
        ivec3 minor = (n.x < n.y && n.x < n.z) ? ivec3(0, 1, 2) : (n.y < n.z) ? ivec3(1, 2, 0) : ivec3(2, 0, 1);
        ivec3 median = ivec3(3) - minor - major;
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
        {
          vec3 up = inverseTransformDirection(normal, viewMatrix);
          vec3 grit = dressed(dressAt * detailSpan, ${t.own?"normalize(cross(dFdx(dressAt), dFdy(dressAt)))":"up"}) / ${ot.toFixed(3)};
          float height = grit.g;
          diffuseColor.rgb *= mix(vec3(1.0), grit * grit, 0.86 * grain);
          // The same look, felt: lean the normal along the slope of the grain.
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 rx = cross(sy, normal), ry = cross(normal, sx);
          float area = dot(sx, rx);
          vec3 slope = sign(area) * (dFdx(height) * rx + dFdy(height) * ry) * 0.034 * relief;
          normal = normalize(abs(area) * normal - clamp(slope, -0.38 * abs(area), 0.38 * abs(area)));
          // In patches, thicker where the stone holds water and torn by its grain.
          if (capCover > 0.) {
            float patches = sin(dressAt.x * 1.9 + sin(dressAt.z * 1.3)) * sin(dressAt.z * 2.3 - dressAt.x * 0.7 + dressAt.y);
            float cap = capCover * smoothstep(0.5, 0.92, up.y + (height - 1.0) * 0.9 + patches * 0.17 - 0.06);
            diffuseColor.rgb = mix(diffuseColor.rgb, capTint * (0.42 + 0.58 * height), cap);
          }
        }`)},i}function St(i){const t=(n,e,u)=>{let c=Math.imul(n,374761393)^Math.imul(e,668265263)^Math.imul(u,2147483647)^Math.imul(i,1274126177);return c=Math.imul(c^c>>>13,1274126177),((c^c>>>16)>>>0)/4294967296};return(n,e,u)=>{const c=Math.floor(n),a=Math.floor(e),o=Math.floor(u);let r=n-c,l=e-a,s=u-o;r=r*r*(3-2*r),l=l*l*(3-2*l),s=s*s*(3-2*s);const d=(h,p)=>{const x=t(c,a+h,o+p);return x+(t(c+1,a+h,o+p)-x)*r},f=d(0,0)+(d(1,0)-d(0,0))*l,m=d(0,1)+(d(1,1)-d(0,1))*l;return(f+(m-f)*s)*2-1}}function zt(i,t,n,e){const u=i.getAttribute("position").array,c=i.index.array,a=new Int32Array((t+1)*(n+1)*(e+1)).fill(-1),o=[],r=new Uint16Array(c.length);let l=0;for(let d=0;d<c.length;d++){const f=c[d]*3,m=u[f],h=u[f+1],p=u[f+2],x=(Math.round((m+.5)*t)*(n+1)+Math.round((h+.5)*n))*(e+1)+Math.round((p+.5)*e);a[x]<0&&(a[x]=l++,o.push(m,h,p)),r[d]=a[x]}const s=new U;return s.setAttribute("position",new A(o,3)),s.setIndex(new R(r,1)),s}function at(i,t,n,e,u={}){const{cuts:c=9,bite:a=.2,round:o=.55,steps:r=9}=u;let l=i*7919+17>>>0;const s=()=>(l=Math.imul(1664525,l)+1013904223>>>0,l/4294967296);for(let g=0;g<4;g++)s();const d=Math.max(t,n,e),f=Math.min(4,r-1),m=g=>Math.max(f,Math.round(r*g/d));let h=new P(1,1,1,m(t),m(n),m(e));h.deleteAttribute("uv"),h.deleteAttribute("normal"),h=zt(h,m(t),m(n),m(e));const p=h.getAttribute("position"),x=Array.from({length:c},()=>{const g=s()*1.5-.55,w=s()*Math.PI*2,C=Math.sqrt(Math.max(.05,1-Math.min(1,g*g))),F=new T(Math.cos(w)*C,g,Math.sin(w)*C).normalize(),k=(Math.abs(F.x)+Math.abs(F.y)+Math.abs(F.z))*.5*(1-.32*o);return{n:F,at:k*(1-a*(.35+s()))}}),_=St(i),y=new T,M=new T,b=new Float32Array(p.count);for(let g=0;g<p.count;g++){y.fromBufferAttribute(p,g),M.copy(y).normalize().multiplyScalar(.56),y.lerp(M,o*.78);for(const{n:L,at:rt}of x){const O=y.dot(L)-rt;O>0&&y.addScaledVector(L,-O*.93)}const w=y.x*t,C=y.y*n,F=y.z*e,k=_(w*.9+7,C*.7,F*.9),j=_(w*2.7,C*2.2+3,F*2.7),Y=1-Math.abs(_(w*1.5+31,C*1.1,F*1.5-9)),B=k*.075+j*.032-Y**8*.07,E=Math.min(t,n,e),Z=1+B*Math.min(1.1,.35+E*.6)/Math.max(.25,Math.min(t,e)*.5);b[g]=k*.4+j*.5-Y**8*1.5,p.setXYZ(g,w*Z,C*(1+B*.35),F*Z)}h.computeVertexNormals();const N=h.getAttribute("normal"),v=new Float32Array(p.count*3),z=.9+s()*.2,S=(s()-.5)*.08;for(let g=0;g<p.count;g++){const w=G.smoothstep(p.getY(g)+n/2,-.05,Math.min(1.3,n*.75)),C=z*(.52+.48*w)*(.95+b[g]*.16)*(.93+.12*N.getY(g));v[g*3]=C*(1+S),v[g*3+1]=C,v[g*3+2]=C*(1-S)}return h.setAttribute("color",new R(v,3)),h}function Bt(i,t,n,e,u){return at(i,t,n,e,u).scale(1/t,1/n,1/e)}function Ut(i=4,t=13){const n=[0,0,0],e=[1,1,1,1],u=[],c=(o,r)=>{const l=o*o+r*r,s=Math.max(0,1-l)**2,d=G.smoothstep(r,-.75,.5)*(1-G.smoothstep(r,.12+o*.2,.62));return s*(.34+.95*d)+.05*Math.sin(o*7+r*3)*s};n[1]=c(0,0);for(let o=1;o<=i;o++)for(let r=0;r<t;r++){const l=r/t*Math.PI*2,s=o/i,d=1+.12*Math.sin(l*3+1)*s,f=Math.cos(l)*s,m=Math.sin(l)*s;n.push(f*d,o===i?.004:c(f,m)+.004,m*d),e.push(1,1,1,.86*Math.min(1,(1-s)*1.6)**1.4);const h=1+(o-1)*t,p=(r+1)%t;o===1?u.push(0,h+p,h+r):u.push(h-t+r,h-t+p,h+p,h-t+r,h+p,h+r)}const a=new U;return a.setAttribute("position",new A(n,3)),a.setAttribute("color",new A(e,4)),a.setIndex(u),a.computeVertexNormals(),a}function jt(){const i=[],t=(e,u,c=0)=>{const a=e.index?e.toNonIndexed():e;a.deleteAttribute("uv");const o=a.getAttribute("position"),r=new Float32Array(o.count*3);for(let l=0;l<o.count;l++){const s=G.clamp(c+.5-o.getY(l)*.7+.25*Math.sin(o.getX(l)*9+o.getZ(l)*7),0,1),d=.55+.45*G.smoothstep(o.getY(l),0,.5);r[l*3]=d*u*(1+.35*s),r[l*3+1]=d*u*(1-.3*s),r[l*3+2]=d*u*(1-.55*s)}a.setAttribute("color",new R(r,3)),i.push(a)},n=(e,u,c)=>{const a=new P(e,u,.035,5,3,1),o=a.getAttribute("position");for(let r=0;r<o.count;r++){const l=o.getX(r),s=o.getY(r),d=s>u*.4?.07*Math.sin(l*23):0;o.setXYZ(r,l,s+d,o.getZ(r)+c*l*l+.05*Math.sin(s*9+l*4))}return a.computeVertexNormals(),a};t(new P(.62,.36,.46,2,2,2).rotateY(.3).rotateZ(.08).translate(.02,.2,0),.5,.1);for(let e=0;e<3;e++)t(new V(.075,.075,.16,9).rotateZ(.1).translate(-.17+e*.19,.44,-.02-e*.05),.86);t(n(1.15,.62,-.42).rotateX(-.62).rotateY(.22).translate(.02,.36,.42),1.02,-.15),t(n(.8,.5,.5).rotateX(.75).rotateY(-.5).translate(-.34,.27,-.42),.88,.2),t(new q(.27,.085,7,16).rotateX(1.24).rotateY(.4).translate(.66,.16,-.24),.28,-.4),t(new V(.12,.12,.09,9).rotateX(-.33).rotateY(.4).translate(.66,.15,-.24),.8);for(let e=0;e<3;e++)t(new q(.46-e*.05,.026,5,12,Math.PI*.72).rotateY(1.2+e*.12).translate(-.5+e*.27,.05,.06-e*.03),.75,.25);return t(new V(.03,.035,1.05,6).rotateZ(1.18).rotateY(.7).translate(.24,.5,.12),.7,.3),ft(i)}function Yt(i){const t=at(i,.42,1,.38,{round:.4,cuts:12,bite:.2,steps:9}),n=t.getAttribute("position");for(let e=0;e<n.count;e++){const u=Math.max(0,n.getY(e)+.5),c=1.18-.82*u**1.4;n.setXYZ(e,n.getX(e)*c+.06*u*u,n.getY(e),n.getZ(e)*c)}return t.computeVertexNormals(),t}function Et(){const i=[],t=[],n=[],e=(a,o,r,l,s,d)=>{const f=o.clone().sub(a),m=new T(f.z,0,-f.x);m.lengthSq()<1e-4&&m.set(1,0,0),m.normalize();const h=f.clone().cross(m).normalize(),p=4,x=i.length/3,_=new T;for(let y=0;y<=p;y++){const M=y/p,b=r+(l-r)*M;_.copy(a).addScaledVector(f,M),_.y+=d*Math.sin(M*Math.PI),_.x+=.06*f.length()*Math.sin(M*7+a.y*9);for(let N=0;N<=s;N++){const v=N/s*Math.PI*2;i.push(_.x+(m.x*Math.cos(v)+h.x*Math.sin(v))*b,_.y+(m.y*Math.cos(v)+h.y*Math.sin(v))*b,_.z+(m.z*Math.cos(v)+h.z*Math.sin(v))*b),t.push(N/s*1.5,M*f.length()*1.4)}}for(let y=0;y<p;y++)for(let M=0;M<s;M++){const b=x+y*(s+1)+M;n.push(b,b+1,b+s+1,b+1,b+s+2,b+s+1)}},u=(a,o,r)=>new T(a,o,r);e(u(0,0,0),u(.1,1.7,.05),.24,.14,7,0),e(u(.1,1.66,.05),u(-.12,3.2,-.1),.14,.035,6,0);for(const[a,o,r,l,s]of[[.95,.4,1.05,.75,.085],[1.25,2.7,1.2,.95,.09],[1.6,4.5,1,.9,.075],[1.95,1.4,.85,.8,.06],[2.3,3.5,.6,.62,.045]]){const d=Math.cos(o),f=Math.sin(o),m=u(.08*(a/1.7),a,.04),h=u(d*r,a+l,f*r),p=m.clone().lerp(h,.55);e(m,h,s,.012,5,.09),e(p,u(d*r*.9-f*.42,a+l*.62,f*r*.9+d*.42),s*.5,.01,4,.05),e(p,u(d*r*.72+f*.34,a+l*1.1,f*r*.72-d*.34),s*.45,.01,4,-.04)}const c=new U;return c.setAttribute("position",new A(i,3)),c.setAttribute("uv",new A(t,2)),c.setIndex(n),c.computeVertexNormals(),c}function Gt(i=!0){const t=[],n=[],e=[],u=[[0,.36],[.05,.24],[.2,.19],[.55,.135],[1,.045]],c=8;for(const[o,r]of u)for(let l=0;l<=c;l++){const s=l/c*Math.PI*2,d=o<.03?1+.3*Math.sin(s*3+.6):1;t.push(Math.cos(s)*r*d+.03*Math.sin(o*4),o-.5,Math.sin(s)*r*d),n.push(l/c*2,o*5)}for(let o=0;o<u.length-1;o++)for(let r=0;r<c;r++){const l=o*(c+1)+r,s=l+c+1;e.push(l,s,l+1,s,s+1,l+1)}if(i)for(let o=0;o<5;o++){const r=o*2.4+.5,l=.2+o*.055-.5,s=t.length/3,d=Math.cos(r),f=Math.sin(r),m=.42+o%3*.1;t.push(d*.1-f*.028,l,f*.1+d*.028,d*.1+f*.028,l,f*.1-d*.028),t.push(d*.1,l+.02,f*.1,d*m,l+.015-o*.004,f*m),n.push(0,0,.3,0,.15,.2,.15,1),e.push(s,s+3,s+1,s+1,s+3,s+2,s+2,s+3,s)}const a=new U;return a.setAttribute("position",new A(t,3)),a.setAttribute("uv",new A(n,2)),a.setIndex(e),a.computeVertexNormals(),a}function Xt(i=8,t=3){const n=[],e=[],u=[],c=[],a=[];let o=t;const r=()=>(o=o*16807%2147483647)/2147483647,l=3;for(let d=0;d<2;d++)for(let f=0;f<i;f++){const m=(f+d*.5+(r()-.5)*.35)/i*Math.PI*2,h=Math.cos(m),p=Math.sin(m),x=(d?.82:1.1)*(.88+r()*.24),_=d?.86:.4,y=(d?.72:.86)*(.88+r()*.3),M=x*.36,b=(r()-.5)*.3,N=n.length/3;for(let v=0;v<=l;v++){const z=v/l,S=x*z*(1-.1*z),g=_-y*z**1.35+.1*Math.sin(z*3);for(const w of[-1,0,1]){const C=h*S-p*w*M,F=p*S+h*w*M;n.push(C,g-Math.abs(w)*(.15+.06*z)+w*b*M,F),e.push(.5+w*.5,.985-.97*z);const k=h*S*.9-p*w*.5,j=p*S*.9+h*w*.5,Y=.55+g*.25,B=Math.hypot(k,Y,j);c.push(k/B,Y/B,j/B);const E=(.3+.95*z)*(d?1.12:.92);u.push(E*.96,E,E*.9)}}for(let v=0;v<l;v++)for(let z=0;z<2;z++){const S=N+v*3+z;a.push(S,S+1,S+3,S+1,S+4,S+3)}}const s=new U;return s.setAttribute("position",new A(n,3)),s.setAttribute("normal",new A(c,3)),s.setAttribute("uv",new A(e,2)),s.setAttribute("color",new A(u,3)),s.setIndex(a),s}let I;function Ct(){return I||(I=new Q(new Uint8Array([90,100,80,255]),1,1),I.name="bough",I.colorSpace=mt,I.magFilter=tt,I.minFilter=et,I.generateMipmaps=!0,I.userData.shared=!0,I.needsUpdate=!0,typeof createImageBitmap=="function"&&typeof document<"u"&&st("bough.webp",I),I)}function Vt(){return wt(new lt({map:Ct(),alphaTest:.42,roughness:1,vertexColors:!0,side:ut}))}function Dt(){const i=[],t=[],n=(c,a,o,r,l=!1)=>{i.push(Math.cos(o)*c,a,Math.sin(o)*c),t.push(l?.9:r,l?.62:r,l?.2:r)};for(let c=0;c<5;c++){const a=c/5*Math.PI*2;for(const o of[-1,1])n(.12,0,a,.5,!0),o>0&&n(.95,.5,a+.42,1),n(1.35,.42,a,.82),o<0&&n(.95,.5,a-.42,1)}const e=new U;e.setAttribute("position",new A(i,3)),e.setAttribute("color",new A(t,3));const u=i.map((c,a)=>a%3===1?1:-c*.35);return e.setAttribute("normal",new A(u,3)),e.normalizeNormals(),e}const _t={value:0};function Pt(i){const t=i.onBeforeCompile;return i.customProgramCacheKey=()=>"needles"+t.toString(),i.onBeforeCompile=(n,e)=>{t.call(i,n,e),Object.assign(n.uniforms,{breeze:_t,capTint:X.tint,capCover:X.cover}),n.vertexShader=`uniform float breeze; varying float lies;
`+bt+n.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
        {
          vec2 stands = vec2(0.0);
          #ifdef USE_INSTANCING
            stands = instanceMatrix[3].xz;
          #endif
          vec3 air = canopyWind(stands,breeze);
          // The texture runs from the stem (v=.985) out to the free needles.
          // Ease into the bend so anchored boughs stay attached when gusts pass.
          float tip = clamp((.985-uv.y)/.97,0.,1.);
          float bend = tip*tip;
          transformed.y += .051 * bend * sin(breeze*1.7 + dot(stands,vec2(.7,.4)) + dot(position.xz,vec2(2.3,1.7)));
          #ifdef USE_INSTANCING
            vec2 sway = air.xy * (.085*bend / max(.001,length(instanceMatrix[0].xz)));
            transformed.xz += vec2(dot(instanceMatrix[0].xz,sway),dot(instanceMatrix[2].xz,sway));
          #endif
          #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA) || defined(USE_INSTANCING_COLOR)
            vColor.rgb *= mix(vec3(.87,.91,.98),vec3(1.06,1.04,.99) + tip*vec3(.1,.065,.01),air.z);
          #endif
          lies = smoothstep(.3,1.05,color.g) * (.49+.5*tip);
        }`),n.fragmentShader=`uniform vec3 capTint; uniform float capCover; varying float lies;
`+n.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
        // Only snow, which is pale, stays on a bough. Moss does not.
        diffuseColor.rgb = mix(diffuseColor.rgb, capTint, lies * capCover * smoothstep(0.4, 0.6, capTint.g));`).replace("#include <alphatest_fragment>",`{
          vec2 texels = vec2(256.0, 512.0) * fwidth(vMapUv);
          diffuseColor.a *= 1.0 + 0.32 * max(0.0, log2(max(texels.x, texels.y)));
        }
        #include <alphatest_fragment>`)},i}class Rt{where;shades;slots;shown=0;mesh;per;constructor(t,n){this.mesh=t,this.per=n;const e=t.count;this.where=t.instanceMatrix.array.slice(0,e*16),this.shades=t.instanceColor?t.instanceColor.array.slice(0,e*3):new Float32Array(e*3).fill(1),this.slots=new Int32Array(e).fill(-1),t.instanceColor??=new dt(new Float32Array(e*3).fill(1),3),t.instanceMatrix.setUsage(W),t.instanceColor.setUsage(W),t.frustumCulled=!1}put(t,n){n.toArray(this.where,t*16);const e=this.slots[t];e>=0&&n.toArray(this.mesh.instanceMatrix.array,e*16)}getMatrixAt(t,n){return n.fromArray(this.where,t*16)}settle(){const t=this.mesh.instanceMatrix;t.clearUpdateRanges(),t.addUpdateRange(0,this.shown*16),t.needsUpdate=!0}window=(t,n,e,u)=>{const{instanceMatrix:c,instanceColor:a}=this.mesh;let o=0;const r=this.slots.length/this.per;for(let l=0;l<r;l++){const s=l*this.per,d=this.where[s*16+12],f=this.where[s*16+14],m=d>=t&&d<=e&&f>=n&&f<=u;for(let h=s;h<s+this.per;h++){if(!m){this.slots[h]=-1;continue}for(let p=0;p<16;p++)c.array[o*16+p]=this.where[h*16+p];for(let p=0;p<3;p++)a.array[o*3+p]=this.shades[h*3+p];this.slots[h]=o++}}this.shown=this.mesh.count=o,o&&(this.settle(),a.clearUpdateRanges(),a.addUpdateRange(0,o*3),a.needsUpdate=!0)}}export{ot as E,Rt as G,Xt as a,Et as b,Vt as c,At as d,jt as e,Yt as f,nt as g,at as h,bt as i,kt as j,Mt as k,Ut as l,wt as m,Pt as n,Nt as o,Dt as p,_t as q,Ft as r,X as s,Gt as t,Bt as u,$ as v,Tt as w};
