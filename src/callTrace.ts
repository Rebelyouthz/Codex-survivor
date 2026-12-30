import { aimCall, FEATS, ghostAt, GHOSTS, playFeat, quietFeat, type FeatTools } from './feats.ts'
import { PETS, type PetBuild } from './pets.ts'

type Spot = { tick:number; x:number; y:number; radius:number; warning?:boolean }
type Arc = { tick:number; from:number; to:number }
type Trace = ReturnType<typeof plotCall>
const targets = [[0,5],[2,5.6],[-1.4,6.6],[-5,1.8],[-4,.4],[5.7,2.4],[2.5,-4],[.7,-5.7],[.3,-4.2],[-7,-4.8]]
const marks = targets.map(([x,y],id)=>({x,y,id,health:1,maxHealth:1,active:true}))

/** Rehearse one stationary call against fixed markers with no access to the
 * expedition, its random sequence, progress, training or reward events. */
export function plotCall(pet: PetBuild, angle: number) {
  const skill = PETS[pet.species].call
  const run = quietFeat()
  run.id = skill
  run.area = 1 + .03 * pet.grade
  aimCall(run,pet.form,Math.sin(angle),Math.cos(angle))
  const length = FEATS[skill].ticks
  const loops = Array.from({length:GHOSTS[skill] ?? 0},()=>new Float32Array(length*2))
  const spots: Spot[] = []
  const hits = new Set<number>()
  const arcs: Arc[] = []
  let sequence = 3
  const tools: FeatTools = {
    x:0, y:0, foes:()=>marks, random:()=>((sequence+=7)%23)/23,
    strike(x,y,radius){
      spots.push({tick:run.t,x,y,radius})
      let n = 0
      for (const point of marks) {
        if ((point.x-x)**2 + (point.y-y)**2 > radius**2) continue
        hits.add(point.id)
        n++
      }
      return n
    },
    sign(id,x,y,radius,beat){
      if (id==='deepwater' && beat===1) spots.push({tick:run.t,x,y,radius,warning:true})
    },
    hold(){}, spirit(){},
    bolt(foe,_damage,jumps) {
      // As in CombatSim.chainPower, skip visited targets and count the
      // *last* equidistant target. Markers stay put for the entire drill.
      let from = foe.id
      const visited = new Set([from])
      hits.add(from)
      for (let hop=0;hop<jumps;hop++) {
        const {x,y} = marks[from]
        let range = hop ? 4.5**2 : 25
        let to = -1
        for (const point of marks) {
          if (visited.has(point.id)) continue
          const d = (point.x-x)**2 + (point.y-y)**2
          if (d > range) continue
          range = d
          to = point.id
        }
        if (to < 0) break
        arcs.push({tick:run.t,from,to})
        hits.add(to)
        visited.add(to)
        from = to
      }
    },
  }
  const ghost = {x:0,y:0,z:0}
  for (let t=0;t<length;t++) {
    for(let i=0;i<loops.length;i++) {
      ghostAt(run,i,0,0,ghost)
      loops[i][2*t]=ghost.x
      loops[i][2*t+1]=ghost.y
    }
    playFeat(run,tools)
  }
  return {spots,loops,length,hits,arcs}
}

