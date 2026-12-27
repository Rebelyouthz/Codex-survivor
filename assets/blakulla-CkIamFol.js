import{G as Z,e as R,U as $,Y as J,W as Q,X as tt,a2 as O,w as B,h as T,a1 as N,F as k,C as A,b as z,d as _,p as P,A as E,o as et,I as U,O as at,s as ot,f as st,L as nt,q as ct,a as rt,v as it,B as lt}from"./three-DHPZ3pMe.js";import{m as W,w as j,e as ft}from"./nature-OFfbVvIt.js";import{A as ht,C as dt}from"./spoilsView-D-_Gy8rU.js";const Pt=a=>a==="witchwood"||a==="abbey"||a==="blakulla",v=Math.PI*2,ut={witchwood:[[13,9,2.6],[-16,23,4.6],[-6,-1,2],[-9,-6,2],[-10,-13,2],[-3,-17,2],[11,-20,2],[16,-9,2],[-18,8,2],[25,8,2],[6,18,2],[-27,-9,2],[-22,-18,2],[26,-18,2],[13,27,2]],abbey:[[-24,-9,2.6],[-16,23,4.6],[20,-19,4.6],[20,-17,2],[23,-8,2],[19,3,2],[17,12,2],[6,17,2],[-11,19,2],[-23,13,2],[-19,-12,2],[6,-8,2],[-28,8,2],[29,15,2],[-6,29,2]],blakulla:[[9,25,2.6],[20,-19,4.6],[-14,13,2],[-9,6,2],[-8,-4,2],[-14,-15,2],[-4,-23,2],[14,-17,2],[16,8,2],[24,16,2],[7,22,2],[-26,-11,2],[30,-3,2],[13,30,2]]},y=(a,s,r,c=0)=>ut[a].every(([e,t,o])=>Math.hypot(s-e,r-t)>o+c),S=4928292,F=2761510,C=2830136,I=15326400,V=[-3,-9.5],pt=[[8.6,4.2],[-8.4,5.6],[9.4,-7.4],[-15.6,-3.4],[3.4,14.2],[-10.6,15.4],[17.8,1.4],[4.6,-16.8],[20.6,17.2],[-21.4,1.6],[-14.8,-21.8],[21.2,-13.6],[-3.2,27.4],[9.6,31.6],[-28.2,12.6],[30.2,-4.8]],xt=[[-7.8,-11.8],[1.6,-13.4],[-12.6,8.2],[11.4,13.2],[22.4,3.4],[-19.4,-12.4],[18.2,-20.6],[-24.6,17.4]];function Ot(a,s){const[r,c]=V;for(let e=0;e<13;e++){const t=e*v/13;a.add("column",e%3?3877408:5783600,r+Math.sin(t)*.62,.95,c+Math.cos(t)*.62,.24,2.3,.24,t,0,-.52),a.add("rock",e%2?7104104:8616824,r+Math.sin(t)*1.75,.1,c+Math.cos(t)*1.75,.74,.5,.6,t*3)}for(const[e,[t,o]]of pt.entries()){const n=e*1.9,f=Math.cos(n),i=-Math.sin(n);a.add("column",S,t,1.35,o,.17,2.75,.17,n,.06),a.add("column",S,t+f*.28,2.86,o+i*.28,.13,.86,.13,n,-.95),a.add("block",C,t+f*.62,2.66,o+i*.62,.34,.07,.34,n),a.add("lamp",16757852,t+f*.62,2.42,o+i*.62,.22,.36,.22,n),a.add("block",C,t+f*.62,2.18,o+i*.62,.3,.06,.3,n)}for(const[e,[t,o]]of xt.entries()){const n=.3*Math.sin(e*4),f=2.5+.7*Math.sin(e*2.3),i=.09*Math.sin(e*5);a.add("stele",e%2?9077636:10260874,t,f*.42,o,1.25,f,.6,n,i);const l=Math.cos(n)*.27,d=Math.sin(n)*.27;for(let h=0;h<6;h++){const u=Math.sin(h*1.15+e)*.27,p=f*(.2+h*.11);a.add("lamp",16742972,t+d+Math.cos(n)*u,p,o+l-Math.sin(n)*u,.055,.24,.09,n,.75*Math.cos(h*1.15+e))}}for(let e=0;e<7;e++){const t=e*v/7,o=Math.sin(e*2.4)*.55,n=Math.sin(t)*3.3,f=Math.cos(t)*3.3,i=Math.cos(t),l=-Math.sin(t);s.add("column",7820858,n,o,f,.075,2,.075,t,Math.PI/2+.12);for(let d=0;d<5;d++)s.add("column",d%2?10910787:9069107,n-i*(1.24+.03*d)+Math.sin(t)*(d-2)*.05,o-.14+.03*Math.sin(d*3),f-l*(1.24+.03*d)+Math.cos(t)*(d-2)*.05,.1,.72,.1,t+(d-2)*.09,Math.PI/2+.12);s.add("block",5971482,n-i*.93,o-.11,f-l*.93,.13,.14,.16,t)}}const X=11;function Y(){const a=[];for(const s of[-1,1])for(let r=-5;r<=5;r++){const c=s*X,e=r*6.4+.6;if(!y("abbey",c,e,1.1)||Math.hypot(c,e)>36)continue;const t=Math.sin(r*12.9+s*4.1)*.5+.5;a.push({x:c,z:e,side:s,h:t<.24?1.4+t*5:6})}return a}const Mt=[16731486,4164863,16760906,4645002,11560191];function Ft(a,s){for(const[e,{x:t,z:o,side:n,h:f}]of Y().entries()){a.add("block",8361616,t,.24,o,2.2,.5,2.2,.03*e),a.add("column",10334375,t,f/2+.4,o,1.24,f,1.24);for(let i=0;i<4;i++){const l=i*(v/4)+v/8;a.add("column",8361616,t+Math.sin(l)*.62,f/2+.4,o+Math.cos(l)*.62,.42,f*(.93+.05*Math.sin(e+i)),.42)}if(f<5){const i=e*2.1;if(y("abbey",t-n*2.6,o+1.2,1.4))for(let l=0;l<2;l++)a.add("column",10334375,t-n*(2.1+l*1.35),.5,o+.9+l*.5,1.18,1.24,1.18,i,0,Math.PI/2);continue}a.add("block",10334375,t,f+.52,o,1.9,.42,1.9),a.add("block",8361616,t,f+.86,o,2.2,.3,2.2);for(const[i,l,d]of[[-n,0,5],[0,1,4],[0,-1,4],[n,0,3]]){const h=d-((e*7+d)%3===0?1:0);for(let u=0;u<h;u++){const p=(u+.5)*.19,x=4.6*(1-Math.cos(p))+.35,M=4.6*Math.sin(p);a.add("block",u%2?8361616:10334375,t+i*x,f+.95+M,o+l*x,.52,1.02,.52,Math.atan2(i,l),0,p)}}}for(const e of[-1,1])for(let t=-4;t<=4;t++){const o=e*(27.2-Math.abs(t)*.35),n=t*6.4+3.8;if(Math.hypot(o,n)>37)continue;const f=5.2+1.6*Math.sin(t*3.7+e);y("abbey",o,n,1.6)&&(a.add("block",8361616,o,f*.42,n,1.15,f*.86,2.3,.02*t),a.add("block",10334375,o,f*.87,n,1.3,.3,2.5,.02*t));const i=n-3.2;if(!(!y("abbey",o,i,2)||Math.hypot(o,i)>37)){for(let l=0;l<3;l++)a.add("lamp",Mt[(t+9+l*2+(e>0?1:0))%5],o,2.7+(l===1?.5:0),i+(l-1)*.92,.12,l===1?3.7:2.7,.62);a.add("block",8361616,o,.55,i,1.1,1.1,4.1);for(const l of[-1,1])a.add("block",10334375,o,4.55,i+l*.95,.5,.36,2.3,0,0,l*.74)}}for(let e=0;e<3;e++)a.add("block",e%2?8361616:10334375,0,.07+e*.13,-20.5,7.4-e*1.3,.16,4.8-e*1.1);a.add("block",6057324,0,.92,-20.6,3,1,1.25),a.add("block",12163669,0,1.45,-20.6,3.3,.1,1.5),a.add("bell",10254914,2.6,.78,25.4,3.1,3.1,3.1,.7,0,1.18);for(let e=0;e<15;e++){const t=e*v/15+.2*Math.sin(e*7),o=3.4+.9*Math.sin(e*3.1),n=Math.sin(e*2.7)*.8;s.add("lens",e%4?8257520:16767370,Math.sin(t)*o,n,Math.cos(t)*o,.44,.17,.13,t),s.add("cap",4835791,Math.sin(t-.09)*o,n,Math.cos(t-.09)*o,.05,.26,.17,t,-Math.PI/2)}}const q=[.62,2.52,3.86,5.66],G=35.4,m=31.6;function K(){const a=[];for(let s=0;s<74;s++){const r=s*v/74;if(q.some(t=>Math.abs(Math.atan2(Math.sin(r-t),Math.cos(r-t)))<.17))continue;const c=Math.sin(r)*m,e=Math.cos(r)*m;y("blakulla",c,e,2.7)&&a.push({a:r,x:c,z:e})}return a}function It(a,s){for(const[r,{a:c}]of K().entries()){a.arc("block",r%2?5649183:4860699,0,0,c,m,.98,2.74,.16,1.9),a.arc("block",8198178,0,0,c,m,1.07,2.74,.03,.78),r%2&&a.arc("block",F,0,0,c,m,.45,.34,.92,1.3);for(const e of[m-1.7,m+1.7]){const t=e<m?-.36:.36;a.arc("block",S,0,0,c,e,.52,.92,.14,.86),a.arc("block",S,0,0,c,e+t,1.35,.92,1.8,.13),a.arc("cap",8018476,0,0,c,e+t,2.42,.62,.42,.13)}a.arc("column",14265166,0,0,c,m-.62,1.09,.56,.05,.56),a.arc("column",14265166,0,0,c,m+.62,1.09,.56,.05,.56),a.arc("column",13079349,0,0,c+.017,m-.34,1.21,.17,.3,.17),r%3===0&&a.arc("column",I,0,0,c,m,1.3,.16,.46,.16)}for(const r of q){const c=Math.sin(r)*G,e=Math.cos(r)*G,t=Math.cos(r),o=-Math.sin(r);for(const n of[-1,1])a.add("block",F,c+t*n*2.3,3.2,e+o*n*2.3,1.05,6.6,1.5,r),a.add("block",11106618,c+t*n*2.3,.5,e+o*n*2.3,1.35,1,1.8,r),a.add("block",11106618,c+t*n*2.3,6.45,e+o*n*2.3,1.35,.34,1.8,r),a.add("block",F,c+t*n*1.22,7.55,e+o*n*1.22,3.4,.95,1.5,r,-n*.72);a.add("lamp",16769968,c,3.4,e,3.5,6.6,.12,r),a.add("hoop",14723406,c-Math.sin(r)*.5,3.1,e-Math.cos(r)*.5,2.1,2.1,6,r)}s.add("hoop",9069618,0,0,0,5.2,5.2,4,0,0,Math.PI/2);for(let r=0;r<12;r++){const c=r*v/12;s.arc("column",C,0,0,c,2.6,0,.5,.13,.5),s.arc("column",I,0,0,c,2.6,.26,.15,.42,.15),s.arc("lamp",16766346,0,0,c,2.6,.55,.1,.2,.1),r%3===0&&s.arc("block",C,0,0,c,1.3,0,.12,.1,2.6)}}function bt(a,s){const r=new ot(1,1).translate(0,.5,0),c=new z(new Float32Array(a.length*4),4);r.setAttribute("aTone",c);const e=new U(r,new P({uniforms:{clock:s},vertexShader:dt,fragmentShader:ht,transparent:!0,depthWrite:!1,blending:E}),a.length),t=new st,o=new A;for(const[n,f]of a.entries())e.setMatrixAt(n,t.makeScale(f.size*.62,f.size,1).setPosition(f.x,f.y,f.z)),o.setHex(f.tint),c.setXYZW(n,o.r,o.g,o.b,-1.15-.13*Math.sin(n*7.7));return e.name="Fires",e.renderOrder=2,e.frustumCulled=!1,e}function H(a,s,r){const c=new N;c.setAttribute("position",new k([-1,0,0,1,0,0,1,1,0,-1,1,0],3)),c.setIndex([0,1,2,0,2,3]);const e=new Float32Array(a.length*4),t=new Float32Array(a.length*3),o=new A;for(const[f,i]of a.entries())e.set([i.x,i.z,i.tall,i.wide],f*4),o.setHex(i.tint).toArray(t,f*3);c.setAttribute("aPlace",new z(e,4)),c.setAttribute("aTone",new z(t,3)),c.instanceCount=a.length;const n=new _(c,new P({uniforms:{clock:s,lean:{value:r}},vertexShader:`
        attribute vec4 aPlace; attribute vec3 aTone;
        uniform float clock, lean;
        varying vec2 at; varying vec3 tone;
        void main() {
          at = position.xy;
          float breath = .72 + .28 * sin(clock * .5 + aPlace.x * 1.7 + aPlace.y);
          tone = aTone * breath;
          vec4 foot = viewMatrix * vec4(aPlace.x + lean * aPlace.z * position.y, aPlace.z * position.y, aPlace.y, 1.);
          foot.x += position.x * aPlace.w * (1. - .35 * position.y);
          gl_Position = projectionMatrix * foot;
        }`,fragmentShader:`
        varying vec2 at; varying vec3 tone;
        uniform float clock;
        void main() {
          float side = 1. - at.x * at.x;
          float streak = .7 + .3 * sin(at.x * 9. + clock * .23) * sin(at.x * 5.3 - clock * .31);
          gl_FragColor = vec4(tone * side * side * streak * smoothstep(0., .1, at.y) * (1. - at.y) * .5, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,transparent:!0,depthWrite:!1,blending:E}));return n.name="Shafts of light",n.frustumCulled=!1,n.renderOrder=2,n}function L(a,s,r,c,e=.012){const t=new _(new et(s,48).rotateX(-Math.PI/2),new P({uniforms:{clock:r},vertexShader:"varying vec2 at; void main() { at = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:`varying vec2 at; uniform float clock;
        float speck(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
          float r = length(at), a = atan(at.x, at.y);
          ${c}
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));return t.name=a,t.position.y=e,t.renderOrder=1,t}const wt=`
  float petals = r < .3 ? 6. : r < .66 ? 12. : 24.;
  float turn = a / 6.2831853 * petals + (r > .3 && r < .66 ? .5 : 0.);
  float id = floor(turn), across = abs(fract(turn) - .5);
  float ring = r < .3 ? 0. : r < .66 ? 1. : 2.;
  float px = fwidth(r) * 1.3;
  float lead = min(min(abs(r - .3), abs(r - .66)), min(abs(r - .93), abs(r - .12)));
  float bar = (.5 - across) * r * 6.2831853 / petals;
  float arch = ring == 1. ? abs(length(vec2(across * 2.2, max(r - .5, 0.) * 5.)) - .86) * .16 : 1.;
  float glass = smoothstep(.008, .008 + px, min(min(lead, bar), arch)) * (1. - smoothstep(.93, .93 + px, r));
  float pick = speck(vec2(mod(id, 3.), ring));
  vec3 tint = ring == 0. ? vec3(1., .72, .2) : pick < .34 ? vec3(.95, .1, .2) : pick < .67 ? vec3(.12, .34, 1.) : vec3(.1, .8, .5);
  if (r < .12) tint = vec3(1., .9, .6);
  // Old glass is never even, and the water above moves the light.
  float cloudy = .62 + .38 * sin(at.x * 21. + sin(at.y * 17.)) * sin(at.y * 19. + sin(at.x * 13.));
  float wave = .5 + .5 * sin(r * 13. - clock * .9 + sin(a * 3. + clock * .4));
  vec3 lit = tint * cloudy * (.34 + .5 * wave * wave);
  vec3 stone = vec3(.055, .075, .078) * (.7 + .5 * speck(floor(vec2(a * 14., r * 26.))));
  gl_FragColor = vec4(mix(stone, lit, glass), (1. - smoothstep(.985, 1., r)) * (glass > .5 ? .86 : .95));`,vt=`
  float edge = .5;
  float swirl = sin(a * 5. + clock * .35 + sin(a * 3. - clock * .22) * 1.3) * .5 + sin(a * 11. - clock * .6) * .26 + sin(a * 23. + clock * .9) * .13;
  float reach = max(0., r - edge) * (3.6 - 1.5 * swirl);
  float crown = exp(-reach * 2.6) * step(edge, r) + exp(-abs(r - edge) * 95.) * 1.3;
  float rays = pow(.5 + .5 * sin(a * 12.), 9.) * smoothstep(1., .55, r) * step(edge, r) * .5;
  float ring = exp(-abs(r - .93) * 130.) * .75 * step(.12, fract(a / 6.2831853 * 24.));
  float marks = exp(-abs(r - .86) * 60.) * step(.8, fract(a / 6.2831853 * 48. + .4)) * .7;
  float disc = 1. - smoothstep(edge - .012, edge, r);
  vec3 fire = mix(vec3(1., .16, .03), vec3(1., .8, .45), clamp(crown * .8, 0., 1.));
  vec3 lit = fire * (crown + rays * .8) + vec3(1., .5, .16) * (ring + marks);
  float cover = max(disc * .94, clamp(crown * .9 + rays * .5 + ring + marks, 0., 1.));
  gl_FragColor = vec4(lit * (.82 + .18 * sin(clock * 1.7)), cover * (1. - smoothstep(.97, 1., r)));`;function mt(a,s,r){const e=new N;e.setAttribute("position",new k([0,0,-1,.5,.18,0,0,0,1,-.5,.18,0],3)),e.setIndex([0,1,2,0,2,3]);const t=new Float32Array(520),o=new Float32Array(390),n=new A;for(let i=0;i<130;i++)t.set([a()*30,a()*30,a(),a()],i*4),n.setHex([14172191,15764004,16760900,10232888][i%4]).multiplyScalar(.7+a()*.5),n.toArray(o,i*3);e.setAttribute("aSeed",new z(t,4)),e.setAttribute("aTone",new z(o,3)),e.instanceCount=130;const f=new _(e,new P({uniforms:{clock:s,centre:r},side:B,vertexShader:`
        attribute vec4 aSeed; attribute vec3 aTone;
        uniform float clock; uniform vec2 centre;
        varying vec3 tone;
        void main() {
          float fall = .55 + aSeed.z * .5, life = fract(aSeed.w + clock * fall * .1);
          float y = 8. * (1. - life), t = clock * (1.1 + aSeed.z) + aSeed.w * 40.;
          vec2 p = aSeed.xy + vec2(clock * .75, clock * .28) + vec2(sin(t), cos(t * .8)) * .8;
          p = mod(p - centre + 15., 30.) - 15. + centre;
          float ax = sin(t * 1.3) * 1.1, ay = t * .9;
          vec3 v = position * (.13 + aSeed.z * .08) * smoothstep(0., .06, life) * (1. - smoothstep(.985, 1., life));
          v.yz = mat2(cos(ax), sin(ax), -sin(ax), cos(ax)) * v.yz;
          v.xz = mat2(cos(ay), sin(ay), -sin(ay), cos(ay)) * v.xz;
          tone = aTone * (.62 + .38 * abs(cos(ax)));
          gl_Position = projectionMatrix * viewMatrix * vec4(p.x + v.x, y + v.y + .05, p.y + v.z, 1.);
        }`,fragmentShader:`
        varying vec3 tone;
        void main() {
          gl_FragColor = vec4(tone, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}));return f.name="Falling leaves",f.frustumCulled=!1,f}function gt(a,s,r){const e=new U(new T(.98,1,1,6).translate(0,.5,0),r,300),t=new at,o=new A;let n=0;for(let f=0;f<3;f++){const i=s+2.6+f*1.7,l=Math.floor(i*v/2.15);for(let d=0;d<l&&n<300;d++){const h=(d+f*.5)/l*v;f===0&&q.some(u=>Math.abs(Math.atan2(Math.sin(h-u),Math.cos(h-u)))<.09)||(t.position.set(Math.sin(h)*i,-.4,Math.cos(h)*i),t.rotation.set((a()-.5)*.05,a()*.3,(a()-.5)*.05),t.scale.set(1.22,(1.6+f*1.9)*(.75+.5*a())+.9*Math.sin(h*7),1.22),t.updateMatrix(),e.setMatrixAt(n,t.matrix),e.setColorAt(n++,o.setHex(4866117).multiplyScalar(.7+a()*.6)))}}return e.count=n,e.name="Basalt",e.castShadow=e.receiveShadow=!0,e}function Tt(a,s,r,c,e,t){const o=new Z;o.name="isle";const n=[],f=[],i=[];if(a==="witchwood"){const[l,d]=V;for(const[h,u,p]of[[0,0,4.4],[.5,.35,3.1],[-.55,.2,2.8],[.1,-.5,3.4]])n.push({x:l+h,y:.35,z:d+u,size:p,tint:16742948});for(let h=0;h<12;h++){const u=h*2.4,p=6+h*2.2;f.push({x:Math.cos(u)*p,z:Math.sin(u)*p,tall:9,wide:1.5+s()*1.2,tint:4018048})}o.add(mt(s,r,c),H(f,r,-.42))}else if(a==="abbey"){for(const{x:l,z:d,h,side:u}of Y())if(!(h<5))for(let p=0;p<3;p++)n.push({x:l-u*(1.25+.2*p),y:.72+.12*(p%2),z:d+(p-1)*.34,size:.42,tint:6488038});for(let l=-3;l<=3;l++)n.push({x:l*.42,y:1.52,z:-20.6,size:.55,tint:16757850});for(let l=0;l<13;l++)f.push({x:(s()-.5)*44,z:(l/12-.5)*56,tall:10,wide:1.2+s()*1.5,tint:[1863548,1531776,2787968][l%3]});for(const[l,d]of[9184310,2248604,9071140,2062930].entries())f.push({x:Math.cos(l*1.57+.5)*3.2,z:Math.sin(l*1.57+.5)*3.2,tall:6.5,wide:1.5,tint:d});o.add(L("Rose window",6.2,r,wt),H(f,r,.34))}else{for(const[h,{a:u}]of K().entries())h%3===0&&n.push({x:Math.sin(u)*m,y:1.5,z:Math.cos(u)*m,size:.62,tint:16753212});for(let h=0;h<24;h++){const u=h*v/24;n.push({x:Math.sin(u)*7.72,y:.3,z:Math.cos(u)*7.72,size:.46,tint:16742956})}const l=W(new R({roughness:.94,flatShading:!0}));t(l);const d=gt(s,e,j(l,{map:"rock",span:2.4,settles:!1}));i.push(d),o.add(L("Black sun",7.4,r,vt),d)}if(n.length){const l=bt(n,r);n.length>12&&(l.userData.wide=!0),o.add(l)}return{group:o,trimmed:i}}function yt(a){const s=[];for(let r=0;r<5;r++){const c=3.5+r*.86,e=r%2?0:Math.PI,t=Math.floor(c*v/.42);for(let o=0;o<t;o++){const n=o/t*v;if(Math.abs(Math.atan2(Math.sin(n-e),Math.cos(n-e)))<.5/c)continue;const f=c+(a()-.5)*.09;s.push({x:Math.sin(n)*f,z:Math.cos(n)*f,s:.17+a()*.08})}if(r<4)for(let o=1;o<3;o++){const n=e+.62/c+.13;s.push({x:Math.sin(n)*(c+o*.29),z:Math.cos(n)*(c+o*.29),s:.19})}}return s}function kt(a){const s=[],r=[],c=[];for(let t=0;t<4;t++){const o=t*1.7,n=Math.sin(o)*.1,f=Math.cos(o)*.1,i=.7+a()*.5,l=.05,d=s.length/3;for(let h=0;h<4;h++){const u=h/3,p=l*(h===3?.15:1-.3*u),x=.05+.2*u*u,M=n+Math.sin(o)*x,b=f+Math.cos(o)*x;s.push(M-Math.cos(o)*p,i*u,b+Math.sin(o)*p,M+Math.cos(o)*p,i*u,b-Math.sin(o)*p);for(let w=0;w<2;w++)r.push(.16+.84*u,.3+.7*u,.3+.7*u);h<3&&c.push(d+h*2,d+h*2+1,d+h*2+2,d+h*2+2,d+h*2+1,d+h*2+3)}}const e=new lt;return e.setIndex(c),e.setAttribute("position",new k(s,3)),e.setAttribute("color",new k(r,3)),e.computeVertexNormals(),e}function zt(){const a=(c,e)=>{const t=new A(e),o=c.getAttribute("position").count;return c.deleteAttribute("uv"),c.setAttribute("color",new k(Array.from({length:o},()=>[t.r,t.g,t.b]).flat(),3)),c.index?c.toNonIndexed():c},s=new nt([[.02,.62],[.46,.55],[.5,.62],[.36,.86],[0,.98]].map(([c,e])=>new ct(c,e)),9),r=[a(new T(.1,.15,.64,6).translate(0,.32,0),15261647),a(s,16777215)];for(let c=0;c<6;c++){const e=c*2.4,t=c?.3:.05;r.push(a(new rt(.065).scale(1,.5,1).translate(Math.cos(e)*t,.96-t*t*1.5,Math.sin(e)*t),16774886))}return it(r)}function _t(a,s,r,c){const e=(i,l)=>{const d=s()*v,h=i+Math.sqrt(s())*(l-i);return[Math.cos(d)*h,Math.sin(d)*h]},t=()=>j(W(new R({roughness:.93,vertexColors:!0})),{map:"rock",span:1.7}),o=(i,l)=>ft(i,1,l,.85,{round:.75,steps:3}).scale(2,2,2);if(a==="witchwood"){const i=yt(s),l=c("Stone maze",o(53,.8),t(),i.length,(x,M,b)=>{const w=i[b];return w?(x.position.set(w.x,.02,w.z),x.rotation.y=s()*v,x.scale.set(w.s*1.15,w.s,w.s),M.setHex(12168358).multiplyScalar(.72+s()*.45),!0):!1});let d=0,h=0,u=0;const p=c("Toadstools",zt(),new O({vertexColors:!0}),260,(x,M)=>{u--<=0&&([d,h]=e(8.6,42),u=2+Math.floor(s()*5));const b=d+(s()-.5)*1.3,w=h+(s()-.5)*1.3;return x.position.set(b,r(b,w)-.03,w),x.rotation.set((s()-.5)*.4,s()*v,0),x.scale.setScalar(.22+s()**2*.4),M.setHex(12595228).multiplyScalar(.8+s()*.4),!0});return{meshes:[l,p]}}if(a==="abbey"){const i=new O({vertexColors:!0,side:B}),l=[2064234,3120262,8015247,3717286],d=c("Sea grass",kt(s),i,2300,(u,p,x)=>{const[M,b]=e(7,44),w=Math.abs(Math.abs(M)-X)<2.6||Math.abs(M)>18;if(s()>(w?.95:.1))return!1;const D=Math.sin(M*.7+b*.4)*Math.sin(b*.6-M*.3);return D<-.35?!1:(u.position.set(M,r(M,b)-.03,b),u.rotation.y=s()*v,u.scale.setScalar((.7+s()*.9)*(.8+Math.max(0,D)*.6)),p.setHex(l[x%4]).multiplyScalar(.9+s()*.6),!0)}),h=c("Fallen masonry",o(59,.6),t(),330,(u,p)=>{const[x,M]=e(6.8,42),b=.08+s()**2.3*.42;return u.position.set(x,r(x,M)-b*.12,M),u.rotation.set((s()-.5)*.3,s()*v,0),u.scale.set(b*(1+s()),b*.6,b),p.setHex(10466732).multiplyScalar(.6+s()*.45),!0});return{meshes:[d,h],sway:i}}const n=c("Slag",o(67,.62),t(),420,(i,l)=>{const[d,h]=e(8.4,42),u=.08+s()**2.4*.44;return i.position.set(d,r(d,h)-u*.1,h),i.rotation.set((s()-.5)*.5,s()*v,0),i.scale.set(u*(1+s()*.8),u*(.6+s()*.4),u),l.setHex(5918034).multiplyScalar(.6+s()*.55),!0}),f=c("Candles",new T(.5,.56,1,7).translate(0,.5,0),new O,24,(i,l,d)=>{const h=d*v/24;return d>=24?!1:(i.position.set(Math.sin(h)*7.72,0,Math.cos(h)*7.72),i.scale.set(.2,.32,.2),l.setHex(I),!0)});return{meshes:[n,f]}}let g;function qt(){if(g)return g;const a=256,s=7,r=new Float64Array(s*s*4);for(let t=0;t<s;t++)for(let o=0;o<s;o++)for(let n=1;n<4;n++){const f=Math.sin(o*127.1+t*311.7+n*74.7)*43758.5453;r[(t*s+o)*4+n]=f-Math.floor(f)}const c=(t,o,n)=>r[((o+s)%s*s+(t+s)%s)*4+n],e=new Uint8Array(a*a*4);for(let t=0;t<a;t++)for(let o=0;o<a;o++){const n=o/a*s,f=t/a*s,i=Math.floor(n),l=Math.floor(f);let d=9,h=9,u=0;for(let p=-1;p<=1;p++)for(let x=-1;x<=1;x++){const M=i+x+.12+.76*c(i+x,l+p,1),b=l+p+.12+.76*c(i+x,l+p,2),w=Math.hypot(M-n,b-f);w<d?(h=d,d=w,u=c(i+x,l+p,3)):w<h&&(h=w)}e.set([Math.min(255,(h-d)*320),u*255,Math.min(255,d*200),255],(t*a+o)*4)}return g=new $(e,a,a),g.name="cracks",g.wrapS=g.wrapT=J,g.magFilter=Q,g.minFilter=tt,g.generateMipmaps=!0,g.userData.shared=!0,g.needsUpdate=!0,g}const Dt={leaf:`diffuseColor.rgb*=mix(.66,1.24,lightPatch);
    float litter=.62+.2*hollow-.75*trodden.z;
    for(int k=0;k<2;k++){
      vec2 q=groundAt*(k==0?2.7:3.9)+float(k)*7.31,id=floor(q);
      vec3 h=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9))))*43758.5453);
      if(h.z>litter)continue;
      vec2 at=fract(q)-.5-(h.xy-.5)*.36;
      float t=h.z*41.;at=mat2(cos(t),sin(t),-sin(t),cos(t))*at;
      float blade=.15*(1.-at.x*at.x*9.)-abs(at.y);
      float leaf=smoothstep(0.,.035,blade);
      vec3 tone=mix(vec3(.31,.045,.025),vec3(.62,.27,.055),h.x*h.x)*(.55+.6*h.y)*mix(.72,1.12,lightPatch);
      tone*=1.-.35*(1.-smoothstep(.0,.02,abs(at.y)));
      diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.35*smoothstep(-.09,0.,blade)),tone,leaf*.92);
    }`,flood:`float t=seasonTime*.7;
    vec2 p=groundAt*2.05+trodden.xy*.8;
    float q1=sin(p.x*1.9+sin(p.y*1.3+t)*1.4+t*.7),q2=sin(p.y*2.1+sin(p.x*1.1-t*.8)*1.5),q3=sin((p.x+p.y)*1.5+q1*.9-t);
    float web=1.-abs(q1*.42+q2*.36+q3*.36);web*=web;web*=web;web*=.55+.45*web;
    float deep=smoothstep(-1.1,.9,hollow);
    diffuseColor.rgb*=mix(vec3(.62,.86,.86),vec3(.24,.5,.55),deep);
    // Small lives in the water that shine when something moves them.
    vec2 cell=floor(groundAt*9.);float spark=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);
    vec2 inCell=fract(groundAt*9.)-.5;
    float star=smoothstep(.2,.0,length(inCell))*step(.62,spark)*(.55+.45*sin(seasonTime*3.+spark*40.));
    float stir=clamp(trodden.z*1.1+length(trodden.xy)*.55,0.,1.);
    vec3 alive=vec3(.05,.72,.66)*stir*stir*(.42+.5*web)+vec3(.35,1.,.9)*star*(stir*1.5+.05*deep)
      +vec3(.022,.15,.155)*web*(.2+.8*lightPatch)*(.35+.65*deep);`,ember:`diffuseColor.rgb*=mix(.72,1.16,lightPatch);
    vec4 c1=texture2D(crackMap,groundAt*.111),c2=texture2D(crackMap,groundAt.yx*.043+.37);
    diffuseColor.rgb*=.72+.5*c1.g;
    float vein=min(c1.r+.02,c2.r*1.5);
    // The rock is thin in some places and thick in others.
    float thin=smoothstep(.1,2.1,hollow*.7+sin(groundAt.x*.17+1.3)*sin(groundAt.y*.13)*1.3);
    float stir=clamp(trodden.z*.8+length(trodden.xy)*.5,0.,1.);
    float beat=.72+.28*sin(seasonTime*.9+c2.g*9.+groundAt.x*.3);
    float wide=mix(.045,.12,thin)*(1.+stir*1.6);
    float melt=1.-smoothstep(wide*.35,wide,vein),haze=exp(-vein*mix(16.,7.,thin));
    float heat=(melt*1.05+haze*.34*thin)*beat*mix(.1,.9,thin)+stir*haze*.8;
    diffuseColor.rgb*=1.-.8*melt;
    vec3 alive=mix(vec3(.62,.05,.01),vec3(1.5,.5,.09),clamp(heat*.9,0.,1.))*heat+vec3(1.4,.75,.3)*melt*melt*thin*beat*.35
      +vec3(.9,.16,.03)*smoothstep(.5,1.,trodden.w)*(.35+.4*haze);`};export{Dt as I,Ft as a,_t as b,qt as c,Tt as d,It as h,Pt as i,Ot as w};
