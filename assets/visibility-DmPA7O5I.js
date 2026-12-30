import{j as c,V as f,v as d,c as p}from"./three-c2oVjEG1.js";const r=.95;class u{hero=new c(1e3,1e3);eye=new f(0,12.45,7);grove={value:0};duel={value:new d(0,0,0,0)};trees=0;crown(o,e,n,i){if(e<=r||n<=this.hero.y)return!1;const s=(e-r)/Math.max(.1,this.eye.y-r),l=this.hero.x+(this.eye.x-this.hero.x)*s-o,h=this.hero.y+(this.eye.z-this.hero.y)*s-n;return l*l+h*h<i*i}tree(){this.trees++}settle(o){this.grove.value=p.damp(this.grove.value,this.trees>1?1:0,9,o),this.trees=0}}const t=new u;function v(a,o=!1){a.onBeforeCompile=e=>{e.uniforms.duelFocus=t.duel,e.uniforms.heroGround={value:t.hero},e.uniforms.heroVeil=o?t.grove:{value:1},e.vertexShader=`varying vec3 propWorld;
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
         if (duelFocus.w > 0.0) {
           vec3 ray = cameraPosition - duelFocus.xyz;
           float depth = max(0.01, length(ray));
           vec3 offset = propWorld - duelFocus.xyz;
           float along = clamp(dot(offset,ray) / (depth * depth), 0.0, 1.0);
           float radius = mix(3.45, 2.45, along) * duelFocus.w;
           if (dot(offset,ray) > -depth*1.35 && length(offset - ray * along) < radius) discard;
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
