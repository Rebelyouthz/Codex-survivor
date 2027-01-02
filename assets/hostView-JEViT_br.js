import{a as j}from"./instanceUpload-yyUgZf_c.js";import{F as v,c as X,d as $}from"./urns-CyzxMWeJ.js";import{c as H}from"./blakulla-nyDSs0ka.js";import{G as V,v as Z,O as E,a6 as L,F,d as y,S as M,a8 as q,a9 as K,aa as N,o as U,p as W,j as T,L as Y,i as J,e as Q,I as tt,D as R,C as P,b as ot}from"./three-D0D2PT2A.js";import"./bossFootwork-Cj7AMIDs.js";import"./nature-DmMFubGZ.js";import"./media-BFv28Zyt.js";import"./spoilsView-t3HnyMVc.js";import"./impactLight-BD0UXpfp.js";import"./goods-BY2uJc_8.js";import"./champions-D6zbdGOh.js";const x=new P(5222655),et=new P(16761950),S=Math.PI*2,A=19,_=440,z=26,O=44,B=16,m=(D,t)=>{const a=new ot(new Float32Array(D*t),t);return a.setUsage(R),a},C=`
  uniform sampler2D cells;
  uniform float clock;
  float tongues(vec2 p, float speed) {
    float a = texture2D(cells, p * .16 - vec2(0., clock * speed)).b;
    float b = texture2D(cells, p.yx * .27 + vec2(clock * speed * -1.7, .3)).b;
    return a * .62 + b * .5;
  }
  vec3 heatOf(vec3 tone, float heat) {
    // Blue has to stay blue: the deep colour first, the clear one inside it, and white only in the very heart.
    vec3 lit = mix(tone * tone * .5, tone, smoothstep(.12, .62, heat));
    return (lit + (vec3(.62, .84, 1.) - tone) * .55 * smoothstep(.72, 1.2, heat)) * smoothstep(0., .3, heat);
  }`;class ut{root=new V;clock={value:0};cards;cardAt=m(_,4);cardLook=m(_,4);cardCount=0;rings;ringAt=m(z,4);ringLook=m(z,4);ringGap=m(z,4);ringCount=0;floors;floorAt=m(O,4);floorLook=m(O,4);floorCount=0;bells;doom;doors=Array.from({length:v.doors},()=>new Z(0,0,0,0));shocks=Array.from({length:10},()=>({x:0,z:0,size:0,age:1,life:.4}));nextShock=0;burst=1;pulse=1;dummy=new E;seen=0;cells={value:null};constructor(){const t={clock:this.clock,cells:this.cells},a={uniforms:t,transparent:!0,depthWrite:!1,blending:N,blendSrc:K,blendDst:q,toneMapped:!1},c=new L;c.setAttribute("position",new F([-1,0,0,1,0,0,1,1,0,-1,1,0],3)),c.setIndex([0,1,2,0,2,3]),c.setAttribute("aAt",this.cardAt),c.setAttribute("aLook",this.cardLook),this.cards=new y(c,new M({...a,vertexShader:`
          attribute vec4 aAt, aLook;
          varying vec2 at; varying vec4 look;
          void main() {
            at = position.xy; look = aLook;
            // Half upright in the world, half upright on the screen: from this high up a standing card is only a sliver.
            vec3 up = normalize(mat3(viewMatrix) * vec3(0., 1., 0.) + vec3(0., 1.15, 0.));
            vec4 foot = viewMatrix * vec4(aAt.xyz, 1.);
            foot.xyz += (up * position.y * 1.25 + vec3(position.x * .5, 0., 0.)) * aAt.w;
            gl_Position = projectionMatrix * foot;
          }`,fragmentShader:`
          ${C}
          varying vec2 at; varying vec4 look;
          void main() {
            float y = at.y, seed = look.y * 31.;
            // Tongues: thin, tall noise that runs upwards and pulls the body apart towards the tip.
            float x = at.x + sin(y * 4.6 - clock * 6. + seed) * .16 * y;
            // The grain keeps its size, so a tall flame has more tongues instead of larger ones.
            float grain = clamp(look.w * .62, 1., 2.3);
            float a = texture2D(cells, vec2(x * .34, y * .15) * grain + vec2(seed, -clock * .31)).b;
            float b = texture2D(cells, vec2(x * .62, y * .3) * grain + vec2(-seed, -clock * .52)).b;
            float gnaw = a * .75 + b * .55;
            float slim = 1. + .5 * fract(seed * 1.7) * step(1.2, grain);
            float body = 1. - length(vec2(x * (1.05 + y * .55) * slim, (y - .2) * (y > .2 ? 1.2 : 4.6)));
            float heat = clamp(body * 2. + .12 - gnaw * (.55 + y * 1.7), 0., 1.) * look.x;
            if (heat < .015) discard;
            vec3 tone = mix(vec3(.05, .32, 1.), vec3(1., .56, .14), look.z);
            gl_FragColor = vec4(heatOf(tone, heat), 1.);
            #include <colorspace_fragment>
            float cover = smoothstep(.02, .5, heat);
            gl_FragColor = vec4(gl_FragColor.rgb * cover, cover * mix(.72, .3, look.z));
          }`}));const s=72,d=[],g=[];for(let n=0;n<=s;n++){const l=n/s*S;if(d.push(l,0,-1,l,0,1,l,0,0,l,1,0),n===s)break;const u=n*4;g.push(u,u+1,u+5,u,u+5,u+4,u+2,u+6,u+7,u+2,u+7,u+3)}const f=new L;f.setAttribute("position",new F(d,3)),f.setIndex(g),f.setAttribute("aAt",this.ringAt),f.setAttribute("aLook",this.ringLook),f.setAttribute("aGap",this.ringGap),this.rings=new y(f,new M({...a,side:U,vertexShader:`
          attribute vec4 aAt, aLook, aGap;
          varying vec3 spot; varying float far; flat varying vec4 look; flat varying vec4 gap;
          void main() {
            spot = position; look = aLook; gap = aGap; far = aAt.z;
            float r = aAt.z + position.z * aAt.w * 1.7;
            // The crest leans the way it runs.
            r += position.y * aLook.x * .22;
            vec3 p = vec3(aAt.x + cos(position.x) * r, .05 + position.y * aLook.x, aAt.y + sin(position.x) * r);
            gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
          }`,fragmentShader:`
          ${C}
          varying vec3 spot; varying float far; flat varying vec4 look; flat varying vec4 gap;
          void main() {
            float open = 1.;
            if (gap.z > 0.) {
              float turn = 6.2831853 / gap.y, off = mod(spot.x - gap.x + turn * .5, turn) - turn * .5;
              open = smoothstep(0., .28 / max(1., far), abs(off) - gap.z);
            }
            float along = spot.x * far;
            vec3 tone = mix(vec3(.05, .32, 1.), vec3(1., .56, .14), look.z);
            float heat;
            if (spot.y > 0. || abs(spot.z) < .001) {
              float gnaw = tongues(vec2(along * 2.1, spot.y * 1.7), look.z > .5 ? .1 : .5);
              heat = look.z > .5 ? (1. - spot.y) * (1. - spot.y) * (.5 + .5 * gnaw) : clamp((1. - spot.y) * 1.7 - gnaw * (.55 + spot.y), 0., 1.) * 1.35;
            } else {
              float across = 1. - abs(spot.z);
              heat = across * across * (.55 + .7 * tongues(vec2(along, spot.z * 2.), .2));
            }
            heat *= look.y * open;
            if (heat < .012) discard;
            gl_FragColor = vec4(heatOf(tone, heat * .95), 1.);
            #include <colorspace_fragment>
            float cover = smoothstep(0., .55, heat);
            gl_FragColor = vec4(gl_FragColor.rgb * cover, cover * mix(.66, .12, look.z));
          }`}));const e=new L;e.setAttribute("position",new F([-1,0,-1,1,0,-1,1,0,1,-1,0,1],3)),e.setIndex([0,2,1,0,3,2]),e.setAttribute("aAt",this.floorAt),e.setAttribute("aLook",this.floorLook),this.floors=new y(e,new M({...a,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:U,vertexShader:`
          attribute vec4 aAt, aLook;
          varying vec2 at; varying vec2 ground; flat varying vec4 look;
          void main() {
            look = aLook;
            at = vec2(position.x * (aLook.x + .3), position.z * (aLook.y + .3));
            ground = aAt.xy + aAt.zw * at.x + vec2(-aAt.w, aAt.z) * at.y;
            gl_Position = projectionMatrix * viewMatrix * vec4(ground.x, .04, ground.y, 1.);
          }`,fragmentShader:`
          ${C}
          varying vec2 at; varying vec2 ground; flat varying vec4 look;
          void main() {
            // look: half length, half width, heat, and whether it is round.
            float d = look.w > .5 ? length(at) - look.y : max(abs(at.x) - look.x, abs(at.y) - look.y);
            float inside = 1. - smoothstep(-.05, .06, d);
            float rim = exp(-abs(d + .05) * 13.);
            float boil = tongues(ground * 1.7, .12);
            float heat = (inside * (.2 + .62 * smoothstep(.34, .8, boil)) + rim * .6) * look.z;
            if (heat < .012) discard;
            gl_FragColor = vec4(heatOf(vec3(.04, .27, 1.), heat), 1.);
            #include <colorspace_fragment>
            gl_FragColor = vec4(gl_FragColor.rgb * min(1., heat * 1.6), inside * look.z * .62);
          }`})),this.doom=new y(new W(39,64).rotateX(-Math.PI/2),new M({...a,uniforms:{...t,doors:{value:this.doors},rise:{value:0},burst:{value:1},pulse:{value:1},host:{value:new T}},polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,vertexShader:"varying vec2 ground; void main() { ground = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x, .03, position.z, 1.); }",fragmentShader:`
          ${C}
          uniform vec4 doors[${v.doors}]; uniform float rise, burst, pulse; uniform vec2 host;
          varying vec2 ground;
          void main() {
            float safe = 0., glow = 0.;
            for (int i = 0; i < ${v.doors}; i++) {
              float d = length(ground - doors[i].xy) - doors[i].z;
              safe = max(safe, (1. - smoothstep(-.06, .03, d)) * doors[i].w);
              glow += (exp(-abs(d) * 9.) + (1. - smoothstep(-.4, 0., d)) * .16) * doors[i].w;
            }
            float boil = tongues(ground * 1.3, .05 + .1 * rise);
            // The fire comes up through the cracks of the floor: first in threads, at last everywhere.
            float crack = min(texture2D(cells, ground * .058 + .37).r, texture2D(cells, ground.yx * .021 + .11).r * 1.6);
            float wide = .012 + .1 * rise * rise;
            float vein = 1. - smoothstep(wide * .25, wide, crack);
            float haze = (1. - smoothstep(wide, wide * 3.4, crack)) * .3 * rise * (.4 + boil);
            float far = length(ground - host);
            float ring = exp(-pow((far - pulse * 34.) * .42, 2.)) * (1. - pulse);
            float heat = (vein * (.42 + .75 * boil) + haze) * smoothstep(.08, .5, rise) + ring * .8;
            float flash = (1. - burst) * (1. - burst);
            // The fourth: every crack splits open, and the fire eats the plates between them from their edges.
            float torn = .34 * flash + .02;
            float split = 1. - smoothstep(torn * .12, torn, crack + (boil - .5) * .1);
            float front = exp(-pow((far - burst * 46.) * .2, 2.));
            heat = mix(heat + flash * (split * 1.5 + .16 * (1. - boil)) + front * flash * .45, 0., safe);
            vec3 lit = heatOf(vec3(.04, .27, 1.), heat) + vec3(1., .66, .22) * glow * (.7 + .3 * sin(clock * 6.));
            gl_FragColor = vec4(lit, 1.);
            #include <colorspace_fragment>
            float shade = (.5 * smoothstep(0., .25, rise) + .8 * smoothstep(1., .55, burst)) * (1. - safe);
            gl_FragColor = vec4(gl_FragColor.rgb, clamp(shade, 0., .8));
          }`}));const o=new Y([[.4,.03],[.45,-.02],[.52,0],[.51,.05],[.43,.14],[.392,.25],[.4,.28],[.37,.31],[.345,.46],[.33,.62],[.315,.7],[.322,.73],[.29,.76],[.23,.81],[.11,.85],[.1,.92],[.13,.97],[.09,1.04],[0,1.06]].map(([n,l])=>new T(n,l)),18),r=o.attributes.position,i=new Float32Array(r.count*3);for(let n=0;n<r.count;n++){const l=r.getY(n),u=l<.06||Math.abs(l-.28)<.02||Math.abs(l-.73)<.02||l>.9,[p,b,w]=u?[.62,.45,.2]:[.075+.04*l,.095+.05*l,.08+.03*l];i.set([p,b,w],n*3)}o.setAttribute("color",new J(i,3));const h=new Q({vertexColors:!0,roughness:.42,metalness:.5});h.onBeforeCompile=n=>{n.fragmentShader=n.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        float edge = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.);
        totalEmissiveRadiance += vec3(.95, .62, .3) * edge * edge * edge * .55 + vec3(.05, .3, 1.) * edge * .16;`)},h.customProgramCacheKey=()=>"host-bell",this.bells=new tt(o,h,B),this.bells.instanceMatrix.setUsage(R),this.bells.castShadow=!0,this.root.name="The host’s fire";for(const[n,l]of[this.doom,this.floors,this.rings,this.cards,this.bells].entries())l.frustumCulled=!1,l.visible=!1,l!==this.bells&&(l.renderOrder=1+n),this.root.add(l)}card(t,a,c,s,d,g,f=0){if(this.cardCount===_||d<=.02)return;const e=this.cardCount++*4,o=this.cardAt.array,r=this.cardLook.array;o[e]=t,o[e+1]=a,o[e+2]=c,o[e+3]=s,r[e]=d,r[e+1]=g-Math.floor(g),r[e+2]=f,r[e+3]=s}ring(t,a,c,s,d,g,f=0,e){if(this.ringCount===z||g<=.02)return;const o=this.ringCount++*4;this.ringAt.array.set([t,a,c,s],o),this.ringLook.array.set([d,g,f,0],o),this.ringGap.array.set(e?[e.gap,e.gaps,e.open,0]:[0,1,0,0],o)}floor(t,a,c,s,d,g,f,e=0){if(this.floorCount===O||f<=.02)return;const o=this.floorCount++*4;this.floorAt.array.set([t,a,c,s],o),this.floorLook.array.set([d,g,f,e],o)}hedge(t,a,c,s,d,g,f,e,o){const r=Math.max(.52,f*.42);for(let i=d,h=0;i<=g;i+=r,h++){const n=t+c*i,l=a+s*i;if(Math.abs(n-this.heroX)>A||Math.abs(l-this.heroZ)>A*.8)continue;const u=Math.abs(Math.sin(o*12.9+h*4.7)),p=u*7.13%1;this.card(n+(u-.5)*.7,0,l+(p-.5)*.6,f*(.62+.75*p),e,u)}}heroX=0;heroZ=0;feel(t){const a=t.source;if(a==="land"||a==="knock"||a==="tap"||a==="charge"||a==="stuck"){const c=this.shocks[this.nextShock++%this.shocks.length];c.x=t.x,c.z=t.y,c.size=a==="land"?t.power*1.5:a==="charge"?1.6:3,c.age=0,c.life=a==="land"?.34:.42}(a==="tap"||a==="doom"||a==="part")&&(this.pulse=0),a==="doom"&&(this.burst=0)}draw(t,a,c){const{host:s}=t;this.clock.value=(this.clock.value+a)%500,this.burst=Math.min(1,this.burst+a*1.7),this.pulse=Math.min(1,this.pulse+a*1.35),this.cardCount=this.ringCount=this.floorCount=0,this.heroX=t.player.x,this.heroZ=t.player.y;let d=0;if(s.here&&(this.cells.value??=H()),s.here)for(const o of s.hazards)o.active&&(d=this.hazard(o,c,d));for(const o of this.shocks){if(o.age>=o.life)continue;o.age+=a;const r=Math.min(1,o.age/o.life);this.ring(o.x,o.z,.3+o.size*(1-(1-r)**2.4),.3,.75*(1-r),(1-r)*1.2)}const{doom:g}=this,f=s.counting;let e=0;if(f){const o=Math.max(0,(s.time-v.first)/(X-v.first));e=.16+.8*Math.max(0,Math.min(1,o))}for(const[o,r]of s.doors.entries()){const i=this.doors[o],h=!r.shut&&s.here?1:0;if(h&&i.w<.05&&i.set(r.x,r.y,r.r,.06),i.w+=(h-i.w)*(1-Math.exp(-a*(h?7:16))),i.w<.03){h||(i.w=0);continue}this.ring(i.x,i.y,i.z,.12,2.9*i.w,.95*i.w,1),this.ring(i.x,i.y,i.z*.7,.05,4.6*i.w,.34*i.w,1);for(let n=0;n<7;n++){const l=n/7*S+o;this.card(i.x+Math.cos(l)*i.z,0,i.y+Math.sin(l)*i.z,.55,i.w*.8,n*.37+o*.13,1)}}if(g.visible=e>0||this.burst<1||this.pulse<1&&s.here,g.visible){const o=g.material.uniforms;o.rise.value=e,o.burst.value=this.burst,o.pulse.value=this.pulse;const r=t.enemies.find(h=>h.active&&h.kind==="boss");r&&o.host.value.set(r.x,r.y);const i=Math.min(1,this.burst*9+.25)*(1-this.burst*.55);if(this.burst<.8)for(let h=0;h<150;h++){const n=h%3===0,l=Math.floor(h/3),u=l*2.399963,p=2.05*Math.sqrt(l+.6),b=h*2.1,w=n?0:.75,G=this.heroX+Math.cos(u)*p+Math.cos(b)*w,I=this.heroZ+Math.sin(u)*p+Math.sin(b)*w;this.doors.every(k=>k.w<.4||Math.hypot(G-k.x,I-k.y)>k.z+.5)&&this.card(G,0,I,(n?4.2+2.6*(l*.37%1):1.5+.9*(h*.61%1))*i,1.35*Math.min(1,(.8-this.burst)*2.4),h*.618)}}this.finish(d)}hazard(t,a,c){const s=t.age-t.warn,d=Math.max(0,Math.min(1,t.age/t.warn)),g=Math.hypot(t.x-this.heroX,t.y-this.heroZ),f=s<0?0:Math.min(1,s*9+.35)*Math.min(1,Math.max(0,t.life-s)*5);switch(t.kind){case"wave":if(s<0){a.add("disc",t.x,t.y,0,1,0,1.5,d,x,.9);for(let e=0;e<t.gaps;e++){const o=t.gap+e*S/t.gaps;a.add("arc",t.x,t.y,Math.cos(o),Math.sin(o),9,t.open*.92,d,et,.42)}}else{const e=t.from+t.speed*s;Math.abs(e-g)<A+2&&this.ring(t.x,t.y,e,t.width,1.5,1.15*Math.min(1,(t.reach-e)/6),0,t)}break;case"row":s<0?a.add("line",t.x-t.dx*t.reach,t.y-t.dy*t.reach,t.dx,t.dy,t.reach*2,t.width,d,x,.85):(this.floor(t.x,t.y,t.dx,t.dy,t.reach,t.width,f),this.hedge(t.x,t.y,t.dx,t.dy,-t.reach+.4,t.reach-.3,t.width>1?2.1:1.2,f,t.id));break;case"lane":s<0&&a.add("line",t.x,t.y,t.dx,t.dy,t.reach+.8,t.width,d,x,1);break;case"beam":{if(s<0)a.add("line",t.x,t.y,t.dx,t.dy,t.reach,t.width,d,x,.9);else{const e=$(t.speed,t.life,s),o=Math.cos(e),r=Math.sin(e),i=t.dx*o-t.dy*r,h=t.dx*r+t.dy*o,n=(t.reach-t.from)/2;this.floor(t.x+i*(t.from+n),t.y+h*(t.from+n),i,h,n,t.width,f),this.hedge(t.x,t.y,i,h,t.from+.4,t.reach,1.45,f,t.id)}break}case"bell":{if(s<0&&a.add("disc",t.x,t.y,0,1,0,t.width,d,x,1),t.damage===20||c===B||g>A+4)break;const e=-s;if(e>.62)break;const o=t.width*1.15,r=Math.max(0,e)*24;this.dummy.position.set(t.x,r,t.y),this.dummy.rotation.set(Math.sin(t.id)*.2*Math.min(1,r),t.id,Math.cos(t.id*2)*.16),this.dummy.scale.setScalar(o),this.dummy.updateMatrix(),this.bells.setMatrixAt(c++,this.dummy.matrix);break}case"pool":if(s>=0){this.floor(t.x,t.y,1,0,t.width,t.width,f,1);for(let e=0;e<6;e++){const o=e*2.4+t.id,r=t.width*.72*Math.sqrt((e+.4)/6);this.card(t.x+Math.cos(o)*r,0,t.y+Math.sin(o)*r,1.05,f*.95,e*.31+t.id*.17)}}break}return c}finish(t){const a=(c,s,d)=>{if(c.visible=s>0,c.geometry.instanceCount=s,!!s)for(const g of d)g.clearUpdateRanges(),g.addUpdateRange(0,s*4),g.needsUpdate=!0};a(this.cards,this.cardCount,[this.cardAt,this.cardLook]),a(this.rings,this.ringCount,[this.ringAt,this.ringLook,this.ringGap]),a(this.floors,this.floorCount,[this.floorAt,this.floorLook]),this.bells.visible=t>0,this.bells.count=t,j(this.bells),this.seen=this.cardCount+this.ringCount+this.floorCount+t}get load(){return this.seen}clear(){this.cardCount=this.ringCount=this.floorCount=0;for(const t of this.shocks)t.age=t.life;for(const t of this.doors)t.w=0;this.burst=this.pulse=1,this.doom.visible=!1,this.finish(0)}dispose(){this.root.traverse(t=>{t instanceof y&&(t.geometry.dispose(),t.material.dispose())})}}export{ut as HostView};
