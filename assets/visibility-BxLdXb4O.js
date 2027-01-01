import{j as f,V as c,v as d,c as p}from"./three-DcXDkg4l.js";const r=.95;class u{hero=new f(1e3,1e3);eye=new c(0,12.45,7);grove={value:0};duel={value:new d(0,0,0,0)};trees=0;opponent(o){const e=this.duel.value;e.w>0||(o?e.set(o.x,1.6*o.radius,o.y,-1.55*o.radius):e.w=0)}crown(o,e,n,s){if(e<=r||n<=this.hero.y)return!1;const i=(e-r)/Math.max(.1,this.eye.y-r),l=this.hero.x+(this.eye.x-this.hero.x)*i-o,h=this.hero.y+(this.eye.z-this.hero.y)*i-n;return l*l+h*h<s*s}tree(){this.trees++}settle(o){this.grove.value=p.damp(this.grove.value,this.trees>1?1:0,9,o),this.trees=0}}const t=new u;function v(a,o=!1){a.onBeforeCompile=e=>{e.uniforms.duelFocus=t.duel,e.uniforms.heroGround={value:t.hero},e.uniforms.heroVeil=o?t.grove:{value:1},e.vertexShader=`varying vec3 propWorld;
`+e.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
       vec4 prop = vec4(transformed, 1.0);
       #ifdef USE_INSTANCING
         prop = instanceMatrix * prop;
       #endif
       propWorld = (modelMatrix * prop).xyz;`),e.fragmentShader=`varying vec3 propWorld; uniform vec2 heroGround; uniform float heroVeil; uniform vec4 duelFocus;
`+e.fragmentShader.replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
       // A cutaway must never punch a hole in a tread, rail inlay or
       // landing beneath a performer. These can sit just above the water.
       if (propWorld.y > 0.045) {
         // Clear both performers from any angle, including inside the crown of a tree.
         if (duelFocus.w != 0.0) {
           vec3 ray = cameraPosition - duelFocus.xyz;
           float depth = max(0.01, length(ray));
           vec3 offset = propWorld - duelFocus.xyz;
           float front = dot(offset,ray) / depth;
           float along = clamp(front / depth, 0.0, 1.0);
           float offAxis = length(offset - ray * along);
           if (duelFocus.w > 0.0) {
             float radius = mix(3.45, 2.45, along) * duelFocus.w;
             if (front > -1.35 && offAxis < radius) discard;
           } else if (front > -.7 && propWorld.y > .22) {
             // Keep the foot of the pillar and the stone behind the body.
             // Soften the edge in screen space, with no second draw.
             float r = -duelFocus.w * max(.08, 1.0 - along);
             float veil = (1.0 - smoothstep(.62*r, r, offAxis)) * smoothstep(-.7, .18, front);
             if (fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) < veil) discard;
           }
         }
         vec3 chest = vec3(heroGround.x, ${r}, heroGround.y);
         vec3 look = cameraPosition - chest;
         float reach = length(look);
         look /= reach;
         vec3 from = propWorld - chest;
         // Metres toward the camera, first through the air and then along the ground.
         float ahead = dot(from, look);
         float before = dot(from.xz, look.xz) / max(0.1, length(look.xz));
         float hides = smoothstep(0.6, 1.0, ahead) * smoothstep(0.2, 0.55, before);
         if (hides * heroVeil > 0.0) {
           // The window keeps its size on the screen, however near the camera the thing is.
           float off = length(from - look * ahead) / max(0.1, 1.0 - ahead / reach);
           float open = 0.84 * hides * heroVeil * (1.0 - smoothstep(0.8, 1.7, off));
           if (fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584)))) < open) discard;
         }
       }`)}}export{v as c,t as s};
