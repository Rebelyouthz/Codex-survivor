import type * as THREE from 'three'

// Clip a soft-edged window only where a tree or standing stone is
// between the overhead camera and Liv. Keep its full shadow and collision.
export function cutAway(material: THREE.Material, hero: THREE.Vector2) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.heroGround = { value: hero }
    shader.vertexShader =
      'varying vec3 propWorld;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
       vec4 prop = vec4(transformed, 1.0);
       #ifdef USE_INSTANCING
         prop = instanceMatrix * prop;
       #endif
       propWorld = (modelMatrix * prop).xyz;`,
      )
    shader.fragmentShader =
      'varying vec3 propWorld; uniform vec2 heroGround;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
       vec2 ray = (cameraPosition.xz - heroGround) / max(0.1, cameraPosition.y - 0.8);
       vec2 gap = propWorld.xz - heroGround - ray * (propWorld.y - 0.8);
       float d = dot(gap, gap);
       if (propWorld.y > 0.26 && d < 4.4) {
         float noise = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))));
         if (smoothstep(1.45, 4.4, d) < noise) discard;
       }`,
      )
  }
}
