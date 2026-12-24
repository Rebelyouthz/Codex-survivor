import { Mesh, PlaneGeometry, ShaderMaterial, Vector4 } from 'three'

/** One opaque draw behind the turntable. The graduations stay at the edges as the lens follows a socket. */
export function benchBackdrop() {
  const panel = new Vector4(0, 0, 1, 1)
  const material = new ShaderMaterial({
    uniforms: { panel: { value: panel }, size: { value: 300 }, height: { value: 300 } },
    vertexShader: `
      varying vec4 clip;
      void main(){
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
        clip = gl_Position;
      }`,
    fragmentShader: `
      varying vec4 clip;
      uniform vec4 panel;
      uniform float size;
      uniform float height;
      float wire(float x, float r) {
        return 1. - smoothstep(r, r + max(1.,fwidth(x)),abs(x));
      }
      void main(){
        vec2 st = ((clip.xy/clip.w * vec2(.5,-.5)+.5)-panel.xy)/panel.zw;
        vec2 uv = st-.5;
        vec2 p = uv * vec2(size, height);
        vec2 cell = abs(fract(p/24.+.5)-.5)*24.;
        float grid = max(wire(cell.x,.16),wire(cell.y,.16));
        float mark = wire(cell.x,.3)*wire(cell.y,2.)+wire(cell.y,.3)*wire(cell.x,2.);
        float light = exp(-dot(uv,uv)*4.8);
        float grain = fract(52.982 * fract(dot(floor(p),vec2(.06711,.00584))));
        vec3 mat = vec3(.006,.013,.018) + vec3(.024,.068,.081)*light;
        mat += vec3(.043,.029,.009)*smoothstep(.2,.82,st.x-st.y*.58);
        mat += vec3(.04,.081,.09) * (.135*grid + .44*mark);
        mat *= .91 + .18*grain;
        vec2 shadow = (uv-vec2(.0,.24))*vec2(4.,10.);
        mat *= 1.-.75*exp(-dot(shadow,shadow));
        float edge = (.5-abs(uv.y))*height;
        float tick = wire(abs(fract(p.x/6.+.5)-.5)*6.,.15);
        float brass = .38*wire(edge-10.,.21)+ tick*(1.-smoothstep(3.,4.,edge))
          +wire(cell.x,.3)*(1.-smoothstep(6.,7.,edge));
        mat += vec3(.5,.31,.095)*brass*.68;
        if(max(abs(uv.x),abs(uv.y)) > .51) discard;
        gl_FragColor = vec4(mat,1.);
        #include <colorspace_fragment>
      }`,
  })
  const mat = new Mesh(new PlaneGeometry(32, 16), material)
  mat.position.z = -1.32
  mat.rotation.x = -0.1
  mat.name = 'Fitting mat'
  return {
    mat,
    frame(x: number, y: number, w: number, h: number, width: number, height: number) {
      panel.set(x / width, y / height, w / width, h / height)
      material.uniforms.size!.value = w
      material.uniforms.height!.value = h
      mat.visible = w > 0 && h > 0
    },
  }
}
