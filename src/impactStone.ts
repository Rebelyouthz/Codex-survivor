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
  // Adjacent facets use the very same rim and vein vertices. Separate turns
  // on the floor, lip and apron keep the impact from looking like a sunburst.
  const pos:number[] = [], color:number[] = [], heat:number[] = [], faces:number[] = []
  function point(x:number,y:number,z:number,shade:number,ember:number,alpha=1) {
    pos.push(x,y,z)
    color.push(shade,shade*.91,shade*.82,alpha)
    heat.push(ember)
    return heat.length-1
  }
  const count = 39, step = tau/count
  const centre = point(-.023,.002,.034,.011,.13)
  for (let i=0;i<count;i++) {
    const a = i*step, r = .94+.067*noise(i)+.046*Math.sin(3*a)+.035*Math.cos(7*a)
    const cut = noise(i+17), lit = (.055+.05*Math.cos(a+.6))*(.21+1.1*noise(i*2))
    const ring = (d:number,turn:number,y:number,shade:number,ember:number,alpha=1) =>
      point(r*d*Math.cos(a+step*turn),y,r*d*Math.sin(a+step*turn),shade,ember,alpha)
    const k = ring(.19+.13*noise(i*3),.4,.005,.009+.019*noise(i+9),.022+.027*cut)
    ring(.47+.09*cut,-.24,.015,.013+.012*noise(i+8),.013+.011*noise(i+22))
    ring(.643+.069*cut,.09,.047+.089*cut,.025+lit,.003)
    ring(.731+.052*cut,.29,.031,.013+.047*noise(i+18),.001,.96)
    ring(.824+.041*cut,.03,.008,.009,0,.7)
    ring(.912+.183*cut,-.07,0,.025,0,0)
    const next = 1 + ((i+1)%count)*6
    faces.push(centre,k,next)
    for (let n=0;n<5;n++) {
      const l = k+n, b = next+n
      faces.push(l,l+1,b,b,l+1,b+1)
    }
  }

  // Shallow chunks of the broken lip, each split along a different fault.
  // Their lower faces meet the scorched verge and cast a short dark foot.
  for (let i=0;i<16;i++) {
    const t = (i+.74*noise(i+1))*tau/16, d = .66+noise(i+35)*.19
    const x = Math.cos(t)*d, z = Math.sin(t)*d
    const w = .014+.058*noise(i*4.6), c = .038+.061*noise(i*7.2)
    const rx = w*Math.cos(t), rz = w*Math.sin(t)
    const length = .59+.92*noise(i+28)
    const a = point(x+.52*rx-length*rz,.044+w*1.12,z+.52*rz+length*rx,c*1.6,.005)
    const b = point(x-.5*rx+.61*rz,.031+w*.9,z-.5*rz-.61*rx,c*.8,.003)
    const l = point(x-1.6*rz-rx,.023,z+1.6*rx-rz,.012,0)
    const r = point(x+1.35*rz-rx,.028,z-1.35*rx-rz,c,.005)
    const tip = point(x+1.5*rx,.009,z+1.5*rz,.013,0)
    faces.push(l,a,tip,tip,a,b,b,a,l,b,r,tip,l,b,r)
  }

  // Continuous, forked faults laid over the inner wall. The hot centre of
  // each strip cools into a dark seam; the outer ejecta never glows.
  for (let i=0;i<8;i++) {
    const a = i*tau/8+.42*noise(i+21)
    const run = .29+.29*noise(i+6)
    const s = Math.sin(a), c = Math.cos(a)
    for (let k=0;k<4;k++) {
      const d = run*.25*k
      const kink = k ? (.5-noise(5*i+k))*.137 : 0
      const width = (.026-.005*k)*(.55+.55*noise(i+k))
      const x = c*d - s*kink - .027, z = s*d + c*kink + .036
      const y = .008+.047*d*d
      const l = point(x-width*s,y,z+width*c,.01,.014)
      point(x,y+.002,z,.003,(.65+.54*noise(i*5+k))*(1-.17*k))
      point(x+width*s,y,z-width*c,.01,.014)
      if (k) for (let n=l;n<l+2;n++) faces.push(n-3,n-2,n,n,n-2,n+1)
    }
    const tip = point(c*run-.027,.027,s*run+.036,.01,.02)
    faces.push(tip-3,tip-2,tip,tip-2,tip-1,tip)

    const flank = i%2 ? 1 : -1
    const root = tip-5, b = run*.64, bend = (.057+.061*noise(i+13))*flank
    const elbow = point(c*b-s*bend,.02,s*b+c*bend,.006,.42)
    const toe = point(c*b*.89-s*bend,.02,s*b*.89+c*bend,.01,.02)
    faces.push(root,root-flank,elbow,root-flank,elbow,toe)
    if (i%3===0) {
      const end = point(c*run*.83-s*bend*1.43,.026,s*run*.83+c*bend*1.43,.01,.014)
      faces.push(elbow,toe,end)
    }
  }
  const mesh = new BufferGeometry()
  mesh.setAttribute('position',new Float32BufferAttribute(pos,3))
  mesh.setAttribute('color',new Float32BufferAttribute(color,4))
  mesh.setAttribute('seam',new Float32BufferAttribute(heat,1))
  mesh.setIndex(faces)
  mesh.computeBoundingSphere()
  return mesh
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
