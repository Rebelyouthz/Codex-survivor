/**
 * The light behind a crest: slow plasma, thin rays, a ring for each strike and
 * drifting embers. Everything is a function of time inside the shaders, so a
 * frame costs two draw calls and no work or memory on the JavaScript side.
 */
export interface AuraLook {
  /** Colour closest to the medal, then the colour it fades to. */
  core: readonly [number, number, number]
  edge: readonly [number, number, number]
  embers?: number
  /** Resting strength of the plasma. */
  power?: number
}
export interface Aura {
  strike(): void
  stop(): void
}

export const auraLooks = {
  gold: { core: [1, 0.86, 0.5], edge: [0.95, 0.42, 0.08], embers: 80 },
  ember: { core: [1, 0.62, 0.42], edge: [0.78, 0.1, 0.07], embers: 60, power: 0.75 },
  teal: { core: [0.72, 1, 0.92], edge: [0.03, 0.5, 0.55], embers: 90 },
} satisfies Record<string, AuraLook>

const field = `precision highp float;
uniform vec2 middle; uniform float time, radius, power, struck; uniform vec3 core, edge;
float hash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){
  vec2 p=(gl_FragCoord.xy-middle)/radius; float d=length(p);
  if(d>4.6){gl_FragColor=vec4(0.);return;}
  // Sampling along the direction keeps the plasma seamless all the way around.
  vec2 way=p/max(d,.001);
  float slow=noise(vec3(way*1.7,d*.9-time*.35));
  float fine=noise(vec3(way*4.3+slow,d*2.1-time*.9));
  float tongue=1.02+.85*slow*slow+.42*fine*slow;
  float plasma=smoothstep(tongue,.72,d)*smoothstep(.5,.86,d)*(.55+.75*fine);
  float ray=pow(noise(vec3(way*6.5,time*.16)),3.)*exp(-d*.85)*smoothstep(.7,1.15,d)*1.5;
  float halo=exp(-d*d*.62)*.34;
  float front=1.+struck*3.4;
  float ring=exp(-pow((d-front)*(7.-struck*2.),2.))*exp(-struck*2.6);
  float flash=exp(-struck*5.)*exp(-d*.9);
  float light=(plasma+ray+halo)*power*(1.+1.2*exp(-struck*3.))+ring*1.1+flash*.8;
  vec3 tint=mix(edge,core,clamp(light*light*1.1+ring,0.,1.))*light;
  tint=1.-exp(-tint*1.35);
  gl_FragColor=vec4(tint,max(tint.r,max(tint.g,tint.b)));
}`
const sparks = `precision highp float;
attribute vec4 seed; uniform vec2 size, middle; uniform float time, radius, struck; varying float glow;
void main(){
  float age=fract(seed.x+time*(.05+.09*seed.y));
  float sway=sin(time*(.5+seed.z)+seed.w*40.)*.6+sin(time*1.3+seed.x*30.)*.25;
  vec2 home=vec2(middle.x+(seed.z*2.-1.)*size.x*.55+sway*radius*.3,-10.+age*(size.y*1.05));
  // A strike throws the nearest embers outwards before they drift on.
  vec2 off=home-middle; float near=exp(-dot(off,off)/(radius*radius*9.));
  home+=normalize(off+.001)*near*radius*1.5*exp(-struck*1.8)*(1.-exp(-struck*14.));
  glow=smoothstep(0.,.12,age)*smoothstep(1.,.55,age)*(.55+.45*sin(time*(3.+seed.w*5.)+seed.x*50.));
  gl_Position=vec4(home/size*2.-1.,0.,1.);
  gl_PointSize=max(1.5,radius*(.03+.075*seed.w*seed.w));
}`
const spark = `precision mediump float; uniform vec3 core, edge; varying float glow;
void main(){float d=length(gl_PointCoord-.5)*2.;float a=glow*pow(max(0.,1.-d),2.2);
  vec3 c=mix(edge,core,a)*a*1.7;gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`

const PIXELS = 360_000
const quiet: Aura = { strike() {}, stop() {} }

/** Light up `canvas` around the middle of `medal`. Runs until stopped or taken off the page. */
export function lightAura(canvas: HTMLCanvasElement, medal: HTMLElement, look: AuraLook): Aura {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, depth: false, powerPreference: 'low-power' })
  if (!gl) return quiet
  const build = (vertex: string, fragment: string) => {
    const program = gl.createProgram()!
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.bindAttribLocation(program, 0, 'seed')
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)
    gl.uniform3fv(gl.getUniformLocation(program, 'core'), look.core)
    gl.uniform3fv(gl.getUniformLocation(program, 'edge'), look.edge)
    const at = (name: string) => gl.getUniformLocation(program, name)
    return {
      program,
      size: at('size'),
      middle: at('middle'),
      radius: at('radius'),
      time: at('time'),
      power: at('power'),
      struck: at('struck'),
    }
  }
  const plasma = build('attribute vec4 seed;void main(){gl_Position=vec4(seed.xy,0.,1.);}', field)
  const drift = build(sparks, spark)
  const release = () => gl.getExtension('WEBGL_lose_context')?.loseContext()
  if (!plasma || !drift) {
    release()
    return quiet
  }
  const count = look.embers ?? 0
  const data = new Float32Array(12 + count * 4)
  data.set([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0])
  for (let i = 12; i < data.length; i++) data[i] = Math.random()
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let x = 0,
    y = 0,
    radius = 1
  let began = 0,
    hit = -1e6,
    stopped = false
  function measure() {
    const box = canvas.getBoundingClientRect(),
      seat = medal.getBoundingClientRect()
    if (!box.width || !box.height) return
    const scale = Math.min(1, Math.sqrt(PIXELS / (box.width * box.height)))
    const width = Math.round(box.width * scale),
      height = Math.round(box.height * scale)
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    x = (seat.left + seat.width / 2 - box.left) * scale
    y = (box.bottom - seat.top - seat.height / 2) * scale
    radius = medal.offsetWidth * 0.4 * scale
    if (still) draw(9000)
  }
  function draw(now: number) {
    const time = (now - began) / 1000,
      struck = Math.min(20, (now - hit) / 1000)
    gl!.viewport(0, 0, canvas.width, canvas.height)
    gl!.clear(gl!.COLOR_BUFFER_BIT)
    for (const pass of [plasma!, drift!]) {
      gl!.useProgram(pass.program)
      gl!.uniform2f(pass.size, canvas.width, canvas.height)
      gl!.uniform2f(pass.middle, x, y)
      gl!.uniform1f(pass.radius, radius)
      gl!.uniform1f(pass.time, time)
      gl!.uniform1f(pass.struck, struck)
      gl!.uniform1f(pass.power, (look.power ?? 1) * Math.min(1, time * 1.4))
      if (pass === plasma) gl!.drawArrays(gl!.TRIANGLES, 0, 3)
      else if (count) gl!.drawArrays(gl!.POINTS, 3, count)
    }
  }
  function stop() {
    if (stopped) return
    stopped = true
    watch.disconnect()
    release()
  }
  function turn(now: number) {
    if (stopped) return
    if (!canvas.isConnected) return stop()
    began ||= now
    if (!document.hidden && radius > 1) draw(now)
    requestAnimationFrame(turn)
  }
  const watch = new ResizeObserver(measure)
  watch.observe(canvas)
  if (!still) requestAnimationFrame(turn)
  return {
    strike() {
      hit = performance.now()
    },
    stop,
  }
}
