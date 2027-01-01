import { Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three'

/** One opaque cyclorama in the existing inspection scene. It covers the actual
 * viewport even when the lens follows a socket or the player zooms out. */
export function benchBackdrop() {
  const size = new Vector2(1, 1)
  const material = new ShaderMaterial({
    uniforms: { size: { value: size }, mannequin: { value: false }, floorY: { value: .8 } },
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    vertexShader: `
      varying vec2 st;
      void main(){
        st = vec2(uv.x, 1. - uv.y);
        gl_Position = vec4(position.xy, 0., 1.);
      }`,
    fragmentShader: `
      varying vec2 st;
      uniform vec2 size;
      uniform bool mannequin;
      uniform float floorY;
      float pool(vec2 p) { return exp(-dot(p,p)); }
      void main(){
        vec2 uv = st-.5;
        vec2 p = uv * size;
        // A broad light behind the silhouette, warm key on the left,
        // cool rim on the right. All tones are linear.
        vec3 mat = vec3(.0025,.005,.009);
        mat += vec3(.067,.093,.113)*pool((uv+vec2(.02,.08))*vec2(2.6,2.1));
        mat += vec3(.048,.025,.007)*pool((uv+vec2(.26,.32))*vec2(3.2,3.8));
        mat += vec3(.009,.037,.046)*pool((uv-vec2(.28,-.09))*vec2(4.,2.8));
        vec2 foot = vec2(uv.x, st.y-floorY);
        if(mannequin) {
          mat += vec3(.031,.041,.046)*pool(foot*vec2(2.8,11.));
          mat *= 1.-.86*pool(foot*vec2(5.,46.));
        } else {
          mat *= 1.-.81*pool(foot*vec2(3.1,13.));
          // Sparse brass rule on the bench, outside the silhouette.
          float edge = (.5-abs(uv.y))*size.y;
          float tick = abs(fract(p.x/12.+.5)-.5)*12.;
          float brass = (1.-smoothstep(.0,1.1,tick))*(1.-smoothstep(3.,4.,edge))
                      + (1.-smoothstep(.0,1.,abs(edge-7.)))*.32;
          mat += vec3(.22,.136,.053)*brass;
        }
        float grain = fract(52.982 * fract(dot(floor(p),vec2(.06711,.00584))));
        gl_FragColor = vec4(mat*(.955+.09*grain),1.);
        #include <colorspace_fragment>
      }`,
  })
  const mat = new Mesh(new PlaneGeometry(2, 2), material)
  mat.frustumCulled = false
  mat.renderOrder = -1
  mat.name = 'Fitting mat'
  return {
    mat,
    frame(w: number, h: number, feet?: number) {
      size.set(w, h)
      material.uniforms.mannequin!.value = feet !== undefined
      material.uniforms.floorY!.value = feet ?? .805
    },
  }
}
