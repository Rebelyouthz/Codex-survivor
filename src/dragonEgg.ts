import { scaleGlaze } from './scaleGlaze.ts'
import * as THREE from 'three'

const { PI, sin, cos } = Math
const tau=2*PI
const cut=10
/** One asymmetric shell. All details follow its curvature, including the
 * lip and the two halves of the fine amber hatching seam. The pin under
 * the top half is the actual hinge, not the middle of the bounding box. */
export function createAerieEgg() {
  const root = new THREE.Group()
  root.name='Socotra · time egg'
  const color=new THREE.Color()
  const map=scaleGlaze()
  const makeHalf=(top:boolean)=>{
    const uv:number[]=[], points:number[]=[], colors:number[]=[], triangles:number[]=[]
    const point=(a:number,b:number,d:number,tint:number,light:number)=>{
      const h=b*PI/20
      const t=h+(.058*cos(9*a)+.035*sin(14*a)-.022*cos(5*a))*
        Math.max(0,1-Math.abs(b-cut)/4)
      const r=sin(t)*(.304+.058*cos(t)+d)
      const i=points.length/3
      points.push(sin(a)*r,(.45+d)*-cos(t)+.45,cos(a)*r)
      uv.push(sin(a)*sin(t)*2+.75*cos(a)*sin(t),cos(t)*2+.5*cos(a)*sin(t))
      color.set(tint).multiplyScalar(light)
      colors.push(color.r,color.g,color.b)
      return i
    }
    const quad=(a:number,b:number,c:number,d:number)=>triangles.push(a,b,d,b,c,d)
    const start=top?cut:0, end=top?20:cut, count=48
    for(let j=start;j<=end;j++){
      for(let i=0;i<count;i++){
        const a=tau*i/count
        const base=point(a,j,-.0012,0x10363d,.56+.42*sin(a*5+j*3)**2)
        if(j>start){
          const next=i===count-1 ? base-count+1 : base+1
          quad(base-count,next-count,next,base)
        }
      }
    }
    // Ridged, overlapping scutes. Each is a small shield, outlined by the
    // exposed dark shell. The belly row catches the copper from the nest.
    for(let j=start+1;j<end;j+=2){
      const n=Math.max(6,Math.round(17*sin(PI*j/20)))
      for(let i=0;i<n;i++){
        const a=tau*(i+.22*sin(j*4)+(j%4===1 ? .5 : 0))/n, w=PI/n
        const scale=.87+.23*sin(21*a+j*2.7)+.09*cos(11*a-j)
        const strand=cos(3*a+1.4*cos(j*.76))
        const bronze=strand>.72
        const tint=bronze ? 0xb18050 : (i+j)%7===0 ? 0x527c72 : j<=3 ? 0x326f60 : j>16 ? 0x408c86 : 0x35687c
        const p=[
          point(a-w*.98,j+.18,.003,tint,.66*scale),
          point(a-w*.70,j-.45,.005,0x204349,.65),
          point(a,j-.99,.014,bronze ? 0x78492d : 0x285868,.88),
          point(a+w*.70,j-.45,.005,tint,.77*scale),
          point(a+w*.98,j+.18,.004,tint,.85*scale),
          point(a+w*.6,j+.74,.009,tint,1.3*scale),
          point(a,j+.97,.011,bronze ? 0xffdd94 : 0x67a699,1.28*scale),
          point(a-w*.6,j+.74,.008,tint,1.04*scale),
        ]
        // The glint belongs to a ridge inside the scale so there is no
        // detached metal, even when the camera is tangent to the shell.
        const v=point(a,j+.11,.026,bronze ? 0xf0b769 : tint,scale*1.16)
        const vein=point(a,j-.48,.02,bronze ? 0xda8546 : 0x39727c,scale*1.05)
        for(let k=0;k<8;k++)triangles.push(p[k],p[(k+1)%8],k===1||k===2?vein:v)
        triangles.push(p[1],vein,v,vein,p[3],v)
      }
    }
    for (let i=0;i<=count;i++) {
      const a=i*tau/count, off=top ? .12 : -.12
      const outer=point(a,cut+off,.015,0x965625,.76)
      const edge=point(a,cut,.016,0xe39c4c,.95+.35*sin(a*3))
      const inner=point(a,cut,-.049,0x9b6248,.8)
      if(i){
        if(top){
          quad(edge-3,edge,outer,outer-3)
          quad(inner-3,inner,edge,edge-3)
        }else{
          quad(outer-3,outer,edge,edge-3)
          quad(edge-3,edge,inner,inner-3)
        }
      }
    }
    const geometry=new THREE.BufferGeometry()
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
    geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
    geometry.setIndex(triangles)
    geometry.computeVertexNormals()
    const shell=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({
      map, bumpMap:map, bumpScale:.00056, vertexColors:true, metalness:.22, roughness:.49, side:THREE.DoubleSide,
    }))
    if(!top) shell.material.addEventListener('dispose',()=>map.dispose())
    shell.name=top?'Crown':'Cup'
    shell.castShadow=true
    shell.receiveShadow=true
    if(top){
      shell.position.set(0,-.45,.31)
      const hinge=new THREE.Group()
      hinge.position.set(0,.45,-.31)
      hinge.name='Fracture'
      hinge.add(shell)
      root.add(hinge)
    }else root.add(shell)
  }
  makeHalf(false)
  makeHalf(true)
  return root
}

export function crackEgg(egg:THREE.Group, progress:number) {
  const crown=egg.children[1]
  const u=Math.min(1,Math.max(0,progress))
  crown.rotation.x=-1.98*u
  crown.rotation.z=-.31*u
  crown.position.y=.45+Math.sin(PI*u)*.11-.12*u*u
}

/** One indexed surface from the folded lining to the two runs of willow.
 * The low point of the rim faces the player so the hatchling can climb out. */
export function createCradle() {
  const section=[
    [.006,.034,0x651e19],[.32,.041,0xa12e23],[.42,.09,0x7f201b],
    [.46,.14,0xb63829],[.47,.15,0xffbb61],[.48,.17,0xac3324],
    [.51,.194,0x861e1c],[.54,.195,0xec9850],[.57,.156,0x823b19],
    [.55,.118,0x3e2017],[.59,.094,0xb7682c],[.55,.057,0x482511],[.5,.01,0x743c1f],
  ] as const
  const p:number[]=[], colors:number[]=[], indices:number[]=[]
  const n=96, tint=new THREE.Color()
  for (let j=0;j<section.length;j++) {
    const [r,h,c]=section[j]
    for (let i=0;i<n;i++) {
      const a=i*tau/n, woven=j>6
      const fold=woven ? sin(a*16+j*PI/2) : sin(9*a+r*3)+.48*cos(14*a-r)
      const radius=r*(1+.032*fold+.052*cos(a*3))
      const hem=h*(1-.39*Math.max(0,cos(a-.45))**5)
      p.push(sin(a)*radius*1.1,hem+.018*fold*r,cos(a)*radius*.96)
      tint.set(c).multiplyScalar(.82+.21*fold)
      colors.push(tint.r,tint.g,tint.b)
      if (j>0) {
        const u=j*n+i, v=j*n+(i+1)%n
        indices.push(u-n,u,v, u-n,v,v-n)
      }
    }
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const bed=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88}))
  bed.name='At the hearth · coat and willow'
  bed.receiveShadow=true
  return bed
}
