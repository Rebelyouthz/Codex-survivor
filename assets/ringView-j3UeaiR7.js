import{r as ge,j as de,w as St,a as oe,u as Nt,e as ye,d as ve,h as Yt}from"./nature-BX047nJf.js";import{G as pt,ah as xe,Q as be,Z as we,ai as ke,aj as Me,F as ft,ak as Se,al as ze,f as $t,h as Pt,d as O,am as Ce,m as Ae,M as zt,u as Fe,V as Xt,c as Zt,I as Dt,e as mt,O as ne,C as Be,D as ut,a2 as Re,b as Kt,o as Gt,N as We,X as Ue,U as _e,W as Ye,an as Pe,r as De,v as Ie,t as Xe,J as Ze,K as Ge,A as ae,z as je,R as re,B as qe,y as Qt,Y as Oe,a as Ve,ab as He,ao as Le,l as Te}from"./three-50EIx7eX.js";import{l as Ee,w as Jt}from"./ringbreaker-B_JVZcMT.js";import{R as Ne,h as rt,a as $e}from"./ringCamera-C59EFQ-I.js";import{F as Ke}from"./finishCue-CUD5wCaP.js";import"./bossFootwork-Cj7AMIDs.js";const{sin:ct,cos:te,PI:Q,max:Ut,min:ht}=Math,{smoothstep:y,lerp:Y}=Zt,j=(x=0,t=0,i=0)=>new Xt(x,t,i),C=(x,t,i,r)=>y(x,t,i)-y(x,i,r);function Qe(x,t){x.envMapIntensity=.72,x.emissiveMap=x.map,x.onBeforeCompile=i=>{i.uniforms.uFurnace={value:t},i.vertexShader=`varying vec3 rest;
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
      `)}}class Je{root=new pt;neck=j();visor=j();hand=j();back=j();shoulder=j();foot=j();heat=j();loaded=!1;metal;bones=[];pivots=[];bone(t,i,r,c=0){const e=new xe;e.position.set(i,r,c);const n=this.pivots[this.bones.indexOf(t)];return this.pivots.push(e.position.clone()),n&&e.position.sub(n),this.bones.push(e),t.add(e),e}hips=this.bone(this.root,0,0);spine=this.bone(this.hips,0,2.38);helm=this.bone(this.spine,0,3.52,.04);limbs=[-1,1].map(t=>{const i=this.bone(this.spine,t*1.08,3.2,.015),r=this.bone(i,t*1.56,3.19,.015),c=this.bone(r,t*2.02,3.19,.015),e=this.bone(c,t*2.15,3.151,.115),n=this.bone(e,t*2.277,3.14,.115),h=this.bone(this.hips,t*.54,2.14),s=this.bone(h,t*.64,1.12),f=this.bone(s,t*.715,.31);return{side:t,upper:i,elbow:r,wrist:c,thigh:h,knee:s,boot:f,knuckle:e,tips:n}});lintel=this.bone(this.root,.98,3.76);tmp=j();spin=new be;direction=new we;get ready(){return!!this.metal}load(){this.loaded||(this.loaded=!0,ge("ringbreaker",new ke).then(({scene:t})=>{const i=t.getObjectByName("Mesh_0");this.skin(i),this.metal=i.material,Qe(this.metal,this.heat)},()=>console.warn("Ringbreaker model unavailable. Using the combat stand-in.")))}skin(t){const i=t.geometry;i.computeBoundingBox();const r=i.boundingBox,c=r.getCenter(j()),e=4.65/r.getSize(j()).y;i.translate(-c.x,-r.min.y,-c.z).scale(e,e,e);const n=i.attributes.position,h=new Uint16Array(n.count*4),s=new Float32Array(n.count*4),f=l=>n.getX(l)>.514&&n.getY(l)>3.595&&!(n.getY(l)>3.77&&Math.abs(n.getZ(l))<.065&&n.getX(l)<.57);for(let l=0;l<n.count;l++){const d=Math.abs(n.getX(l)),b=n.getY(l),F=Math.abs(n.getZ(l)),M=this.limbs[+(n.getX(l)>0)],A=(W,P,V)=>{h[l*4]=this.bones.indexOf(W),h[l*4+1]=this.bones.indexOf(P),s[l*4]=1-V,s[l*4+1]=V};if(b>3.535&&d>.512&&b<3.9)A(this.spine,this.spine,0);else if(b>3.405&&d<.588)A(this.spine,this.helm,y(b,3.418,3.61)*(1-y(d,.34,.57)*(1-y(b,3.54,3.8))));else if(b>2.9&&d>1.046){const W=1.054+.165*y(F,.08,.28)+.135*y(b,3.26,3.43);d<1.46?A(this.spine,M.upper,y(d,W,1.45)*(1-y(b,3.43,3.59))):d<1.9?A(M.upper,M.elbow,y(d,1.46,1.69)):d<2.1?A(M.elbow,M.wrist,y(d,1.94,2.1)):d<2.225?A(M.wrist,M.knuckle,y(d,2.11,2.225)):A(M.knuckle,M.tips,y(d,2.225,2.34))}else if(b<2.1){const W=y(d,.115,.43)*(1-.62*y(F,.42,.67));if(b>1.34)A(this.hips,M.thigh,(1-y(b,1.47,2.1))*W);else if(b>.52){A(M.thigh,M.knee,y(1.34-b,0,.49));const P=Y(W,1,1-y(b,.48,.96));s[l*4]*=P,s[l*4+1]*=P,s[l*4+2]=1-P}else A(M.knee,M.boot,1-y(b,.23,.52))}else A(this.hips,this.spine,y(b,2.17,2.68))}const o=i.index.array,a=[],p=[],m=new Map,u=l=>[n.getX(l),n.getY(l),n.getZ(l)].join(","),g=(l,d)=>{const b=u(l),F=u(d),M=b<F?b+"|"+F:F+"|"+b;m.has(M)?m.delete(M):m.set(M,[l,d])};for(let l=0;l<o.length;l+=3){const d=o[l],b=o[l+1],F=o[l+2];Number(f(d))+Number(f(b))+Number(f(F))>=2?(a.push(d,b,F),g(d,b),g(b,F),g(F,d)):p.push(d,b,F)}const v=new Set;for(const[l,d]of m.values())v.add(u(l)),v.add(u(d));for(let l=0;l<n.count;l++)n.getX(l)<.45||n.getY(l)<3.5||!v.has(u(l))||(n.setY(l,3.595),h[l*4]=1,s[l*4]=1,s[l*4+1]=0);i.setIndex(p),i.setAttribute("skinIndex",new Me(h,4)),i.setAttribute("skinWeight",new ft(s,4));const w=new Se(i,t.material);this.root.add(w),w.frustumCulled=!1,w.bind(new ze(this.bones,this.pivots.map(l=>new $t().makeTranslation(-l.x,-l.y,-l.z))),new $t);const k=new Pt;for(const l of["position","normal","uv"])k.setAttribute(l,i.attributes[l]);k.setIndex(a);const _=new O(k,t.material);_.position.copy(this.lintel.position).negate(),this.lintel.add(_);const z=[];for(const[l,d]of m.values())z.push(n.getX(l),n.getY(l),n.getZ(l),n.getX(d),n.getY(d),n.getZ(d),.975,3.595,.01);const B=new Pt;B.setAttribute("position",new ft(z,3));const Z=[];for(let l=0;l<z.length;l+=3)Z.push(z[l]-.485,(z[l+2]+.55)*.87);B.setAttribute("uv",new ft(Z,2));const $=new Ce().load(de("detail-rock.webp"));$.colorSpace=Ae;const K=new zt({map:$,side:Fe});K.onBeforeCompile=l=>{l.uniforms.uFurnace={value:this.heat},l.fragmentShader=`uniform vec3 uFurnace;
`+l.fragmentShader.replace("#include <map_fragment>",`
        #include <map_fragment>
        vec2 st=vMapUv;
        float g=diffuseColor.g;
        float seam=abs(st.x-.48+.24*sin(st.y*8.)+.042*sin(st.y*51.)+.056*(g-.5));
        float vein=(1.-smoothstep(.0,.018,seam))+.48*(1.-smoothstep(.0,.09,seam));
        diffuseColor.rgb=(diffuseColor.rgb+.10)*vec3(.178,.137,.107)+vec3(1.,.165,.019)*vein*uFurnace.x;
        `)};const D=new O(B,K),S=D.clone();D.position.set(0,-2.38,0),this.spine.add(D),S.position.copy(_.position),this.lintel.add(S)}plant(t,i,r,c,e,n){const h=1.83-i-c,s=ht(1.829,Math.hypot(h,r)),f=-Math.atan2(r,h)-Math.acos(ht(1,(s*s+1.02**2-.81**2)/(2*s*1.02))),o=Q-Math.acos(Ut(-1,(1.02**2+.81**2-s*s)/(2*1.02*.81)));t.thigh.rotation.x=Y(f,-.08-t.side*.05-.43*n,e),t.thigh.rotation.z=t.side*(e*.096+c*.11),t.knee.rotation.x=Y(o,.14+n*.56,e),t.boot.rotation.x=Y(-f-o-c*.45,.09,e),t.boot.rotation.y=t.side*(.06+.33*e)}pose(t,i){const r=t.mode==="dead",c=t.foe??t.remains,e=t.age,n=t.clock/60,h=r?3:t.finishing?t.phase:-1,s=R=>h<R?-1:h>R||r?999:t.moving?e:0,f=s(0),o=s(1),a=s(2),p=s(3),m=t.mode==="rise"?e:999,u=t.mode==="lift"?e/Ee:t.mode==="hurl"||t.mode==="smash"?1:0,g=t.mode==="hurl"||t.mode==="smash",v=t.leaping?t.foe?.z??0:0,w=t.mode==="rest",k=(w?t.lastAttack:t.mode)==="hurl",_=t.fist,z=_||1,B=g?e/t.windup:w?1:0,Z=t.leaping?C(B,0,.21,.34):0,$=w?1-y(e,8,47):1,K=u*(t.intact?y(u,.08,.76):y(B,0,.4)),D=k?y(B,.11,.4):_?Ut(0,(B-.49)/.51)**1.8:y(B,.65,.996),S=K*(1-D),l=D*$,d=_?l:0,b=g&&!_?k?C(B,.14,.335,.65):C(B,.72,.92,1):0,F=w?C(e,0,4,20):0,M=t.breakAge,A=M<0?0:C(M,0,5,15),W=M<0?0:y(M,4,19)*(1-y(M,47,72)),P=t.mode==="hunt"?y(e,0,10)*ht(1,t.speed/2.4):0,V=t.march/1.55*Q+Q*.5,jt=ct(n*2.35),Ct=C(m,34,46,74),At=y(m,82,124),H=y(m,128,182),gt=C(m,183,208,218),Ft=C(m,217,222,242),dt=C(m,115,157,191),yt=C(f,55,64,78),qt=y(f,30,70),ce=y(o,22,43),tt=C(o,0,14,24)-C(o,20,33,45)*1.24+C(o,39,50,62)*.78,ot=C(o,25,51,77),I=y(o,47,78),vt=C(o,76,80,89),X=C(a,30,36,53),nt=C(p,23,26,38),Bt=y(p,23,58),Ot=(1-Bt)*(1-.32*I),Vt=h>=0?1-I:0,E=jt*Ot,et=ht(1,(t.foe?.flash??0)*8),Ht=Y(.045+.045*P*Math.abs(te(V))+.32*(1-H)+.17*Ft+.13*S+.39*Z+.49*W+l*(k?.24:.56)+.19*Vt+.14*yt+.39*ot+.015*E,1.224,d),he=4.63-2.95*y(m,5,39)-1.68*At;this.root.position.set(c.x,v,c.y),this.root.rotation.y=t.face,this.hips.position.set(-.128*gt+P*.06*ct(V),-Ht*(1-I)-he+.69*I+.084*vt+.065*X,-.13*(1-H)+.15*l+.173*d),this.hips.rotation.set(-Q*.5*I+.035*vt,.35*tt,-.04*P*ct(V)+.05*gt-.06*ot,"YXZ");const le=Y(.047*(1-I)+.017*E+.45*(1-H)+.13*Ct-.24*dt+.14*Ft-.17*S+.29*Z+.41*W-.19*A+l*(k?.45:.91)+.065*F+.24*Vt+.18*yt+.18*ot-.092*X-.07*et,1.236,d),Lt=Y(z*(.31*S-.52*l+.18*A-.13*W)+.105*P*ct(V)+.5*tt-.17*(1-At)+.066*E,-1.148*z,d);this.spine.rotation.set(le,Lt,Y(-.15*(1-At)-.075*Ct+z*(.07*S-.123*l)-.18*tt-.06*et,-.398*z,d),"YXZ"),this.helm.rotation.set(.067*(1-I)+.27*(1-y(m,62,90))-.23*dt-.21*S+.125*l-.064*jt*Ot-.2*qt*(1-I)-.24*X+.14*y(a,30,51)-.32*nt-.14*et,-.64*Lt+.12*E-.8*tt-.28*X+.31*Bt,.16*tt+.114*X-.18*y(a,30,52)-.21*nt,"YXZ");for(const R of this.limbs){const{side:U,upper:at,elbow:fe,wrist:pe}=R,N=U>0,Tt=U*ct(V)*P,me=P*Ut(0,U*te(V)),st=U===z,ue=_&&!t.leaping&&g?st?C(B,.07,.22,.38):C(B,.32,.48,.64):0;this.plant(R,Ht,.53*Tt+(N?.27*gt:0)-U*z*(.34*l+.26*v)+(st?.34*d:0),.21*me+(N?.49*gt:0)+(st?.26:.44)*v+.13*ue,I,N?nt:.8*X+vt);let L=.14-.38*Tt+E*.04,G=.28+.032*E,T=.33+.075*E;if(st){const Wt=C(m,5,36,46);L+=1.45*Wt+.75*(1-H)+2.96*S+.98*b+.21*l-.11*F,G+=.2*Wt-.135*(1-H)+.63*S-.15*l,T+=.34*Wt-.21*(1-H)+.2*S-.23*b-.23*l,L=Y(L,1.418,d),G=Y(G,.088,d),T=Y(T,.173,d)}else L+=.48*(1-H)+.76*S-1.09*l,G+=.5*(1-H)+.36*(S+l),T+=.44*(1-H)+.28*S-.21*l;G+=.61*dt,G+=.36*A,L+=.3*W,T+=st?.47*W:-.15*W;const Rt=N?qt*(1-ce):y(o,0,27)*(1-y(o,39,68));L+=1.76*Rt+.68*tt+(N?.91:.42)*ot,G+=.19*Rt+.47*ot,T+=.95*Rt+.22*yt,L=Y(L,(N?.013:.055)+.37*X+.235*nt,I),G=Y(G,(N?.48:.85)+.131*vt+.08*X,I),T=Y(T,(N?.17:.32)+.28*X+.12*nt,I),at.rotation.set(-L,0,-U*(Q*.5-G)),fe.rotation.set(0,-U*T,.044*U);const Et=(.55+.24*P+.26*S+.28*Ct+.23*X+.21*yt+(st?.39*d:0))*(1-.83*Bt);R.knuckle.rotation.z=-U*1.04*Et,R.tips.rotation.z=-U*1.43*Et,pe.rotation.set(.18*U*S,-U*(.14+.27*S),-U*.085)}if(this.root.updateWorldMatrix(!0,!0),this.hand.set(.19*z,0,0).applyMatrix4(this.limbs[z>0?1:0].wrist.matrixWorld),m>36&&m<106&&(this.hips.position.y+=(.168-this.hand.y)*C(m,36,46,106),this.root.updateWorldMatrix(!1,!0),this.hand.set(.19,0,0).applyMatrix4(this.limbs[1].wrist.matrixWorld)),this.foot.set(0,-.309,.27).applyMatrix4(this.limbs[1].boot.matrixWorld),this.neck.set(.088,-.005,.236).applyMatrix4(this.helm.matrixWorld),this.visor.set(.076,.29,.26).applyMatrix4(this.helm.matrixWorld),this.back.set(.4,.47,-.65).applyMatrix4(this.spine.matrixWorld),this.lintel.position.set(.98,1.38,0).applyMatrix4(this.spine.matrixWorld),this.root.worldToLocal(this.lintel.position),this.lintel.quaternion.copy(this.hips.quaternion).multiply(this.spine.quaternion),o>=22){const R=ht(1,(o-22)/38),U=y(R,0,.18),at=C(o,60,65,73);this.tmp.set(1.03+R*2.15+.09*at,3.54+2.45*R-5.62*R*R+.36*at,-.16+1.8*R),this.lintel.position.lerp(this.tmp,U),this.direction.set(Q*R,R*2.95,2*Q*R+.3*at),this.lintel.quaternion.slerp(this.spin.setFromEuler(this.direction),U)}this.lintel.updateWorldMatrix(!1,!0),this.shoulder.set(0,.1,0).applyMatrix4(this.lintel.matrixWorld);const xt=y(m,34,93)*(1-y(p,23,43))*(.64+.074*E+.33*S+.46*b+.42*Ft+.71*dt+.45*X);this.heat.set(xt*1.75,xt*(t.enraged?1.1:.51),t.enraged?1:0),t.recalling&&this.heat.set(xt*1.65+A,xt*(1.55-.63*W),-1),this.metal?.emissive.setRGB(.22+.92*et,.193+.31*et,.164+.13*et)}}const It=2*Math.PI,J=Zt.smoothstep;function kt(x){return()=>(x=Math.imul(x,1664525)+1013904223>>>0,x/4294967296)}function ts(){const t=new Uint8Array(262144),i=kt(972);for(let e=4,n=118;e<=128;e*=2,n*=.53){const h=Float32Array.from({length:e*e},i),s=256/e,f=Float32Array.from({length:s},(o,a)=>J(a,0,s));for(let o=0;o<256;o++){const a=Math.floor(o/s)*e,p=(a+e)%h.length,m=f[o%s];for(let u=0;u<256;u++){const g=Math.floor(u/s),v=(g+1)%e,w=f[u%s],k=h[a+g]*(1-w)+h[a+v]*w,_=h[p+g]*(1-w)+h[p+v]*w;t[(o*256+u)*4]+=Math.round((k*(1-m)+_*m)*n)}}}function r(e,n,h,s,f,o){for(;s>0;){const a=h+(i()-.5)*1.65,p=Math.min(s,3+Math.floor(12*i())),m=Math.min(f,s*.095);for(let u=0;u<p;u++){e+=Math.sin(a),n+=Math.cos(a);for(let g=Math.floor(n-m);g<=n+m+1;g++)for(let v=Math.floor(e-m);v<=e+m+1;v++){if(v<1||v>=255||g<1||g>=254)continue;const w=Math.round(255*J(m+.7-Math.hypot(e-v,n-g),0,1)),k=(g*256+v)*4;t[k+1]=Math.max(t[k+1],w),t[k+256*4+2]=Math.max(t[k+256*4+2],w)}}o&&i()<.31&&r(e,n,a+(i()<.5?-1:1),11+.38*s,.7,!1),s-=p,f*=.94}}for(let e=0;e<13;e++)r(128,128,(e+i()*.6)*It/13,61+i()*78,1+i()*2,!0);const c=new We(t,256,256);return c.wrapS=c.wrapT=Ue,c.magFilter=_e,c.minFilter=Ye,c.generateMipmaps=c.needsUpdate=!0,c}const es=`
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
`,ss=`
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
`,_t=384;class is{geometry=new Re;centers=new Kt(new Float32Array(_t*4),4).setUsage(ut);shapes=new Kt(new Float32Array(_t*4),4).setUsage(ut);mesh=new O(this.geometry,new Gt({uniforms:{field:{value:ts()}},transparent:!0,depthWrite:!1,vertexShader:es,fragmentShader:ss}));count=0;constructor(){this.mesh.name="Fissures and dust",this.mesh.frustumCulled=!1,this.geometry.setAttribute("position",new ft([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3)),this.geometry.setIndex([0,1,2,2,1,3]),this.geometry.setAttribute("center",this.centers),this.geometry.setAttribute("shape",this.shapes),this.geometry.instanceCount=0}put(t,i,r,c,e,n,h,s){this.count!==_t&&(this.centers.setXYZW(this.count,i,r,c,t),this.shapes.setXYZW(this.count++,e,n,h,s))}flush(){this.geometry.instanceCount=this.count,Nt(this.centers,0,this.count),Nt(this.shapes,0,this.count),this.count=0}}const ee={surge:17,uproot:4,shatter:13,collapse:10},se=256;function os(){const x=ye(115,1,.6,.8,{cuts:13,round:.28,bite:.4,steps:3}),t=x.getAttribute("position");for(let i=0;i<t.count;i++){const r=t.getX(i),c=t.getY(i),e=t.getZ(i);t.setXYZ(i,r+e*.18,c*(.79-.64*r)+e*.19,e*(.78-r*.58))}return x.computeVertexNormals(),x}class ns{root=new pt;sheets=new is;stones=new Dt(os(),St(new mt({roughness:.87,vertexColors:!0}),{map:"rock",span:1.25,relief:.32,own:!0,settles:!1}),se);chip=new ne;tint=new Be;events=[];last;motion="";tick=-1;clock=-1;quiet=!1;fallen=0;stride=0;dynamicUntil=0;constructor(){this.stones.name="Shattered sarsens",this.stones.frustumCulled=!1,this.stones.receiveShadow=!0,this.stones.instanceMatrix.setUsage(ut),this.stones.setColorAt(0,this.tint),this.stones.instanceColor.setUsage(ut),this.stones.count=0,this.root.add(this.stones,this.sheets.mesh)}sync(t,i,r,c,e,n){if((this.last!==t||t.clock<this.clock)&&(this.last=t,this.motion="",this.stride=this.dynamicUntil=0,this.events.length=this.stones.count=this.sheets.geometry.instanceCount=this.fallen=0,this.tick=this.clock=-1),this.root.visible=t.mode!=="sleep",!this.root.visible)return;const h=t.finishing?String(t.phase)+t.moving:t.mode;if(this.motion!==h||this.tick>t.age)this.tick=-1;else if(this.clock===t.clock&&this.tick===t.age&&this.quiet===c)return;const s=a=>this.tick<a&&t.age>=a,f=(a,p,m,u,g,v=0)=>{const w=t.clock-(t.age-g),k=Math.floor(p*4261+m*17389)+w*541;this.dynamicUntil=w+180,this.events.push({kind:a,x:p,y:v,z:m,birth:w,power:u,seed:k})};if(t.mode==="rise"&&t.foe){const a=t.foe;s(6)&&f("pit",a.x,a.y,1.18,6),s(46)&&f("step",e.x,e.z,.93,46),s(118)&&f("surge",a.x,a.y,1.22,118),s(218)&&f("step",n.x,n.z,1.08,218)}const o=Math.floor(t.march/1.55);if(o>this.stride&&t.foe&&t.mode==="hunt"){const a=o%2?-.69:.69,p=Math.cos(t.face),m=Math.sin(t.face);f("land",t.foe.x+a*p+.56*m,t.foe.y-a*m+.56*p,t.enraged?.47:.34,t.age)}if(this.stride=o,t.mode==="lift"&&t.intact&&s(16)&&f("uproot",t.intact.x,t.intact.y,.66,16),this.fallen<t.fallen.length)for(;this.fallen<t.fallen.length;){const a=t.fallen[this.fallen++];f("shatter",a.x,a.y,t.lastAttack==="smash"?1.19:1,0)}else t.mode==="rest"&&s(0)&&f("step",t.aim.x,t.aim.y,1.15,0);if(t.guardBroken&&s(t.age-t.breakAge)&&f("shoulder",r.x,r.z,.53,t.age-t.breakAge,r.y),t.finishing&&t.moving&&(t.phase===0&&s(1)&&f("land",t.start.x,t.start.y,.46,1),t.phase===1&&s(22)&&f("shoulder",r.x,r.z,.8,22,r.y),t.phase===1&&s(60)&&f("land",r.x,r.z,.68,60),t.phase===1&&s(76)&&f("collapse",t.remains.x-2.4*Math.sin(t.face),t.remains.y-2.4*Math.cos(t.face),1.26,76),t.phase===3&&s(91))){const a=t.landing();f("land",a.x,a.y,.42,91)}if(t.mode==="dead"&&s(0)&&(this.dynamicUntil=t.clock-t.age+236),this.motion=h,this.tick=t.age,!(this.clock>=this.dynamicUntil)){this.clock=t.clock,this.quiet=c,this.stones.count=0;for(let a=this.events.length-1;a>=0;a--){const p=this.events[a],m=(t.clock-p.birth)/60;if(m>=3&&!ee[p.kind]&&p.kind!=="pit"){this.events.splice(a,1);continue}if(p.kind==="shoulder"||p.kind==="land"||p.kind==="surge")continue;const u=2.62*p.power*(p.kind==="step"?1-J(m,1.4,3):1);this.sheets.put(0,p.x,.003,p.z,u,u*.89,p.seed%127*.07,c?1:Math.min(m,1))}for(const a of this.events)this.fragments(a,(t.clock-a.birth)/60);for(const a of this.events){const p=(t.clock-a.birth)/60;p<2.5&&this.cloud(a,p)}t.mode==="dead"&&t.age>=69&&t.age<236&&this.ash(t),this.sheets.flush(),oe(this.stones)}}fragments(t,i){const{kind:r,power:c}=t,e=ee[r]??0,n=e+(i<2.5?Math.round((this.quiet?8:r==="pit"||r==="land"?11:36)*c):0);if(!n)return;const h=kt(t.seed),s=r==="shoulder",f=r==="surge",o=r==="shatter",a=this.chip;for(let p=0;p<n&&this.stones.count<se;p++){const m=p<e,u=p*2.39996+h()*.7+t.seed,g=.58+h()*.43,v=c*(m?o?.32+h()*.74:.23+h()*.4:.042+h()**3*.17),w=c*(f?.68+h()*.37:h()*(o?.31:.48)),k=h(),_=m?.7+k*1.3:1.35+k*3.6,z=(m?1.45+h()*2.05:1.7+h()*(f?6.4:4.65))*Math.sqrt(c),B=m?.18:.28,Z=Math.max(0,i-h()*.09),$=(z+Math.sqrt(z*z+32*t.y))/16,K=(16*$-z)*B,D=Math.min(Z,$),S=Math.min(Z-D,K/8),l=Math.max(0,t.y+D*(z-D*8)+S*(K-8*S)),d=w+_*(D+.45*S),b=v*(m?1:1-J(Z,1.42,2.33)),F=(D+S*.33)*(m?4:17),M=t.x+Math.cos(u)*d,A=t.z+Math.sin(u)*d;a.position.set(M,l+.11*b,A),a.scale.set(b,b*(.25+.49*h()),b*g),a.rotation.set(h()*1.33+F,u,F*1.34+h()*2.2);const W=s||o||f;this.tint.setHex(W?p%6===0?7497038:11577746:8546642).multiplyScalar(.52+h()*.82),!(b<=.001||Z<=.001)&&(a.updateMatrix(),this.stones.setColorAt(this.stones.count,this.tint),this.stones.setMatrixAt(this.stones.count++,a.matrix),b>.14&&l<.9&&this.sheets.put(-1,M,.011,A,b*.91,b*.75,u,.69*(1-l)))}}ash(t){const i=kt(813),r=Math.sin(t.face),c=Math.cos(t.face),e=this.quiet?6:13;for(let n=0;n<(this.quiet?e:e+56);n++){const h=n<e,s=(t.age-69)/60-i()*.95,f=s/(1.13+i()*.59),o=1.4+i()*2.57+.14*s,a=(i()-.5)*1.87+.22*s+.17*Math.sin(n+s*3.1),p=t.remains.x+a*c-o*r,m=t.remains.y-a*r-o*c,u=.37+s*(.35+i()*(h?.49:1.12)),g=h?(.58+i()*.45)*(.49+s*.54):.036+i()*.026;f<=0||f>=1||(h?this.sheets.put(3,p,u,m,g,g*1.12,n+s*.37,f):this.sheets.put(2,p,u,m,g,g*1.3,n+s,J(f,0,.2)*(1-J(f,.25,1))))}}cloud(t,i){const{kind:r,power:c}=t,e=kt(t.seed+199),n=r==="shoulder",h=r==="collapse"||r==="shatter"||r==="step",s=r==="pit"||r==="land",f=Math.round((this.quiet?5:n?9:s?7:16)*c);for(let o=0;o<f;o++){const a=It*(o+e())/f,p=e()*5+(o%2?i:-i)*.59,m=Math.max(0,i-e()*.13),u=m/((1.2+e()*1.1)*(n?.57:1)),g=1-Math.exp(-4.3*m),v=h?2.48:n?.94:1.45,w=c*((n?.03:.5)+(.26+e()*.74)*g*v),k=c*(.39+.66*e())*(.21+.71*g+.64*m),_=t.x+Math.cos(a)*w+.24*m,z=t.z+Math.sin(a)*w-.12*m,B=t.y+.09+m*(.07+e()*(h?.33:.83));u>0&&u<1&&this.sheets.put(1,_,B,z,k,k*.87,p,u)}if(!(this.quiet||s||i>1||r==="uproot"))for(let o=0;o<(n?36:17);o++){const a=Math.max(0,i-e()*.11),p=e()*It,m=c*(n?.08:.36)+a*(1.5+e()*4),u=t.y+.16+a*(1.9+e()*4.8-a*8),g=1-J(a,.06,.42+e()*.48),v=.015+e()*.036;g>0&&u>0&&a>0&&this.sheets.put(2,t.x+Math.sin(p)*m,u,t.z+Math.cos(p)*m,v,v*(1+4*g),-Math.sin(p)*.79,g)}}}class as{root=new pt;dust=new Pt;skylineStones;edges=[0];order;sector=-1;sky=new Gt({side:Pe,depthWrite:!1,uniforms:{mist:{value:ve("soil")},clock:{value:0}},vertexShader:`varying vec3 eye;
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
    }`});constructor(){const t=new O(new De(90,90),St(new mt({color:4274478,roughness:.86,metalness:.08}),{map:"gravel",span:2.1,relief:1.23,settles:!1}));t.rotation.x=-Math.PI*.5,t.receiveShadow=!0;const i=new O(new Ie(49,32,14),this.sky),r=[];for(let s=0;s<12;s++){const f=r.length,o=s*Math.PI/6+.19,a=10.4+Math.cos(s*13)*.84,p=5.34+Math.sin(7*s)*.67;for(const u of[-1,1]){const v=s%4!==1||u===1?p:p*.54;r.push(Yt(523+s*2+u,1.55,v,1.46,{round:.17,steps:9}).rotateZ(.04*u).translate(u*1.38,v*.48,a).rotateY(o))}s%4!==1&&r.push(Yt(927+s,4.54,.9,1.67,{round:.1,steps:10}).rotateZ(.028*Math.sin(s)).translate(0,p+.25,a).rotateY(o));let m=this.edges[s];for(let u=f;u<r.length;u++)m+=r[u].index.count;this.edges.push(m)}this.skylineStones=Xe(r);const c=this.skylineStones.index;this.order=c.array.slice(),c.setUsage(ut);const e=new O(this.skylineStones,St(new mt({color:5592403,roughness:.96,vertexColors:!0}),{map:"rock",span:2.55,relief:1.34}));for(const s of r)s.dispose();const n=[];for(let s=0;s<350;s++)n.push(Math.sin(s*179)*7,s*47%379*.017,Math.cos(s*2.7)*7);this.dust.setAttribute("position",new ft(n,3));const h=new Ze(this.dust,new Ge({color:16371070,size:.014,transparent:!0,opacity:.59,depthWrite:!1,blending:ae}));this.root.add(t,i,e,h),this.root.visible=!1}openSightline(t,i){const r=(Math.round((Math.atan2(t,i)-.19)*6/Math.PI)+12)%12;if(r===this.sector)return;this.sector=r;const c=this.skylineStones.index,e=(r+3)%12,n=this.edges[e],h=this.edges[Math.min(12,e+7)];c.array.set(this.order.subarray(n,h));const s=this.edges[Math.max(0,e+7-12)];s&&c.array.set(this.order.subarray(0,s),h-n);const f=h-n+s;c.clearUpdateRanges(),c.addUpdateRange(0,f),c.needsUpdate=!0,this.skylineStones.setDrawRange(0,f)}sync(t,i,r,c){this.openSightline(c.x-t,c.z-i),this.root.position.set(t,0,i),this.sky.uniforms.clock.value=r/60;const e=this.root.children[3];e.rotation.y=r*84e-5,e.position.y=Math.sin(r*.009)*.6}}function rs(){const x=new re(.5,1,96,3),t=x.index.array,i=t.length/3;return x.setIndex([...t.slice(0,i),...t.slice(2*i)]),x}class cs{mark=new je;guide=new Xt;mesh=new O(rs(),new Gt({uniforms:{mark:{value:this.mark},guide:{value:this.guide}},transparent:!0,depthWrite:!1,toneMapped:!1,vertexShader:`
        uniform vec4 mark;
        uniform vec3 guide;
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
        uniform vec3 guide;
        varying vec2 at;
        varying float secondary;
        void main() {
          float r = length(at);
          float px = max(.01, fwidth(r));
          float edge = r - mark.x;
          vec3 amber = vec3(1.,.51,.072);
          vec3 white = vec3(1.,.91,.54);
          vec4 ink;
          if (secondary > .5) {
            float arc = r - guide.x;
            if (mark.z >= 0.) {
              // Cyan arrowheads face the centre before the throw lands.
              vec2 dir = abs(at / max(.001, r));
              float u = min(dir.x,dir.y);
              float flank = min(u,abs(.5 * max(dir.x,dir.y) - .8660254 * u)) * r;
              float tip = abs(arc + .34 - flank * 1.18);
              float tick = (1. - smoothstep(.042,.042 + px,tip)) *
                (1. - smoothstep(.19,.28,flank));
              float rim = 1. - smoothstep(.027,.027 + px,abs(arc));
              ink = vec4(vec3(.16,.76,1.),max(tick,.64*rim));
            } else {
              float rim = 1. - smoothstep(.024,.024 + px,abs(arc));
              ink = vec4(vec3(.19,1.,.53), .82 * rim + .15 * (1. - abs(arc) / guide.y));
            }
          } else if (mark.z < 0.) {
            if (guide.z > .5) {
              amber = vec3(.13,.63,1.);
              white = vec3(.78,1.,1.);
            }
            float k = abs(edge) / (mark.y - mark.x);
            float ridge = 1. - smoothstep(.07,.32,k);
            float fringe = smoothstep(.64,.99,k);
            ink = vec4(mix(mix(amber, white, ridge), vec3(.07,.025,.004), fringe),
              mark.w * (.35 + .62 * ridge + .23 * fringe));
          } else {
            // Fixed dark outline and copper rim distinguish the actual
            // footprint from the pale countdown moving in towards the centre.
            float rim = abs(edge + .043);
            float stroke = 1. - smoothstep(.036,.036 + px,rim);
            float outline = 1. - smoothstep(.036 + px,.036 + 2. * px,rim);
            float timer = abs(r - mark.x * mark.z);
            float tick = 1. - smoothstep(.02,.02 + px,timer);
            // Six amber teeth point out of the crater if an aftershock is
            // coming. Keep their direction distinct from the shrinking timer.
            vec2 dir = abs(at / max(.001, r));
            float flank = min(dir.x, abs(.5 * dir.x - .8660254 * dir.y)) * r;
            float tooth = abs(edge - .4 + .84 * flank);
            float echo = (1. - smoothstep(.033,.033 + px,tooth)) *
              (1. - smoothstep(.17,.24,flank)) * mark.w;
            vec3 copper = mix(vec3(.032,.009,.005), vec3(1.,.26,.051), stroke);
            float wash = (.085 + .17 * (1. - mark.z)) * (1. - step(0.,edge));
            vec3 hue = mix(vec3(.56,.054,.009), copper, outline);
            ink = vec4(mix(mix(hue, white, tick), amber, echo),
              max(max(wash, .95 * outline), max(.9 * tick,.95 * echo)));
          }
          gl_FragColor = ink;
          #include <colorspace_fragment>
        }`}));constructor(){this.mesh.name="Ringbreaker · fault line",this.mesh.rotation.x=-Math.PI/2,this.mesh.renderOrder=4,this.mesh.visible=!1}sync(t){const i=t.mode==="hurl"||t.mode==="smash",r=t.wave;if(this.mesh.visible=i||!!r||t.mode==="rest"&&t.aftershock&&t.age<11,!this.mesh.visible)return;const c=i?t.radius:r||t.waveOrigin,e=i?t.aftershock?Jt+.2:.16:Jt,n=i?Number(t.aftershock&&!t.recalling):r?1:.34+.66*t.age/11;this.mark.set(c,c+e,i?1-t.age/t.windup:-1,n);const h=i&&t.recalling?t.waveOrigin:t.captureRadius;this.guide.set(h,h?i?.46:.15:0,Number(t.recalling)),this.mesh.position.set(t.aim.x,.115,t.aim.y),this.mesh.scale.setScalar(Math.max(c+e,h+this.guide.y))}}const{smoothstep:lt}=Zt,{cos:it,sin:q,PI:Mt}=Math,bt=(x=0,t=0,i=0)=>new Xt(x,t,i);function wt(x,t,i,r,c,e=!1){const n=St(new mt({color:c,roughness:.83,vertexColors:!0}),{map:e?"rock":"slab",span:1.6,own:!0,relief:e?.53:.84,settles:e});if(e){const s=n.onBeforeCompile,f=n.customProgramCacheKey();n.customProgramCacheKey=()=>f+"-sarsen",n.onBeforeCompile=(o,a)=>{s.call(n,o,a),o.fragmentShader=o.fragmentShader.replace("#include <emissivemap_fragment>",`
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
      `)}}const h=new O(Yt(813+x,t,i,r,{cuts:e?14:7,steps:e?13:7,round:e?.21:.045,bite:e?.17:.09}),n);return h.castShadow=h.receiveShadow=!0,h}function ie(x,t,i,r=1){const c=new O(new re(x,t,96),new zt({color:i,transparent:!0,opacity:r,depthWrite:!1,toneMapped:!1}));return c.rotation.x=-Mt/2,c}function hs(){const x=document.createElement("canvas");x.width=x.height=128;const t=x.getContext("2d"),i=t.createRadialGradient(64,64,0,64,64,64);return i.addColorStop(0,"#fff"),i.addColorStop(.12,"#ffecb3bb"),i.addColorStop(.45,"#ff792832"),i.addColorStop(1,"#ff593000"),t.fillStyle=i,t.fillRect(0,0,128,128),new He(new Le({map:new Te(x),blending:ae,transparent:!0,depthWrite:!1,toneMapped:!1}))}class ys{constructor(t,i=!1,r=new Ke){this.scene=t,this.rehearsal=i,this.cue=r,t.add(this.root),this.root.visible=!1,this.root.add(this.body.root,this.step,...this.stones,this.mark.mesh,this.shadow,this.mist,this.spray,this.sparks,this.fire,this.cold),this.spray.frustumCulled=this.sparks.frustumCulled=!1;const c=new O(new qe(3.21,.087,3.76),new zt({color:525829}));this.step.add(c,...this.leaves,this.seal),this.seal.position.y=.33;for(let e=0;e<9;e++){const n=wt(81+e,2.95-e*.109,.135,.38,9931128);n.position.set(0,.238-e*.029,1.57-e*.37),n.material.color.multiplyScalar((1-e*.11)**2),this.step.add(n)}}scene;rehearsal;cue;root=new pt;body=new Je;fx;stage;lens=new Ne;stones=Array.from({length:6},(t,i)=>wt(i,1.05,3.05,.86,7695709,!0));release=bt();ray=bt();offset=bt();flight;step=new pt;leaves=[wt(45,1.68,.22,3.8,5589303),wt(52,1.68,.22,3.8,5589303)];seal=ie(1.64,1.68,16746560);mark=new cs;shadow=ie(0,1.12,722949,.55);mist=hs();fire=new Qt(16749891,0,7);cold=new Qt(10149375,0,9);spray=new Dt(new Oe(.029,0),new mt({color:6685700,roughness:.14}),110);sparks=new Dt(new Ve(.016),new zt({color:16764028,toneMapped:!1}),48);chip=new ne;requested=!1;contact=bt();impact=-1e3;lastHit=-1;previous;get inShot(){return this.lens.weight>.1}get staged(){return this.root.visible&&!!this.stage?.root.visible}get ready(){return this.body.ready}prepare(){this.requested||(this.requested=!0,this.body.load(),this.fx=new ns,this.stage=new as,this.root.add(this.fx.root,this.stage.root))}takePress(){return this.cue.takePress()}sync(t,i,r,c,e,n,h,s,f=!0){const o=t?.guardian,a=!!t&&!!o&&t.phase===1;if(this.root.visible=a,this.cue.sync(t,h,s),!a){this.lens.clear();return}this.previous!==o&&(this.lastHit=-1,this.impact=-1e3,this.previous=o,this.flight=void 0),this.prepare(),i.ringReady=this.ready;const p=t.objectives[3];this.step.visible=t.activeObjective===p,this.step.position.set(p.x,0,p.y);const m=o.mode==="sleep"?0:o.mode==="rise"?lt(o.age,20,105):1;this.leaves.forEach((w,k)=>w.position.set((k?1:-1)*(.84+m*1.72),.43-.42*m,0)),this.seal.material.color.setHex(o.mode==="dead"?7471051:15893831),this.seal.visible=!o.foe;const u=o.mode==="dead",g=!!o.foe||u&&o.age<190;this.body.root.visible=this.shadow.visible=g&&this.ready,this.fire.intensity=this.cold.intensity=0,this.mist.visible=!1,this.spray.count=this.sparks.count=0;let v;if(g){this.body.pose(o,t),u&&(this.body.root.position.y-=lt(o.age,75,190)*2.65);const w=o.foe??o.remains;this.shadow.position.set(w.x,.037,w.y),this.shadow.material.opacity=u?.5*(1-lt(o.age,75,156)):.5,o.finishing&&(v=i.finishPose(o,this.body)),this.light(o,v,n,e)}if(this.lens.frame(this.scene,r,o,this.body,v,e,f),this.stage.root.visible=this.rehearsal||this.ready&&this.lens.weight>.6,this.staged){const w=o.foe??o.remains,k=Math.hypot(w.x-p.x,w.y-p.y)<4?p:w;this.stage.sync(k.x,k.y,o.clock,r.position)}this.fx.sync(o,t,this.body.shoulder,e,this.body.hand,this.body.foot),this.arena(o,r)}arena(t,i){const r=t.mode==="hurl",c=r||t.mode==="smash";this.mark.sync(t);const e=this.ray.subVectors(i.position,this.lens.target),n=e.length();e.normalize();for(let h=0;h<this.stones.length;h++){const s=this.stones[h],f=t.stones[h];if(s.visible=!!f&&!t.fallen[h],!!s.visible){if(s.position.set(f.x,1.48,f.y),s.rotation.set(.03,h+.12,-.024,"YXZ"),s.material.emissive.setHex(0),f===t.intact&&(c||t.mode==="lift")){const o=this.body.hand,a=t.stoneLift;c||(this.flight=void 0);const p=c?1:lt(t.age,0,18);s.material.emissive.setRGB(.39*p,.114*p,.015*p);const m=.12*p*(1-a)**3,u=h+.12,g=Math.atan2(o.x-f.x,o.z-f.y)-u,v=m*it(g),w=-m*q(g);if(s.position.x+=1.48*(v*q(u)-w*it(u)),s.position.z+=1.48*(v*it(u)+w*q(u)),s.position.lerp(o,a),s.position.y+=q(a*Mt)*2.22,s.rotation.set(.03+v-a*.54,u+a*Mt,-.024+w+a*.28,"YXZ"),c){const k=t.stoneFlight;(!k||this.flight!==t)&&(this.release.copy(o),this.flight=t),k>0&&(s.position.copy(this.release).lerp(this.offset.set(t.aim.x,.43,t.aim.y),k),s.position.y+=4*k*(1-k)*(r?2.45:.1),s.rotation.x-=k*(r?Mt*2.35:1.1),s.rotation.y+=k*1.03)}}if(this.inShot){const o=this.offset.subVectors(s.position,this.lens.target),a=o.dot(e);a>-.5&&a<n+2.9&&o.addScaledVector(e,-a).length()<3.7&&(s.visible=!1)}else if(this.rehearsal&&!(c&&f===t.intact)&&s.position.z>i.position.z-4.9&&!(t.mode==="lift"&&f===t.intact))s.visible=!1;else if(this.previous?.foe&&f!==t.intact){const o=this.previous.foe;Math.abs(s.position.x-o.x)<1.07&&s.position.z>o.y&&s.position.z<o.y+2.6&&(s.visible=!1)}}}}light(t,i,r,c){const e=this.body,n=t.face,h=t.foe??t.remains,s=t.cinematic,f=it(n),o=q(n),a=i&&t.phase>1?-2.56:0;if(this.cold.position.set(h.x-2.55*f+(a-1.6)*o,5,h.y+2.55*o+(a-1.6)*f),this.cold.intensity=s?52:16,this.fire.position.set(h.x+2.44*f+(a+1.86)*o,i&&t.phase>1?2:3.47,h.y-2.44*o+(a+1.86)*f),this.fire.intensity=s?22:13,t.mode==="rise"){const g=rt(t.age,46,.065)+rt(t.age,118,.05)+rt(t.age,218,.08);this.fire.position.y=1.28+2.13*lt(t.age,110,193),this.fire.intensity+=(c?12:37)*g}if(t.mode==="lift"&&(this.fire.position.copy(e.hand).y+=.74),t.mode==="rest"&&(this.fire.position.set(t.aim.x,1.3,t.aim.y),this.fire.intensity=42*rt(t.age,0,.085)),!i)return;t.phase===0&&(this.fire.position.y=5.6);const p=t.phase,m=$e[p];t.moving&&t.age>=m&&this.lastHit!==p&&(this.lastHit=p,this.impact=t.clock-t.age+m,this.contact.copy(p===1?e.shoulder:p===3?e.visor:e.neck));const u=t.clock-this.impact;if(this.lastHit>0&&u<70){const g=this.lastHit===3;if(u<15){this.mist.visible=!0,this.mist.position.copy(g?i.muzzle:this.contact);const v=rt(u,0,.27);this.mist.scale.setScalar((g?2.54:1.23)*v),this.fire.position.copy(this.mist.position).y+=.12,this.fire.intensity=(c?6:g?38:9)*v}this.burst(u,r,n)}}burst(t,i,r){const c=this.chip;for(let e=0;e<2;e++){const n=e===0,h=n?this.sparks:this.spray,s=n?48:this.lastHit===1?0:Math.min(110,Math.floor(i*72));for(let f=0;f<s;f++){const o=(t-f%6-(n?0:f%3*9))/60;if(o<0||o>(n?.39:.89))continue;const a=r+(n?f*4.86:.82+q(193*f)*.74),p=n?4+q(f)*3:1.45+it(7*f)*1.13,m=n?2.4+q(f*41)*3:3.76+q(f*19)*1.95,u=this.contact.y+o*(m-9.2*o),g=!n&&u<.07;c.position.set(this.contact.x+q(a)*o*p,Math.max(.055,u),this.contact.z+it(a)*o*p),c.scale.set(.65,.65,g?1:1.7+p*.66).multiplyScalar(Math.max(0,1-o*(n?2.56:.87))),g&&c.scale.set(1.52,.16,1.86),c.rotation.set(g?0:-Math.atan2(m-18.4*o,p),a,0,"YXZ"),c.updateMatrix(),h.setMatrixAt(h.count++,c.matrix)}oe(h)}}}export{ys as RingView};
