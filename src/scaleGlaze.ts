import * as THREE from 'three'

/** Tileable pearl grain. The red channel is also the relief map. No
 * canvas, network image, third-party model or extra pass is required. */
export function scaleGlaze() {
  const size=128
  const pixels=new Uint8Array(size*size*4)
  const {sin,cos,PI}=Math
  let seed=771
  const noise=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)|0
    return (seed>>>8)/16777216
  }
  for(let y=0;y<size;y++) {
    const v=y*2*PI/size
    for(let x=0;x<size;x++) {
      const u=x*2*PI/size
      const k=(y*size+x)*4
      const ripple=sin(u*3+sin(v*4+u)*2+cos(u*2-v))
      const comb=sin(u*27+v*5+ripple*4.4+sin(v*9))
      const striation=sin(u*7-v*3+2*ripple+comb*.4)
      const pit=noise()<.023
      const l=183+37*noise()+21*comb+10*striation+8*ripple-(pit?72:0)
      pixels[k]=l
      pixels[k+1]=l
      pixels[k+2]=l
      pixels[k+3]=255
    }
  }
  const map=new THREE.DataTexture(pixels,size,size)
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.magFilter=THREE.LinearFilter
  map.minFilter=THREE.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}
