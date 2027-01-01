import * as THREE from 'three'

export function contactShadow() {
  const material = new THREE.MeshBasicMaterial({
    color: 0x020608,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  })
  // Feather circular contact shadows in the existing instanced pass, including on mobile.
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 contactUv;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ncontactUv=uv*2.-1.;')
    shader.fragmentShader =
      'varying vec2 contactUv;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        'diffuseColor.a*=1.-smoothstep(.15,1.,dot(contactUv,contactUv));\n#include <opaque_fragment>',
      )
  }
  return material
}
