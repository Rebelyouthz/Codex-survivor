import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, IcosahedronGeometry, MeshBasicMaterial, Vector3 } from 'three'

// One static relief per shape. Each instance carries heat, opacity and ambient
// light in its existing colour slot. No per-impact textures or light sources.
export function basalt(ground: boolean) {
  const mat = new MeshBasicMaterial({
    side: DoubleSide, transparent: ground, depthWrite: !ground, vertexColors: true,
    polygonOffset: ground, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  })
  mat.forceSinglePass = true
  mat.customProgramCacheKey = () => ground ? 'impact-basin' : 'falling-basalt'
  mat.onBeforeCompile = shader => {
    // Interpolate signed distance, not edge colour. The luminous rock
    // fractures cut across facets instead of tracing the triangle mesh.
    if (!ground) {
      shader.vertexShader = 'attribute float seam; varying vec2 fracture;\n' +
        shader.vertexShader.replace('#include <color_vertex>', `
          fracture = vec2(seam, instanceColor.x);
          vColor = vec4(color.rgb * instanceColor.z, color.a);
        `)
      shader.fragmentShader = 'varying vec2 fracture;\n' +
        shader.fragmentShader.replace('#include <color_fragment>', `
          #include <color_fragment>
          float lava = 1.0 - smoothstep(.015,.133,abs(fracture.x));
          float crust = max(0.0,1.0-abs(fracture.x)*2.5);
          diffuseColor.rgb += fracture.y * (vec3(1.34,.33,.041)*lava*lava + vec3(.38,.057,.006)*crust*crust);
        `)
      return
    }
    shader.vertexShader = 'attribute float seam;\n' + shader.vertexShader.replace('#include <color_vertex>', `
      float ember = seam * instanceColor.x;
      vec3 hot = vec3(1.46, 0.26, 0.022) * ember + vec3(0.65, 0.68, 0.26) * ember * ember;
      vColor = vec4(color.rgb * instanceColor.z + hot, color.a * instanceColor.y);
    `)
  }
  return mat
}

type Point = [number, number, number, number, number, number]
function relief() {
  const pos:number[] = [], color:number[] = [], heat:number[] = []
  function tri(...points: [Point,Point,Point]) {
    for (const [x,y,z,shade,ember,opacity] of points) {
      pos.push(x,y,z)
      color.push(shade,shade*.86,shade*.74,opacity)
      heat.push(ember)
    }
  }
  function finish() {
    const mesh = new BufferGeometry()
    mesh.setAttribute('position',new Float32BufferAttribute(pos,3))
    mesh.setAttribute('color',new Float32BufferAttribute(color,4))
    mesh.setAttribute('seam',new Float32BufferAttribute(heat,1))
    mesh.computeBoundingSphere()
    return mesh
  }
  return {tri, finish}
}

const tau = Math.PI*2
const noise = (i:number) => .5+.5*Math.sin(i*37.7+Math.sin(i*2.7)*3.1)
export function impactBasin() {
  const {tri, finish} = relief()
  const strips:Point[][] = []
  // Continuous ragged rim, shadow under the raised edge, transparent ejecta.
  const count = 48
  for (let i=0;i<count;i++) {
    const a = i*tau/count, r = .941 + noise(i)*.067 + .042*Math.sin(3*a)+.026*Math.cos(7*a)
    const cut = noise(i+17), lit = (.051+.05*Math.cos(a+.6))*(.36+.84*noise(i*2))
    const p = (d:number,y:number,shade:number,heat:number,alpha=1):Point =>
      [r*d*Math.cos(a),y,r*d*Math.sin(a),shade,heat,alpha]
    strips.push([
      p(0,.002,.013,.105),p(.33+.086*cut,.006,.014,.025+.071*cut),
      p(.55+.032*cut,.018,.021,.017),p(.66+.038*cut,.045+.078*cut,.029+lit,.012),
      p(.736+.05*cut,.021,.021+.036*cut,.002,.93),p(.823+.036*cut,.009,.012,0,.68),
      p(.966+.14*cut,0,.032,0,0),
    ])
  }
  for (let i=0;i<count;i++) {
    const a=strips[i],b=strips[(i+1)%count]
    for (let n=0;n<a.length-1;n++) {
      if(n) tri(a[n],a[n+1],b[n])
      tri(b[n],a[n+1],b[n+1])
    }
    // Rubble casts short occlusion pockets along the blasted side of the rim.
    if (i%3!==0) {
      const t = (i+noise(i+1))*tau/count, d = .66+noise(i+35)*.2
      const x = Math.cos(t)*d, z = Math.sin(t)*d
      const w = .007+.043*noise(i*4.6), c = .038+.047*noise(i*7.2)
      const top:Point=[x,.044+w*2.7,z,c*1.6,.01,1]
      const l:Point=[x-w,.023,z-w,.02,0,1], r:Point=[x+w,.035,z-w*.42,c,0,1]
      const heel:Point=[x+w*.37,.026,z+w*1.4,.024,0,1]
      tri(l,top,heel)
      tri(heel,top,r)
      tri(r,top,l)
    }
    // Hairline lava veins run up the inner wall and die before the crest.
    if (i%5 !== 0) continue
    let x = 0, z = 0
    for (let k=0;k<4;k++) {
      const t = (i+noise(i+k)*2.8)*tau/count
      const d = .096 + k*(.127+.015*noise(i-k)), w = .018-.0037*k
      const y = .011+.017*(k/4)**2
      const nx = Math.cos(t)*d, nz = Math.sin(t)*d
      const e = .47+.38*noise(i*k)
      const dx=w*Math.sin(t),dz=w*Math.cos(t)
      tri([x+dx,y,z-dz,.028,e,1],[x-dx,y,z+dz,.028,e,1],[nx,y+.002,nz,.022,e*.7,1])
      x = nx; z = nz
    }
  }
  return finish()
}

export function fallingStone() {
  const {tri,finish}=relief()
  const shape = new IcosahedronGeometry(1,4)
  const src = shape.attributes.position
  const p = new Vector3()
  function rock(i:number, light:number):Point {
    const {x,y,z} = p.fromBufferAttribute(src,i)
    const crust = noise(3*x+5*y+7*z)
    const groove = .64*Math.sin(5.1*x+1.6*y+3*z)+.48*Math.sin(5.4*z-4.9*y)+.35*(crust-.5)
    const r = .887+.113*crust+.031*Math.sin(5*x+3*y)-.055*Math.max(0,1-4*Math.abs(groove))
    return [x*r,y*r,z*r,light*(.21+crust*.9),groove,1]
  }
  for (let i=0;i<src.count;i+=3) {
    const light = .012+.051*noise(i)
    tri(rock(i,light),rock(i+1,light),rock(i+2,light))
  }
  shape.dispose()
  return finish()
}

export function approachHeight(remaining: number) {
  return remaining*(8.8-1.6*remaining)
}
export function thermalState(out: Color, age: number, left: number, heat: number, daylight: number) {
  return out.setRGB(heat*Math.exp(-age*1.53), Math.min(1, left*.85), .28+.72*daylight)
}
