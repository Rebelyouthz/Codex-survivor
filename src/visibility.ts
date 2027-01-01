import * as THREE from 'three'

/** The middle of Liv. What is seen through is measured from here, not from her feet. */
const CHEST = 0.95

/**
 * What stands between the camera and Liv. One tree may hide her for a step; from the second one on
 * she shows through the crowns.
 */
export class Sight {
  readonly hero = new THREE.Vector2(1000, 1000)
  readonly eye = new THREE.Vector3(0, 12.45, 7)
  readonly grove = { value: 0 }
  // Positive w belongs to the tracking camera. A negative w stores the
  // radius of the ordinary duel sightline, in the same shader uniform.
  readonly duel = { value: new THREE.Vector4(0, 0, 0, 0) }
  private trees = 0

  /** Call after the cinematic cameras. Keep sight of the shoulders and
   * weapon without moving the lens, even on a reduced-motion device. */
  opponent(foe?: { x: number; y: number; radius: number }) {
    const target = this.duel.value
    if (target.w > 0) return
    if (foe) target.set(foe.x, 1.6 * foe.radius, foe.y, -1.55 * foe.radius)
    else target.w = 0
  }

  /** Report a tree crown. It only counts when the line from the camera to Liv passes through it. */
  crown(x: number, y: number, z: number, radius: number) {
    if (y <= CHEST || z <= this.hero.y) return false
    const rise = (y - CHEST) / Math.max(0.1, this.eye.y - CHEST)
    const dx = this.hero.x + (this.eye.x - this.hero.x) * rise - x,
      dz = this.hero.y + (this.eye.z - this.hero.y) * rise - z
    return dx * dx + dz * dz < radius * radius
  }
  /** One tree in the way, however many of its crowns are. */
  tree() {
    this.trees++
  }
  /** Close the count of this frame. The crowns fade in and out instead of blinking. */
  settle(delta: number) {
    this.grove.value = THREE.MathUtils.damp(this.grove.value, this.trees > 1 ? 1 : 0, 9, delta)
    this.trees = 0
  }
}
export const sight = new Sight()

/**
 * Open a soft window where something hides Liv, and nowhere else. A wall she stands before, or a slab
 * she stands on, stays whole: only what is on the camera's side of her and well in front of her opens.
 * Shadow and collision stay complete.
 */
export function cutAway(material: THREE.Material, tree = false) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.duelFocus = sight.duel
    shader.uniforms.heroGround = { value: sight.hero }
    shader.uniforms.heroVeil = tree ? sight.grove : { value: 1 }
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
      'varying vec3 propWorld; uniform vec2 heroGround; uniform float heroVeil; uniform vec4 duelFocus;\n' +
      shader.fragmentShader.replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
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
         vec3 chest = vec3(heroGround.x, ${CHEST}, heroGround.y);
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
       }`,
      )
  }
}
