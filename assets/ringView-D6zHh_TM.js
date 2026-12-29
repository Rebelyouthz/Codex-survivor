import{r as ye,j as ve,w as Mt,a as oe,u as Et,e as xe,d as be,h as Dt}from"./nature-Dpo8XY7m.js";import{G as pt,ah as we,Q as ke,Z as Me,ai as Se,aj as ze,F as ft,ak as Ce,al as Ae,f as Nt,h as Pt,d as O,am as Fe,m as Be,M as St,u as Re,V as ne,c as zt,I as It,e as mt,O as ae,C as We,D as ut,a2 as Ue,b as Kt,o as Zt,N as Ye,X as _e,U as De,W as Pe,an as Ie,r as Xe,v as Ze,t as Ge,J as je,K as qe,A as re,z as $t,R as ce,B as Oe,y as Qt,Y as Ve,a as He,ab as Le,ao as Te,l as Ee}from"./three-_bUnv-Kf.js";import{l as Ne,w as Jt}from"./ringbreaker-NMXNeoxJ.js";import{R as Ke,h as rt,a as $e}from"./ringCamera-D5y6DUc3.js";import{F as Qe}from"./finishCue-D628ZEos.js";import"./bossFootwork-Cj7AMIDs.js";const{sin:ct,cos:te,PI:Q,max:Ut,min:ht}=Math,{smoothstep:y,lerp:_}=zt,Z=(v=0,t=0,i=0)=>new ne(v,t,i),C=(v,t,i,a)=>y(v,t,i)-y(v,i,a);function Je(v,t){v.envMapIntensity=.72,v.emissiveMap=v.map,v.onBeforeCompile=i=>{i.uniforms.uFurnace={value:t},i.vertexShader=`varying vec3 rest;
`+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
rest=position;`),i.fragmentShader=`varying vec3 rest; uniform vec3 uFurnace;
`+i.fragmentShader.replace("#include <emissivemap_fragment>",`
      #include <emissivemap_fragment>
      vec3 r=vec3(abs(rest.x),rest.yz);
      float dark = 1.-smoothstep(.007,.036,diffuseColor.r);
      float gaze = length((r.xy-vec2(.079,3.813))*vec2(.76,1.));
      float lens = 1.-smoothstep(.008,.025,gaze);
      float slit = 1.-smoothstep(.04,.087,gaze);
      float eyes = smoothstep(.16,.22,r.z) * (lens*3.0+slit*dark*.98);
      vec2 plate = (r.xy-vec2(0.,2.95))*vec2(.94,1.23);
      float maze = 1.-smoothstep(.426,.479,length(plate));
      float core = 1.-smoothstep(.028,.073,length(plate));
      float breast = smoothstep(.27,.39,r.z) * (maze*dark*.73+core*1.35);
      float rim = length(r.xy-vec2(0.,4.11));
      float halo = (1.-smoothstep(.0,.034,abs(rim-.486)))*step(3.66,r.y)*(1.-smoothstep(.035,.081,abs(r.z)));
      vec3 fire = uFurnace.z < 0. ? vec3(.08,.72,1.8) : mix(vec3(1.,.34,.056),vec3(1.65,.145,.012),uFurnace.z);
      totalEmissiveRadiance += fire*(uFurnace.x*(eyes+halo*.4)+uFurnace.y*breast);
      totalEmissiveRadiance += vec3(1.,.86,.52)*lens*uFurnace.x*step(.16,r.z);
      `)}}class ts{launch=Z();pillar;frame=0;place(t,i,a){const c=t.stoneFlight,s=t.age/t.windup;return!c||this.pillar!==t.intact?(this.pillar=t.intact,this.launch.copy(i),this.frame=s):this.frame<t.stoneRelease&&(this.launch.lerp(i,(t.stoneRelease-this.frame)/(s-this.frame)),this.frame=s),a.set(t.aim.x,.51,t.aim.y).lerp(this.launch,1-c),a.y+=4*c*(1-c)*(t.mode==="hurl"?1.76:.46),c}}class es{root=new pt;neck=Z();visor=Z();hand=Z();back=Z();shoulder=Z();foot=Z();heat=Z();loaded=!1;metal;bones=[];pivots=[];bone(t,i,a,c=0){const s=new we;s.position.set(i,a,c);const n=this.pivots[this.bones.indexOf(t)];return this.pivots.push(s.position.clone()),n&&s.position.sub(n),this.bones.push(s),t.add(s),s}hips=this.bone(this.root,0,0);spine=this.bone(this.hips,0,2.38);helm=this.bone(this.spine,0,3.52,.04);limbs=[-1,1].map(t=>{const i=this.bone(this.spine,t*1.08,3.2,.015),a=this.bone(i,t*1.56,3.19,.015),c=this.bone(a,t*2.02,3.19,.015),s=this.bone(c,t*2.15,3.151,.115),n=this.bone(s,t*2.277,3.14,.115),f=this.bone(this.hips,t*.54,2.14),e=this.bone(f,t*.64,1.12),l=this.bone(e,t*.715,.31);return{side:t,upper:i,elbow:a,wrist:c,thigh:f,knee:e,boot:l,knuckle:s,tips:n}});lintel=this.bone(this.root,.98,3.76);tmp=Z();spin=new ke;direction=new Me;get ready(){return!!this.metal}load(){this.loaded||(this.loaded=!0,ye("ringbreaker",new Se).then(({scene:t})=>{const i=t.getObjectByName("Mesh_0");this.skin(i),this.metal=i.material,Je(this.metal,this.heat)},()=>console.warn("Ringbreaker model unavailable. Using the combat stand-in.")))}skin(t){const i=t.geometry;i.computeBoundingBox();const a=i.boundingBox,c=a.getCenter(Z()),s=4.65/a.getSize(Z()).y;i.translate(-c.x,-a.min.y,-c.z).scale(s,s,s);const n=i.attributes.position,f=new Uint16Array(n.count*4),e=new Float32Array(n.count*4),l=h=>n.getX(h)>.514&&n.getY(h)>3.595&&!(n.getY(h)>3.77&&Math.abs(n.getZ(h))<.065&&n.getX(h)<.57);for(let h=0;h<n.count;h++){const g=Math.abs(n.getX(h)),b=n.getY(h),F=Math.abs(n.getZ(h)),M=this.limbs[+(n.getX(h)>0)],A=(W,D,V)=>{f[h*4]=this.bones.indexOf(W),f[h*4+1]=this.bones.indexOf(D),e[h*4]=1-V,e[h*4+1]=V};if(b>3.535&&g>.512&&b<3.9)A(this.spine,this.spine,0);else if(b>3.405&&g<.588)A(this.spine,this.helm,y(b,3.418,3.61)*(1-y(g,.34,.57)*(1-y(b,3.54,3.8))));else if(b>2.9&&g>1.046){const W=1.054+.165*y(F,.08,.28)+.135*y(b,3.26,3.43);g<1.46?A(this.spine,M.upper,y(g,W,1.45)*(1-y(b,3.43,3.59))):g<1.9?A(M.upper,M.elbow,y(g,1.46,1.69)):g<2.1?A(M.elbow,M.wrist,y(g,1.94,2.1)):g<2.225?A(M.wrist,M.knuckle,y(g,2.11,2.225)):A(M.knuckle,M.tips,y(g,2.225,2.34))}else if(b<2.1){const W=y(g,.115,.43)*(1-.62*y(F,.42,.67));if(b>1.34)A(this.hips,M.thigh,(1-y(b,1.47,2.1))*W);else if(b>.52){A(M.thigh,M.knee,y(1.34-b,0,.49));const D=_(W,1,1-y(b,.48,.96));e[h*4]*=D,e[h*4+1]*=D,e[h*4+2]=1-D}else A(M.knee,M.boot,1-y(b,.23,.52))}else A(this.hips,this.spine,y(b,2.17,2.68))}const o=i.index.array,r=[],p=[],m=new Map,u=h=>[n.getX(h),n.getY(h),n.getZ(h)].join(","),d=(h,g)=>{const b=u(h),F=u(g),M=b<F?b+"|"+F:F+"|"+b;m.has(M)?m.delete(M):m.set(M,[h,g])};for(let h=0;h<o.length;h+=3){const g=o[h],b=o[h+1],F=o[h+2];Number(l(g))+Number(l(b))+Number(l(F))>=2?(r.push(g,b,F),d(g,b),d(b,F),d(F,g)):p.push(g,b,F)}const x=new Set;for(const[h,g]of m.values())x.add(u(h)),x.add(u(g));for(let h=0;h<n.count;h++)n.getX(h)<.45||n.getY(h)<3.5||!x.has(u(h))||(n.setY(h,3.595),f[h*4]=1,e[h*4]=1,e[h*4+1]=0);i.setIndex(p),i.setAttribute("skinIndex",new ze(f,4)),i.setAttribute("skinWeight",new ft(e,4));const w=new Ce(i,t.material);this.root.add(w),w.frustumCulled=!1,w.bind(new Ae(this.bones,this.pivots.map(h=>new Nt().makeTranslation(-h.x,-h.y,-h.z))),new Nt);const k=new Pt;for(const h of["position","normal","uv"])k.setAttribute(h,i.attributes[h]);k.setIndex(r);const Y=new O(k,t.material);Y.position.copy(this.lintel.position).negate(),this.lintel.add(Y);const z=[];for(const[h,g]of m.values())z.push(n.getX(h),n.getY(h),n.getZ(h),n.getX(g),n.getY(g),n.getZ(g),.975,3.595,.01);const B=new Pt;B.setAttribute("position",new ft(z,3));const G=[];for(let h=0;h<z.length;h+=3)G.push(z[h]-.485,(z[h+2]+.55)*.87);B.setAttribute("uv",new ft(G,2));const K=new Fe().load(ve("detail-rock.webp"));K.colorSpace=Be;const $=new St({map:K,side:Re});$.onBeforeCompile=h=>{h.uniforms.uFurnace={value:this.heat},h.fragmentShader=`uniform vec3 uFurnace;
`+h.fragmentShader.replace("#include <map_fragment>",`
        #include <map_fragment>
        vec2 st=vMapUv;
        float g=diffuseColor.g;
        float seam=abs(st.x-.48+.24*sin(st.y*8.)+.042*sin(st.y*51.)+.056*(g-.5));
        float vein=(1.-smoothstep(.0,.018,seam))+.48*(1.-smoothstep(.0,.09,seam));
        diffuseColor.rgb=(diffuseColor.rgb+.10)*vec3(.178,.137,.107)+vec3(1.,.165,.019)*vein*uFurnace.x;
        `)};const P=new O(B,$),S=P.clone();P.position.set(0,-2.38,0),this.spine.add(P),S.position.copy(Y.position),this.lintel.add(S)}plant(t,i,a,c,s,n){const f=1.83-i-c,e=ht(1.829,Math.hypot(f,a)),l=-Math.atan2(a,f)-Math.acos(ht(1,(e*e+1.02**2-.81**2)/(2*e*1.02))),o=Q-Math.acos(Ut(-1,(1.02**2+.81**2-e*e)/(2*1.02*.81)));t.thigh.rotation.x=_(l,-.08-t.side*.05-.43*n,s),t.thigh.rotation.z=t.side*(s*.096+c*.11),t.knee.rotation.x=_(o,.14+n*.56,s),t.boot.rotation.x=_(-l-o-c*.45,.09,s),t.boot.rotation.y=t.side*(.06+.33*s)}pose(t,i){const a=t.mode==="dead",c=t.foe??t.remains,s=t.age,n=t.clock/60,f=a?3:t.finishing?t.phase:-1,e=R=>f<R?-1:f>R||a?999:t.moving?s:0,l=e(0),o=e(1),r=e(2),p=e(3),m=t.mode==="rise"?s:999,u=t.mode==="lift"?s/Ne:t.mode==="hurl"||t.mode==="smash"?1:0,d=t.mode==="hurl"||t.mode==="smash",x=t.leaping?t.foe?.z??0:0,w=t.mode==="rest",k=(w?t.lastAttack:t.mode)==="hurl",Y=t.fist,z=Y||1,B=d?s/t.windup:w?1:0,G=t.leaping?C(B,0,.21,.34):0,K=w?1-y(s,8,47):1,$=u*(t.intact?y(u,.08,.76):y(B,0,.4)),P=k?y(B,.14,.61):Y?Ut(0,(B-.49)/.51)**1.8:y(B,.65,.996),S=$*(1-P),h=P*K,g=Y?h:0,b=d&&!Y?k?C(B,.11,.4,.69):C(B,.72,.92,1):0,F=w?C(s,0,4,20):0,M=t.breakAge,A=M<0?0:C(M,0,5,15),W=M<0?0:y(M,4,19)*(1-y(M,47,72)),D=t.mode==="hunt"?y(s,0,10)*ht(1,t.speed/2.4):0,V=t.march/1.55*Q+Q*.5,Gt=ct(n*2.35),Ct=C(m,34,46,74),At=y(m,82,124),H=y(m,128,182),dt=C(m,183,208,218),Ft=C(m,217,222,242),gt=C(m,115,157,191),yt=C(l,55,64,78),jt=y(l,30,70),le=y(o,22,43),tt=C(o,0,14,24)-C(o,20,33,45)*1.24+C(o,39,50,62)*.78,ot=C(o,25,51,77),I=y(o,47,78),vt=C(o,76,80,89),X=C(r,30,36,53),nt=C(p,23,26,38),Bt=y(p,23,58),qt=(1-Bt)*(1-.32*I),Ot=f>=0?1-I:0,E=Gt*qt,et=ht(1,(t.foe?.flash??0)*8),Vt=_(.045+.045*D*Math.abs(te(V))+.32*(1-H)+.17*Ft+.13*S+.39*G+.49*W+h*(k?.24:.56)+.19*Ot+.14*yt+.39*ot+.015*E,1.224,g),fe=4.63-2.95*y(m,5,39)-1.68*At;this.root.position.set(c.x,x,c.y),this.root.rotation.y=t.face,this.hips.position.set(-.128*dt+D*.06*ct(V),-Vt*(1-I)-fe+.69*I+.084*vt+.065*X,-.13*(1-H)+.15*h+.173*g),this.hips.rotation.set(-Q*.5*I+.035*vt,.35*tt,-.04*D*ct(V)+.05*dt-.06*ot,"YXZ");const pe=_(.047*(1-I)+.017*E+.45*(1-H)+.13*Ct-.24*gt+.14*Ft-.17*S+.29*G+.41*W-.19*A+h*(k?.45:.91)+.065*F+.24*Ot+.18*yt+.18*ot-.092*X-.07*et,1.236,g),Ht=_(z*(.31*S-.52*h+.18*A-.13*W)+.105*D*ct(V)+.5*tt-.17*(1-At)+.066*E,-1.148*z,g);this.spine.rotation.set(pe,Ht,_(-.15*(1-At)-.075*Ct+z*(.07*S-.123*h)-.18*tt-.06*et,-.398*z,g),"YXZ"),this.helm.rotation.set(.067*(1-I)+.27*(1-y(m,62,90))-.23*gt-.21*S+.125*h-.064*Gt*qt-.2*jt*(1-I)-.24*X+.14*y(r,30,51)-.32*nt-.14*et,-.64*Ht+.12*E-.8*tt-.28*X+.31*Bt,.16*tt+.114*X-.18*y(r,30,52)-.21*nt,"YXZ");for(const R of this.limbs){const{side:U,upper:at,elbow:me,wrist:ue}=R,N=U>0,Lt=U*ct(V)*D,de=D*Ut(0,U*te(V)),st=U===z,ge=Y&&!t.leaping&&d?st?C(B,.07,.22,.38):C(B,.32,.48,.64):0;this.plant(R,Vt,.53*Lt+(N?.27*dt:0)-U*z*(.34*h+.26*x)+(st?.34*g:0),.21*de+(N?.49*dt:0)+(st?.26:.44)*x+.13*ge,I,N?nt:.8*X+vt);let L=.14-.38*Lt+E*.04,j=.28+.032*E,T=.33+.075*E;if(st){const Wt=C(m,5,36,46);L+=1.45*Wt+.75*(1-H)+2.96*S+.98*b+.21*h-.11*F,j+=.2*Wt-.135*(1-H)+.63*S-.15*h,T+=.34*Wt-.21*(1-H)+.2*S-.23*b-.23*h,L=_(L,1.418,g),j=_(j,.088,g),T=_(T,.173,g)}else L+=.48*(1-H)+.76*S-1.09*h,j+=.5*(1-H)+.36*(S+h),T+=.44*(1-H)+.28*S-.21*h;j+=.61*gt,j+=.36*A,L+=.3*W,T+=st?.47*W:-.15*W;const Rt=N?jt*(1-le):y(o,0,27)*(1-y(o,39,68));L+=1.76*Rt+.68*tt+(N?.91:.42)*ot,j+=.19*Rt+.47*ot,T+=.95*Rt+.22*yt,L=_(L,(N?.013:.055)+.37*X+.235*nt,I),j=_(j,(N?.48:.85)+.131*vt+.08*X,I),T=_(T,(N?.17:.32)+.28*X+.12*nt,I),at.rotation.set(-L,0,-U*(Q*.5-j)),me.rotation.set(0,-U*T,.044*U);const Tt=(.55+.24*D+.26*S+.28*Ct+.23*X+.21*yt+(st?.39*g:0))*(1-.83*Bt);R.knuckle.rotation.z=-U*1.04*Tt,R.tips.rotation.z=-U*1.43*Tt,ue.rotation.set(.18*U*S,-U*(.14+.27*S),-U*.085)}if(this.root.updateWorldMatrix(!0,!0),this.hand.set(.19*z,0,0).applyMatrix4(this.limbs[z>0?1:0].wrist.matrixWorld),m>36&&m<106&&(this.hips.position.y+=(.168-this.hand.y)*C(m,36,46,106),this.root.updateWorldMatrix(!1,!0),this.hand.set(.19,0,0).applyMatrix4(this.limbs[1].wrist.matrixWorld)),this.foot.set(0,-.309,.27).applyMatrix4(this.limbs[1].boot.matrixWorld),this.neck.set(.088,-.005,.236).applyMatrix4(this.helm.matrixWorld),this.visor.set(.076,.29,.26).applyMatrix4(this.helm.matrixWorld),this.back.set(.4,.47,-.65).applyMatrix4(this.spine.matrixWorld),this.lintel.position.set(.98,1.38,0).applyMatrix4(this.spine.matrixWorld),this.root.worldToLocal(this.lintel.position),this.lintel.quaternion.copy(this.hips.quaternion).multiply(this.spine.quaternion),o>=22){const R=ht(1,(o-22)/38),U=y(R,0,.18),at=C(o,60,65,73);this.tmp.set(1.03+R*2.15+.09*at,3.54+2.45*R-5.62*R*R+.36*at,-.16+1.8*R),this.lintel.position.lerp(this.tmp,U),this.direction.set(Q*R,R*2.95,2*Q*R+.3*at),this.lintel.quaternion.slerp(this.spin.setFromEuler(this.direction),U)}this.lintel.updateWorldMatrix(!1,!0),this.shoulder.set(0,.1,0).applyMatrix4(this.lintel.matrixWorld);const xt=y(m,34,93)*(1-y(p,23,43))*(.64+.074*E+.33*S+.46*b+.42*Ft+.71*gt+.45*X);this.heat.set(xt*1.75,xt*(t.enraged?1.1:.51),t.enraged?1:0),t.recalling&&this.heat.set(xt*1.65+A,xt*(1.55-.63*W),-1),this.metal?.emissive.setRGB(.22+.92*et,.193+.31*et,.164+.13*et)}}const Xt=2*Math.PI,J=zt.smoothstep;function wt(v){return()=>(v=Math.imul(v,1664525)+1013904223>>>0,v/4294967296)}function ss(){const t=new Uint8Array(262144),i=wt(972);for(let s=4,n=118;s<=128;s*=2,n*=.53){const f=Float32Array.from({length:s*s},i),e=256/s,l=Float32Array.from({length:e},(o,r)=>J(r,0,e));for(let o=0;o<256;o++){const r=Math.floor(o/e)*s,p=(r+s)%f.length,m=l[o%e];for(let u=0;u<256;u++){const d=Math.floor(u/e),x=(d+1)%s,w=l[u%e],k=f[r+d]*(1-w)+f[r+x]*w,Y=f[p+d]*(1-w)+f[p+x]*w;t[(o*256+u)*4]+=Math.round((k*(1-m)+Y*m)*n)}}}function a(s,n,f,e,l,o){for(;e>0;){const r=f+(i()-.5)*1.65,p=Math.min(e,3+Math.floor(12*i())),m=Math.min(l,e*.095);for(let u=0;u<p;u++){s+=Math.sin(r),n+=Math.cos(r);for(let d=Math.floor(n-m);d<=n+m+1;d++)for(let x=Math.floor(s-m);x<=s+m+1;x++){if(x<1||x>=255||d<1||d>=254)continue;const w=Math.round(255*J(m+.7-Math.hypot(s-x,n-d),0,1)),k=(d*256+x)*4;t[k+1]=Math.max(t[k+1],w),t[k+256*4+2]=Math.max(t[k+256*4+2],w)}}o&&i()<.31&&a(s,n,r+(i()<.5?-1:1),11+.38*e,.7,!1),e-=p,l*=.94}}for(let s=0;s<13;s++)a(128,128,(s+i()*.6)*Xt/13,61+i()*78,1+i()*2,!0);const c=new Ye(t,256,256);return c.wrapS=c.wrapT=_e,c.magFilter=De,c.minFilter=Pe,c.generateMipmaps=c.needsUpdate=!0,c}const is=`
  attribute vec4 center, shape;
  varying vec2 at;
  varying float elevation;
  varying vec4 style;
  void main() {
    at = position.xy;
    float kind = center.w;
    float s = sin(shape.z), c = cos(shape.z);
    vec2 shift = mat2(c,s,-s,c) * (at * shape.xy);
    vec4 eye = modelViewMatrix * vec4(center.xyz,1.);
    elevation = center.y + dot(viewMatrix[1].xy, shift);
    if (kind < .5) eye += modelViewMatrix * vec4(shift.x,0.,-shift.y,0.);
    else eye.xy += shift;
    style = vec4(kind,shape.w,shape.z,smoothstep(.32,1.7,-eye.z));
    gl_Position = projectionMatrix * eye;
  }
`,os=`
  uniform sampler2D field;
  varying vec2 at;
  varying float elevation;
  varying vec4 style;
  void main() {
    float type = style.x;
    float age = style.y;
    float r = length(at);
    float cover = 1. - smoothstep(.5,.99,r);
    vec4 ink;
    if (type < -.5) {
      ink = vec4(.008,.006,.003,age * (1. - smoothstep(.08,1.,r)));
    } else if (type < .5) {
      vec3 bed = texture2D(field,.5 + at*.5).rgb;
      float grit = texture2D(field, at*2.7).r;
      float edge = r + .31*(bed.x-.5) + .1*(grit-.5);
      float pit = 1. - smoothstep(.26,.65,edge);
      float fracture = bed.g * (1. - smoothstep(.63,1.,r));
      float flash = (1. - smoothstep(.08,.38,age)) * smoothstep(.025,.12,age);
      vec3 soil = vec3(.14,.093,.05) * (.13 + grit*grit*1.3) * smoothstep(.03,.52,edge);
      soil += vec3(.24,.18,.12)*bed.b*(1.-pit);
      vec3 seam = vec3(.004,.003,.002) + vec3(1.9,.61,.09)*flash*(.26+grit);
      float halo = textureLod(field,.5+at*.5,3.).g * cover * flash;
      soil += vec3(.93,.235,.03)*halo;
      float spread = 1. - smoothstep(.14+age*5.,.21+age*5.,r);
      ink = vec4(mix(soil,seam,fracture),spread*max(.92*pit + halo*(1.-pit), max(fracture, .45*cover*bed.b)));
    } else if (type < 1.5 || type > 2.5) {
      vec2 uv = at*.43 + vec2(style.z, -age*.27);
      float billow = texture2D(field, uv).r;
      float cloud = texture2D(field, uv*1.7 + vec2(billow*.31,age*.38)).r;
      float grain = texture2D(field, uv*4. + cloud*.27).r;
      float density = .52*billow + .33*cloud + .15*grain;
      float falloff = 1. - smoothstep(.045,.97,r + .47*(density-.45));
      float light = smoothstep(.28,.74,density);
      vec3 dust = mix(vec3(.065,.057,.046),vec3(.55,.45,.32),light);
      dust += vec3(.34,.13,.024) * (1.-smoothstep(.0,.32,age));
      float fade = smoothstep(0.,.09,age)*(1.-smoothstep(.19,1.,age));
      float air = smoothstep(-.032,.22,elevation);
      float alpha = falloff*fade*style.w*air*(.16+.76*light);
      if (type > 2.5) {
        dust = mix(vec3(.045,.038,.03),vec3(.39,.42,.42),light);
        alpha *= .62;
      }
      ink = vec4(dust,alpha);
    } else {
      float inner = 1. - smoothstep(.03,.33,r);
      ink = vec4(mix(vec3(1.,.23,.024),vec3(3.,1.95,.58),inner),style.w*age*(.29*cover+.71*inner));
    }
    gl_FragColor = ink;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`,Yt=384;class ns{geometry=new Ue;centers=new Kt(new Float32Array(Yt*4),4).setUsage(ut);shapes=new Kt(new Float32Array(Yt*4),4).setUsage(ut);mesh=new O(this.geometry,new Zt({uniforms:{field:{value:ss()}},transparent:!0,depthWrite:!1,vertexShader:is,fragmentShader:os}));count=0;constructor(){this.mesh.name="Fissures and dust",this.mesh.frustumCulled=!1,this.geometry.setAttribute("position",new ft([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3)),this.geometry.setIndex([0,1,2,2,1,3]),this.geometry.setAttribute("center",this.centers),this.geometry.setAttribute("shape",this.shapes),this.geometry.instanceCount=0}put(t,i,a,c,s,n,f,e){this.count!==Yt&&(this.centers.setXYZW(this.count,i,a,c,t),this.shapes.setXYZW(this.count++,s,n,f,e))}flush(){this.geometry.instanceCount=this.count,Et(this.centers,0,this.count),Et(this.shapes,0,this.count),this.count=0}}const ee={surge:17,uproot:4,shatter:13,collapse:10},se=256;function as(){const v=xe(115,1,.6,.8,{cuts:13,round:.28,bite:.4,steps:3}),t=v.getAttribute("position");for(let i=0;i<t.count;i++){const a=t.getX(i),c=t.getY(i),s=t.getZ(i);t.setXYZ(i,a+s*.18,c*(.79-.64*a)+s*.19,s*(.78-a*.58))}return v.computeVertexNormals(),v}class rs{root=new pt;sheets=new ns;stones=new It(as(),Mt(new mt({roughness:.87,vertexColors:!0}),{map:"rock",span:1.25,relief:.32,own:!0,settles:!1}),se);chip=new ae;tint=new We;events=[];last;motion="";tick=-1;clock=-1;quiet=!1;fallen=0;stride=0;dynamicUntil=0;constructor(){this.stones.name="Shattered sarsens",this.stones.frustumCulled=!1,this.stones.receiveShadow=!0,this.stones.instanceMatrix.setUsage(ut),this.stones.setColorAt(0,this.tint),this.stones.instanceColor.setUsage(ut),this.stones.count=0,this.root.add(this.stones,this.sheets.mesh)}sync(t,i,a,c,s,n){if((this.last!==t||t.clock<this.clock)&&(this.last=t,this.motion="",this.stride=this.dynamicUntil=0,this.events.length=this.stones.count=this.sheets.geometry.instanceCount=this.fallen=0,this.tick=this.clock=-1),this.root.visible=t.mode!=="sleep",!this.root.visible)return;const f=t.finishing?String(t.phase)+t.moving:t.mode;if(this.motion!==f||this.tick>t.age)this.tick=-1;else if(this.clock===t.clock&&this.tick===t.age&&this.quiet===c)return;const e=r=>this.tick<r&&t.age>=r,l=(r,p,m,u,d,x=0)=>{const w=t.clock-(t.age-d),k=Math.floor(p*4261+m*17389)+w*541;this.dynamicUntil=w+180,this.events.push({kind:r,x:p,y:x,z:m,birth:w,power:u,seed:k})};if(t.mode==="rise"&&t.foe){const r=t.foe;e(6)&&l("pit",r.x,r.y,1.18,6),e(46)&&l("step",s.x,s.z,.93,46),e(118)&&l("surge",r.x,r.y,1.22,118),e(218)&&l("step",n.x,n.z,1.08,218)}const o=Math.floor(t.march/1.55);if(o>this.stride&&t.foe&&t.mode==="hunt"){const r=o%2?-.69:.69,p=Math.cos(t.face),m=Math.sin(t.face);l("land",t.foe.x+r*p+.56*m,t.foe.y-r*m+.56*p,t.enraged?.47:.34,t.age)}if(this.stride=o,t.mode==="lift"&&t.intact&&e(16)&&l("uproot",t.intact.x,t.intact.y,.66,16),this.fallen<t.fallen.length)for(;this.fallen<t.fallen.length;){const r=t.fallen[this.fallen++];l("shatter",r.x,r.y,t.lastAttack==="smash"?1.19:1,0)}else t.mode==="rest"&&e(0)&&l("step",t.aim.x,t.aim.y,1.15,0);if(t.guardBroken&&e(t.age-t.breakAge)&&l("shoulder",a.x,a.z,.53,t.age-t.breakAge,a.y),t.finishing&&t.moving&&(t.phase===0&&e(1)&&l("land",t.start.x,t.start.y,.46,1),t.phase===1&&e(22)&&l("shoulder",a.x,a.z,.8,22,a.y),t.phase===1&&e(60)&&l("land",a.x,a.z,.68,60),t.phase===1&&e(76)&&l("collapse",t.remains.x-2.4*Math.sin(t.face),t.remains.y-2.4*Math.cos(t.face),1.26,76),t.phase===3&&e(91))){const r=t.landing();l("land",r.x,r.y,.42,91)}if(t.mode==="dead"&&e(0)&&(this.dynamicUntil=t.clock-t.age+236),this.motion=f,this.tick=t.age,!(this.clock>=this.dynamicUntil)){this.clock=t.clock,this.quiet=c,this.stones.count=0;for(let r=this.events.length-1;r>=0;r--){const p=this.events[r],m=(t.clock-p.birth)/60;if(m>=3&&!ee[p.kind]&&p.kind!=="pit"){this.events.splice(r,1);continue}if(p.kind==="shoulder"||p.kind==="land"||p.kind==="surge")continue;const u=2.62*p.power*(p.kind==="step"?1-J(m,1.4,3):1);this.sheets.put(0,p.x,.003,p.z,u,u*.89,p.seed%127*.07,c?1:Math.min(m,1))}for(const r of this.events)this.fragments(r,(t.clock-r.birth)/60);for(const r of this.events){const p=(t.clock-r.birth)/60;p<2.5&&this.cloud(r,p)}t.mode==="dead"&&t.age>=69&&t.age<236&&this.ash(t),this.sheets.flush(),oe(this.stones)}}fragments(t,i){const{kind:a,power:c}=t,s=ee[a]??0,n=s+(i<2.5?Math.round((this.quiet?8:a==="pit"||a==="land"?11:36)*c):0);if(!n)return;const f=wt(t.seed),e=a==="shoulder",l=a==="surge",o=a==="shatter",r=this.chip;for(let p=0;p<n&&this.stones.count<se;p++){const m=p<s,u=p*2.39996+f()*.7+t.seed,d=.58+f()*.43,x=c*(m?o?.32+f()*.74:.23+f()*.4:.042+f()**3*.17),w=c*(l?.68+f()*.37:f()*(o?.31:.48)),k=f(),Y=m?.7+k*1.3:1.35+k*3.6,z=(m?1.45+f()*2.05:1.7+f()*(l?6.4:4.65))*Math.sqrt(c),B=m?.18:.28,G=Math.max(0,i-f()*.09),K=(z+Math.sqrt(z*z+32*t.y))/16,$=(16*K-z)*B,P=Math.min(G,K),S=Math.min(G-P,$/8),h=Math.max(0,t.y+P*(z-P*8)+S*($-8*S)),g=w+Y*(P+.45*S),b=x*(m?1:1-J(G,1.42,2.33)),F=(P+S*.33)*(m?4:17),M=t.x+Math.cos(u)*g,A=t.z+Math.sin(u)*g;r.position.set(M,h+.11*b,A),r.scale.set(b,b*(.25+.49*f()),b*d),r.rotation.set(f()*1.33+F,u,F*1.34+f()*2.2);const W=e||o||l;this.tint.setHex(W?p%6===0?7497038:11577746:8546642).multiplyScalar(.52+f()*.82),!(b<=.001||G<=.001)&&(r.updateMatrix(),this.stones.setColorAt(this.stones.count,this.tint),this.stones.setMatrixAt(this.stones.count++,r.matrix),b>.14&&h<.9&&this.sheets.put(-1,M,.011,A,b*.91,b*.75,u,.69*(1-h)))}}ash(t){const i=wt(813),a=Math.sin(t.face),c=Math.cos(t.face),s=this.quiet?6:13;for(let n=0;n<(this.quiet?s:s+56);n++){const f=n<s,e=(t.age-69)/60-i()*.95,l=e/(1.13+i()*.59),o=1.4+i()*2.57+.14*e,r=(i()-.5)*1.87+.22*e+.17*Math.sin(n+e*3.1),p=t.remains.x+r*c-o*a,m=t.remains.y-r*a-o*c,u=.37+e*(.35+i()*(f?.49:1.12)),d=f?(.58+i()*.45)*(.49+e*.54):.036+i()*.026;l<=0||l>=1||(f?this.sheets.put(3,p,u,m,d,d*1.12,n+e*.37,l):this.sheets.put(2,p,u,m,d,d*1.3,n+e,J(l,0,.2)*(1-J(l,.25,1))))}}cloud(t,i){const{kind:a,power:c}=t,s=wt(t.seed+199),n=a==="shoulder",f=a==="collapse"||a==="shatter"||a==="step",e=a==="pit"||a==="land",l=Math.round((this.quiet?5:n?9:e?7:16)*c);for(let o=0;o<l;o++){const r=Xt*(o+s())/l,p=s()*5+(o%2?i:-i)*.59,m=Math.max(0,i-s()*.13),u=m/((1.2+s()*1.1)*(n?.57:1)),d=1-Math.exp(-4.3*m),x=f?2.48:n?.94:1.45,w=c*((n?.03:.5)+(.26+s()*.74)*d*x),k=c*(.39+.66*s())*(.21+.71*d+.64*m),Y=t.x+Math.cos(r)*w+.24*m,z=t.z+Math.sin(r)*w-.12*m,B=t.y+.09+m*(.07+s()*(f?.33:.83));u>0&&u<1&&this.sheets.put(1,Y,B,z,k,k*.87,p,u)}if(!(this.quiet||e||i>1||a==="uproot"))for(let o=0;o<(n?36:17);o++){const r=Math.max(0,i-s()*.11),p=s()*Xt,m=c*(n?.08:.36)+r*(1.5+s()*4),u=t.y+.16+r*(1.9+s()*4.8-r*8),d=1-J(r,.06,.42+s()*.48),x=.015+s()*.036;d>0&&u>0&&r>0&&this.sheets.put(2,t.x+Math.sin(p)*m,u,t.z+Math.cos(p)*m,x,x*(1+4*d),-Math.sin(p)*.79,d)}}}class cs{root=new pt;dust=new Pt;skylineStones;edges=[0];order;sector=-1;sky=new Zt({side:Ie,depthWrite:!1,uniforms:{mist:{value:be("soil")},clock:{value:0}},vertexShader:`varying vec3 eye;
    void main(){eye = position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float clock;uniform sampler2D mist;varying vec3 eye;
    void main(){
      vec3 n=normalize(eye);
      vec2 uv=n.xz/(abs(n.y)+.11)*.19;
      float cloud=texture2D(mist,uv*.45+vec2(.004*clock,0.)).r*.67+texture2D(mist,uv*1.76-vec2(0.,.007*clock)).r*.33;
      vec3 horizon=vec3(.037,.067,.088);
      vec3 sky=mix(horizon,vec3(.004,.008,.013),smoothstep(.0,.54,n.y));
      float rim=pow(max(0.,dot(n,normalize(vec3(-.2,.43,-1.)))),12.);
      sky+=vec3(.35,.52,.65)*rim*.67;
      sky*=max(.11,1.+(cloud-.76)*3.*smoothstep(.0,.28,n.y));
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`});constructor(){const t=new O(new Xe(90,90),Mt(new mt({color:4274478,roughness:.86,metalness:.08}),{map:"gravel",span:2.1,relief:1.23,settles:!1}));t.rotation.x=-Math.PI*.5,t.receiveShadow=!0;const i=new O(new Ze(49,32,14),this.sky),a=[];for(let e=0;e<12;e++){const l=a.length,o=e*Math.PI/6+.19,r=10.4+Math.cos(e*13)*.84,p=5.34+Math.sin(7*e)*.67;for(const u of[-1,1]){const x=e%4!==1||u===1?p:p*.54;a.push(Dt(523+e*2+u,1.55,x,1.46,{round:.17,steps:9}).rotateZ(.04*u).translate(u*1.38,x*.48,r).rotateY(o))}e%4!==1&&a.push(Dt(927+e,4.54,.9,1.67,{round:.1,steps:10}).rotateZ(.028*Math.sin(e)).translate(0,p+.25,r).rotateY(o));let m=this.edges[e];for(let u=l;u<a.length;u++)m+=a[u].index.count;this.edges.push(m)}this.skylineStones=Ge(a);const c=this.skylineStones.index;this.order=c.array.slice(),c.setUsage(ut);const s=new O(this.skylineStones,Mt(new mt({color:5592403,roughness:.96,vertexColors:!0}),{map:"rock",span:2.55,relief:1.34}));for(const e of a)e.dispose();const n=[];for(let e=0;e<350;e++)n.push(Math.sin(e*179)*7,e*47%379*.017,Math.cos(e*2.7)*7);this.dust.setAttribute("position",new ft(n,3));const f=new je(this.dust,new qe({color:16371070,size:.014,transparent:!0,opacity:.59,depthWrite:!1,blending:re}));this.root.add(t,i,s,f),this.root.visible=!1}openSightline(t,i){const a=(Math.round((Math.atan2(t,i)-.19)*6/Math.PI)+12)%12;if(a===this.sector)return;this.sector=a;const c=this.skylineStones.index,s=(a+3)%12,n=this.edges[s],f=this.edges[Math.min(12,s+7)];c.array.set(this.order.subarray(n,f));const e=this.edges[Math.max(0,s+7-12)];e&&c.array.set(this.order.subarray(0,e),f-n);const l=f-n+e;c.clearUpdateRanges(),c.addUpdateRange(0,l),c.needsUpdate=!0,this.skylineStones.setDrawRange(0,l)}sync(t,i,a,c){this.openSightline(c.x-t,c.z-i),this.root.position.set(t,0,i),this.sky.uniforms.clock.value=a/60;const s=this.root.children[3];s.rotation.y=a*84e-5,s.position.y=Math.sin(a*.009)*.6}}const he=96;function hs(){const v=new ce(.5,1,he,3),t=v.index.array,i=t.length/3;return v.setIndex([...t.slice(0,i),...t.slice(2*i)]),v}class ls{mark=new $t;guide=new $t;mesh=new O(hs(),new Zt({uniforms:{mark:{value:this.mark},guide:{value:this.guide}},transparent:!0,depthWrite:!1,toneMapped:!1,vertexShader:`
        uniform vec4 mark;
        uniform vec4 guide;
        varying vec2 at;
        varying float secondary;
        void main() {
          float inner = mark.z < 0. ? 2. * mark.x - mark.y : 0.;
          float r = length(position.xy);
          secondary = step(.75, r);
          float distanceToCentre = secondary > .5
            ? guide.x + (r < .92 ? -guide.y : guide.y)
            : (r < .58 ? inner : mark.y);
          at = position.xy * distanceToCentre / r;
          vec4 eye = modelViewMatrix * vec4(at / max(mark.y,guide.x+guide.y), 0., 1.);
          // Lift in depth only. The stair treads otherwise break up the
          // warning, but the centre must stay exactly on the locked mark.
          eye.xyz *= 1. - .31 / max(1., -eye.z);
          gl_Position = projectionMatrix * eye;
        }`,fragmentShader:`
        uniform vec4 mark;
        uniform vec4 guide;
        varying vec2 at;
        varying float secondary;
        void main() {
          float r = length(at);
          float px = max(.01, fwidth(r));
          float edge = r - mark.x;
          vec3 amber = vec3(1.,.51,.072);
          vec3 white = vec3(1.,.91,.54);
          // Fold the circle into 30-degree sectors. Keep distances in
          // metres, so the teeth stay legible as a wave crosses the arena.
          vec2 dir = abs(at);
          float u = min(dir.x,dir.y);
          float flank = min(u,abs(.5 * max(dir.x,dir.y) - .8660254 * u));
          vec4 ink;
          if (secondary > .5) {
            float arc = r - guide.x;
            if (mark.z >= 0.) {
              // Cyan arrowheads face the centre before the throw lands.
              float tip = abs(arc + .34 - flank * 1.18);
              float tick = (1. - smoothstep(.042,.042 + px,tip)) *
                (1. - smoothstep(.19,.28,flank));
              float rim = 1. - smoothstep(.027,.027 + px,abs(arc));
              ink = vec4(vec3(.16,.76,1.),max(tick,.64*rim));
            } else {
              float nick = max(0., .115 - flank);
              float rim = 1. - smoothstep(.026,.026 + px,abs(arc + nick));
              ink = vec4(vec3(.17,1.,.56), .85 * rim + .15 * (1. - abs(arc) / guide.y));
            }
          } else if (mark.z < 0.) {
            if (guide.z > .5) {
              amber = vec3(.13,.63,1.);
              white = vec3(.78,1.,1.);
            }
            float k = abs(edge) / (mark.y - mark.x);
            // The crest itself points in the direction of travel. Both
            // dark borders stay pinned to the simulation's collision band.
            float tooth = max(0., .19 - flank) * (1. - 2. * guide.z);
            float ridge = 1. - smoothstep(.025,.081 + px,abs(edge - tooth));
            float fringe = smoothstep(.64,.99,k);
            ink = vec4(mix(mix(amber, white, ridge), vec3(.07,.025,.004), fringe),
              mark.w * (.35 + .62 * ridge + .23 * fringe));
          } else {
            // A single, unbroken boundary. A dozen brass ticks count
            // down inside it without drawing a second, false hit radius.
            float width = .033 + .024 * guide.w;
            float rim = abs(edge + width);
            float stroke = 1. - smoothstep(width,width + px,rim);
            float outline = 1. - smoothstep(width + px,width + 2. * px,rim);
            float timer = abs(r - mark.x * mark.z);
            float tick = 1. - smoothstep(.037,.037 + px,timer + .25 * flank);
            // Six amber teeth point out of the crater if an aftershock is
            // coming. Keep their direction distinct from the shrinking timer.
            float side = min(dir.x, abs(.5 * dir.x - .8660254 * dir.y));
            float tooth = abs(edge - .4 + .84 * side);
            float echo = (1. - smoothstep(.033,.033 + px,tooth)) *
              (1. - smoothstep(.17,.24,side)) * mark.w;
            vec3 copper = mix(vec3(.026,.008,.004), vec3(1.,.26,.051) + guide.w * vec3(0.,.39,.14), stroke);
            float wash = (.07 + .115 * (1. - mark.z) + .11 * guide.w) * (1. - step(0.,edge));
            vec3 hue = mix(vec3(.56,.054,.009), copper, outline);
            ink = vec4(mix(mix(hue, white, tick), amber, echo),
              max(max(wash, .95 * outline), max(.9 * tick,.95 * echo)));
          }
          gl_FragColor = ink;
          #include <colorspace_fragment>
        }`}));constructor(){this.mesh.name="Ringbreaker · fault line",this.mesh.rotation.x=-Math.PI/2,this.mesh.renderOrder=4,this.mesh.visible=!1}sync(t){const i=t.mode==="hurl"||t.mode==="smash",a=t.wave;if(this.mesh.visible=i||!!a||t.mode==="rest"&&t.aftershock&&t.age<11,!this.mesh.visible)return;const c=i?t.radius:a||t.waveOrigin,s=t.aftershock&&!t.recalling,n=i?s?Jt+.2:.16:Jt,f=i?Number(s):a?1:.34+.66*t.age/11;this.mark.set(c,c+n,i?1-t.age/t.windup:-1,f);const e=i&&t.recalling?t.waveOrigin:t.captureRadius,l=i?zt.smoothstep(t.age-t.windup,-18,-3):0;this.guide.set(e,e?i?.46:.15:0,Number(t.recalling),l),this.mesh.geometry.setDrawRange(0,he*(e?12:6)),this.mesh.position.set(t.aim.x,.115,t.aim.y),this.mesh.scale.setScalar(Math.max(c+n,e+this.guide.y))}}const{smoothstep:lt}=zt,{cos:it,sin:q,PI:kt}=Math,_t=(v=0,t=0,i=0)=>new ne(v,t,i);function bt(v,t,i,a,c,s=!1){const n=Mt(new mt({color:c,roughness:.83,vertexColors:!0}),{map:s?"rock":"slab",span:1.6,own:!0,relief:s?.53:.84,settles:s});if(s){const e=n.onBeforeCompile,l=n.customProgramCacheKey();n.customProgramCacheKey=()=>l+"-sarsen",n.onBeforeCompile=(o,r)=>{e.call(n,o,r),o.fragmentShader=o.fragmentShader.replace("#include <emissivemap_fragment>",`
        vec3 pStone=abs(dressAt);
        vec2 faceStone=vec2(min(pStone.x*.86,pStone.z*1.05),pStone.y);
        float rimStone=abs(faceStone.y-1.11);
        float reliefStone=texture2D(detailMap,faceStone*.6).r-.77;
        float gate=abs(faceStone.y-.48);
        float carve=min(min(rimStone,abs(rimStone-.09)),abs(faceStone.x-.064));
        carve=min(carve,abs(faceStone.x+.84*gate-.30));
        carve=min(carve,abs(faceStone.x+.84*gate-.196));
        carve=min(carve,abs(length(faceStone)-.135));
        float fillCarve=smoothstep(.011,.026,carve+reliefStone*.043);
        float cutStone=1.-mix(fillCarve,1.,smoothstep(1.30,1.48,pStone.y));
        diffuseColor.rgb*=mix(vec3(.76,.80,.85),vec3(.11,.072,.036),cutStone);
        totalEmissiveRadiance*=.045+cutStone*(4.4+reliefStone*7.);
      `)}}const f=new O(Dt(813+v,t,i,a,{cuts:s?14:7,steps:s?13:7,round:s?.21:.045,bite:s?.17:.09}),n);return f.castShadow=f.receiveShadow=!0,f}function ie(v,t,i,a=1){const c=new O(new ce(v,t,96),new St({color:i,transparent:!0,opacity:a,depthWrite:!1,toneMapped:!1}));return c.rotation.x=-kt/2,c}function fs(){const v=document.createElement("canvas");v.width=v.height=128;const t=v.getContext("2d"),i=t.createRadialGradient(64,64,0,64,64,64);return i.addColorStop(0,"#fff"),i.addColorStop(.12,"#ffecb3bb"),i.addColorStop(.45,"#ff792832"),i.addColorStop(1,"#ff593000"),t.fillStyle=i,t.fillRect(0,0,128,128),new Le(new Te({map:new Ee(v),blending:re,transparent:!0,depthWrite:!1,toneMapped:!1}))}class xs{constructor(t,i=!1,a=new Qe){this.scene=t,this.rehearsal=i,this.cue=a,t.add(this.root),this.root.visible=!1,this.root.add(this.body.root,this.step,...this.stones,this.mark.mesh,this.shadow,this.mist,this.spray,this.sparks,this.fire,this.cold),this.spray.frustumCulled=this.sparks.frustumCulled=!1;const c=new O(new Oe(3.21,.087,3.76),new St({color:525829}));this.step.add(c,...this.leaves,this.seal),this.seal.position.y=.33;for(let s=0;s<9;s++){const n=bt(81+s,2.95-s*.109,.135,.38,9931128);n.position.set(0,.238-s*.029,1.57-s*.37),n.material.color.multiplyScalar((1-s*.11)**2),this.step.add(n)}}scene;rehearsal;cue;root=new pt;body=new es;fx;stage;lens=new Ke;stones=Array.from({length:6},(t,i)=>bt(i,1.05,3.05,.86,7695709,!0));flight=new ts;ray=_t();offset=_t();step=new pt;leaves=[bt(45,1.68,.22,3.8,5589303),bt(52,1.68,.22,3.8,5589303)];seal=ie(1.64,1.68,16746560);mark=new ls;shadow=ie(0,1.12,722949,.55);mist=fs();fire=new Qt(16749891,0,7);cold=new Qt(10149375,0,9);spray=new It(new Ve(.029,0),new mt({color:6685700,roughness:.14}),110);sparks=new It(new He(.016),new St({color:16764028,toneMapped:!1}),48);chip=new ae;requested=!1;contact=_t();impact=-1e3;lastHit=-1;previous;get inShot(){return this.lens.weight>.1}get staged(){return this.root.visible&&!!this.stage?.root.visible}get ready(){return this.body.ready}prepare(){this.requested||(this.requested=!0,this.body.load(),this.fx=new rs,this.stage=new cs,this.root.add(this.fx.root,this.stage.root))}takePress(){return this.cue.takePress()}sync(t,i,a,c,s,n,f,e,l=!0){const o=t?.guardian,r=!!t&&!!o&&t.phase===1;if(this.root.visible=r,this.cue.sync(t,f,e),!r){this.lens.clear();return}this.previous!==o&&(this.lastHit=-1,this.impact=-1e3,this.previous=o),this.prepare(),i.ringReady=this.ready;const p=t.objectives[3];this.step.visible=t.activeObjective===p,this.step.position.set(p.x,0,p.y);const m=o.mode==="sleep"?0:o.mode==="rise"?lt(o.age,20,105):1;this.leaves.forEach((w,k)=>w.position.set((k?1:-1)*(.84+m*1.72),.43-.42*m,0)),this.seal.material.color.setHex(o.mode==="dead"?7471051:15893831),this.seal.visible=!o.foe;const u=o.mode==="dead",d=!!o.foe||u&&o.age<190;this.body.root.visible=this.shadow.visible=d&&this.ready,this.fire.intensity=this.cold.intensity=0,this.mist.visible=!1,this.spray.count=this.sparks.count=0;let x;if(d){this.body.pose(o,t),u&&(this.body.root.position.y-=lt(o.age,75,190)*2.65);const w=o.foe??o.remains;this.shadow.position.set(w.x,.037,w.y),this.shadow.material.opacity=u?.5*(1-lt(o.age,75,156)):.5,o.finishing&&(x=i.finishPose(o,this.body)),this.light(o,x,n,s)}if(this.lens.frame(this.scene,a,o,this.body,x,s,l),this.stage.root.visible=this.rehearsal||this.ready&&this.lens.weight>.6,this.staged){const w=o.foe??o.remains,k=Math.hypot(w.x-p.x,w.y-p.y)<4?p:w;this.stage.sync(k.x,k.y,o.clock,a.position)}this.fx.sync(o,t,this.body.shoulder,s,this.body.hand,this.body.foot),this.arena(o,a)}arena(t,i){const a=t.mode==="hurl",c=a||t.mode==="smash";this.mark.sync(t);const s=this.ray.subVectors(i.position,this.lens.target),n=s.length();s.normalize();for(let f=0;f<this.stones.length;f++){const e=this.stones[f],l=t.stones[f];if(e.visible=!!l&&!t.fallen[f],!!e.visible){if(e.position.set(l.x,1.48,l.y),e.rotation.set(.03,f+.12,-.024,"YXZ"),e.material.emissive.setHex(0),l===t.intact&&(c||t.mode==="lift")){const o=this.body.hand,r=t.stoneLift,p=c?1:lt(t.age,0,18);e.material.emissive.setRGB(.39*p,.114*p,.015*p);const m=.12*p*(1-r)**3,u=f+.12,d=Math.atan2(o.x-l.x,o.z-l.y)-u,x=m*it(d),w=-m*q(d);if(e.position.x+=1.48*(x*q(u)-w*it(u)),e.position.z+=1.48*(x*it(u)+w*q(u)),e.position.lerp(o,r),e.position.y+=q(r*kt)*2.22,e.rotation.set(.03+x-r*.54,u+r*kt,-.024+w+r*.28,"YXZ"),c){const k=this.flight.place(t,o,e.position);e.rotation.x-=k*(a?kt*2.35:1.1),e.rotation.y+=k*1.03}this.fire.position.lerp(this.offset.copy(e.position).setY(e.position.y+.79),p)}if(this.inShot){const o=this.offset.subVectors(e.position,this.lens.target),r=o.dot(s);r>-.5&&r<n+2.9&&o.addScaledVector(s,-r).length()<3.7&&(e.visible=!1)}else if(this.rehearsal&&!(c&&l===t.intact)&&e.position.z>i.position.z-4.9&&!(t.mode==="lift"&&l===t.intact))e.visible=!1;else if(this.previous?.foe&&l!==t.intact){const o=this.previous.foe;Math.abs(e.position.x-o.x)<1.07&&e.position.z>o.y&&e.position.z<o.y+2.6&&(e.visible=!1)}}}}light(t,i,a,c){const s=this.body,n=t.face,f=t.foe??t.remains,e=t.cinematic,l=it(n),o=q(n),r=i&&t.phase>1?-2.56:0;if(this.cold.position.set(f.x-2.55*l+(r-1.6)*o,5,f.y+2.55*o+(r-1.6)*l),this.cold.intensity=e?52:16,this.fire.position.set(f.x+2.44*l+(r+1.86)*o,i&&t.phase>1?2:3.47,f.y-2.44*o+(r+1.86)*l),this.fire.intensity=e?22:13,t.mode==="rise"){const d=rt(t.age,46,.065)+rt(t.age,118,.05)+rt(t.age,218,.08);this.fire.position.y=1.28+2.13*lt(t.age,110,193),this.fire.intensity+=(c?12:37)*d}if(t.mode==="rest"&&(this.fire.position.set(t.aim.x,1.3,t.aim.y),this.fire.intensity=(c?18:42)*rt(t.age,0,.085)),!i)return;t.phase===0&&(this.fire.position.y=5.6);const p=t.phase,m=$e[p];t.moving&&t.age>=m&&this.lastHit!==p&&(this.lastHit=p,this.impact=t.clock-t.age+m,this.contact.copy(p===1?s.shoulder:p===3?s.visor:s.neck));const u=t.clock-this.impact;if(this.lastHit>0&&u<70){const d=this.lastHit===3;if(u<15){this.mist.visible=!0,this.mist.position.copy(d?i.muzzle:this.contact);const x=rt(u,0,.27);this.mist.scale.setScalar((d?2.54:1.23)*x),this.fire.position.copy(this.mist.position).y+=.12,this.fire.intensity=(c?6:d?38:9)*x}this.burst(u,a,n)}}burst(t,i,a){const c=this.chip;for(let s=0;s<2;s++){const n=s===0,f=n?this.sparks:this.spray,e=n?48:this.lastHit===1?0:Math.min(110,Math.floor(i*72));for(let l=0;l<e;l++){const o=(t-l%6-(n?0:l%3*9))/60;if(o<0||o>(n?.39:.89))continue;const r=a+(n?l*4.86:.82+q(193*l)*.74),p=n?4+q(l)*3:1.45+it(7*l)*1.13,m=n?2.4+q(l*41)*3:3.76+q(l*19)*1.95,u=this.contact.y+o*(m-9.2*o),d=!n&&u<.07;c.position.set(this.contact.x+q(r)*o*p,Math.max(.055,u),this.contact.z+it(r)*o*p),c.scale.set(.65,.65,d?1:1.7+p*.66).multiplyScalar(Math.max(0,1-o*(n?2.56:.87))),d&&c.scale.set(1.52,.16,1.86),c.rotation.set(d?0:-Math.atan2(m-18.4*o,p),r,0,"YXZ"),c.updateMatrix(),f.setMatrixAt(f.count++,c.matrix)}oe(f)}}}export{xs as RingView};