const turn = Math.PI * 2
export function drawTrace(ctx:CanvasRenderingContext2D, trace: Trace, time:number, facing:number, tint: string, radius:number) {
  const {spots,loops,length}=trace
  const end = time >= length
  const tick = Math.min(length-1, time)
  const circle = (x:number,y:number,r:number,color:string,w=0) => {
    ctx.beginPath()
    ctx.arc(x,y,r,0,turn)
    if(w) { ctx.lineWidth=w; ctx.strokeStyle=color; ctx.stroke() }
    else { ctx.fillStyle=color; ctx.fill() }
  }
  const width = ctx.canvas.width, centre = width/2, scale = centre / radius
  ctx.setTransform(scale,0,0,-scale,centre,centre)
  ctx.clearRect(-radius,-radius,2*radius,2*radius)
  ctx.lineWidth=.065
  ctx.strokeStyle='#4b6165'
  for(let i=0;i<8;i++){
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.lineTo((radius-1)*Math.sin(i*turn/8),(radius-1)*Math.cos(i*turn/8))
    ctx.stroke()
  }
  for(let r=4;r<radius;r+=4)circle(0,0,r,'#506669',.08)
  circle(0,0,radius-.6,'#a08457',.1)
  for(const arc of loops){
    ctx.strokeStyle=tint+(end?'78':'54')
    ctx.lineWidth=.118
    ctx.beginPath()
    const first=end?0:Math.max(0,tick-30)
    for(let i=first;i<=tick;i+=2)ctx.lineTo(arc[i*2],arc[i*2+1])
    ctx.stroke()
    if (!end) {
      circle(arc[tick*2],arc[tick*2+1],.38,'#0c1826')
      circle(arc[tick*2],arc[tick*2+1],.3,tint)
    }
  }
  for(const s of spots){
    const age=tick-s.tick
    if(age<0 || (s.warning && (end || age>25))) continue
    const fresh=!end && age<12
    if(loops.length&&!fresh)continue
    if(!fresh&&!s.warning&&spots.some(b=>!b.warning && b.tick<s.tick && b.x===s.x && b.y===s.y && b.radius===s.radius)) continue
    if(s.warning){
      circle(s.x,s.y,s.radius,'#e1cd9b',.09)
      continue
    }
    circle(s.x,s.y,s.radius,tint+(fresh?'44':'1a'))
    circle(s.x,s.y,s.radius,tint+(fresh?'ff':'90'),fresh ? .18 : .1)
  }
  for (const arc of trace.arcs) {
    if (!end && (arc.tick>tick || arc.tick+9<tick)) continue
    if (end && trace.arcs.some(a=>a.tick<arc.tick && a.from===arc.from && a.to===arc.to)) continue
    const a=marks[arc.from], b=marks[arc.to]
    const dx=b.x-a.x,dy=b.y-a.y
    ctx.beginPath()
    ctx.moveTo(a.x,a.y)
    ctx.lineTo(a.x+.37*dx-.09*dy,a.y+.37*dy+.09*dx)
    ctx.lineTo(a.x+.52*dx+.06*dy,a.y+.52*dy-.06*dx)
    ctx.lineTo(b.x,b.y)
    ctx.lineWidth=end ? .13 : .2
    ctx.strokeStyle=end?tint+'c4':'#fffad3'
    ctx.stroke()
  }
  for (const target of marks){
    const caught=end ? trace.hits.has(target.id) : trace.arcs.some(a=>a.tick<=tick && a.to===target.id) || spots.some(s=>!s.warning && s.tick<=tick &&
      (s.x-target.x)**2+(s.y-target.y)**2<=s.radius**2)
    circle(target.x,target.y,.44,'#150f15')
    circle(target.x,target.y,.35,caught?'#fff5b0':'#b48667')
    circle(target.x,target.y,.21,caught?'#ff8b38':'#13232a')
  }
  ctx.save()
  ctx.rotate(-facing)
  ctx.beginPath()
  ctx.moveTo(0,1.45)
  ctx.lineTo(-.77,-.81)
  ctx.lineTo(0,-.43)
  ctx.lineTo(.77,-.81)
  ctx.closePath()
  ctx.lineWidth=.23
  ctx.strokeStyle='#0d171e'
  ctx.stroke()
  ctx.fillStyle='#ffedb9'
  ctx.fill()
  ctx.restore()
}

export function traceCall(pet: PetBuild) {
  const view=document.createElement('section')
  const label=document.createElement('p')
  label.textContent='Tap to aim · Rings every 4 m'
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=Math.round(282*Math.min(devicePixelRatio,2))
  canvas.tabIndex=0
  canvas.setAttribute('role','slider')
  canvas.setAttribute('aria-valuemin','0')
  canvas.setAttribute('aria-valuemax','359')
  canvas.setAttribute('aria-label','Aim in degrees, clockwise from north')
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error('No chart surface')
  const controls=document.createElement('div')
  const button=document.createElement('button')
  button.type='button'
  const bar=document.createElement('input')
  bar.type='range'
  bar.min='0'
  bar.setAttribute('aria-label','Time in call')
  const caption=document.createElement('p')
  controls.append(button,bar)
  view.append(label,canvas,controls,caption)
  let request=0
  let angle=0
  let trace: Trace
  const stop=()=>{
    if(request)cancelAnimationFrame(request)
    request=0
    button.textContent='Play'
  }
  function show(tick:number){
    bar.value=String(tick)
    const seconds=(tick/60).toFixed(1)+' s'
    bar.setAttribute('aria-valuetext',seconds)
    drawTrace(ctx!,trace,tick,angle,PETS[pet.species].tint,pet.species==='grim'||pet.species==='mossling'?15:14)
    caption.textContent=seconds+' · Full cast hits '+trace.hits.size+' / '+marks.length+' marks.'
  }
  function aim(next:number){
    stop()
    angle=next
    canvas.setAttribute('aria-valuenow',String((360+Math.round(360*angle/turn)%360)%360))
    trace=plotCall(pet,angle)
    bar.max=String(trace.length)
    show(trace.length)
  }
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect()
    aim(Math.atan2(e.clientX-rect.x-rect.width/2,rect.y+rect.height/2-e.clientY))
  }
  canvas.onkeydown=e=>{
    if (!['ArrowLeft','ArrowUp','ArrowDown','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault()
    const sign=(e.key==='ArrowRight'||e.key==='ArrowUp')?1:-1
    aim(e.key==='Home'?0:e.key==='End'?359*turn/360:angle+sign*turn/24)
  }
  bar.oninput=()=>{stop();show(Number(bar.value))}
  button.onclick=()=>{
    if(request){ stop();return }
    const now=Number(bar.value)
    const initial=now===trace.length ? 0 : now
    const start=performance.now()
    const frame=(at:number)=>{
      if(!canvas.isConnected || !canvas.getClientRects().length || document.hidden){stop();return}
      const tick=Math.min(trace.length,initial+Math.floor(Math.max(0,at-start)*.06))
      show(tick)
      if(tick===trace.length)stop()
      else request=requestAnimationFrame(frame)
    }
    button.textContent='Pause'
    request=requestAnimationFrame(frame)
  }
  aim(0)
  return view
}
