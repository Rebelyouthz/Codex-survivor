import { BufferGeometry, Color, Float32BufferAttribute, MeshBasicMaterial, type InstancedMesh } from 'three'
import type { Projectile } from './combat.ts'

// Throwing irons, split ice, fire and charged forks all share one instanced
// hull. A bevel has a dark edge, a polished shoulder and a hot central ridge.
// Face colours are baked once so there are no per-fragment lights per missile.
export function flightHull() {
  const pos: number[] = [], rgb: number[] = []
  const ring = (radius: number, z: number) => Array.from({length:8}, (_, i) => {
    const a = i * Math.PI / 4
    return [Math.sin(a) * radius, Math.cos(a) * radius, z]
  })
  const facet = (position: number[], brightness: number) => {
    pos.push(...position)
    rgb.push(brightness, brightness, brightness)
  }
  const front = [0,0,1.42], base = [0,0,-1.03]
  const shoulder = ring(.91,-.02), edge = ring(1.02,-.35), heel = ring(.81,-.56)
  for (let i=0; i<8; i++) {
    // Clockwise around +Z. One dark bevel preserves contrast over snow.
    const j = (i+1)%8
    const light = [1.01,.31,.52,.27,.12,.43,.84,.59][i]
    const strip = (a: number[][], b: number[][], start: number, end: number) => {
      facet(a[i],start)
      facet(a[j],start)
      facet(b[i],end)
      facet(a[j],start)
      facet(b[j],end)
      facet(b[i],end)
    }
    facet(front, 1.76)
    facet(shoulder[j], light*.25)
    facet(shoulder[i], light*.96)
    strip(shoulder,edge,light*.65,light*1.48)
    strip(edge,heel,.055,.14)
    facet(base, .24)
    facet(heel[i], light)
    facet(heel[j], light)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(pos,3))
  geometry.setAttribute('color',new Float32BufferAttribute(rgb,3))
  return geometry
}
export const flightMetal = () => new MeshBasicMaterial({vertexColors:true, toneMapped:false})

// One core per simulated round, even if a storm has exhausted the optional
// facet budget. Only the occupied prefix of the arrays is sent to the GPU.
export const HOSTILE_CAPACITY = 2048 + 512
const amber = new Color('#ff9835'), brass = new Color('#ffd680'), iron = new Color('#aa7053')
const sky = new Color('#7fd6ff'), ice = new Color('#c4ffff'), azure = new Color('#389bfb')
const amethyst = new Color('#cd8fff'), plasma = new Color('#89fbff'), pearl = new Color('#fffbe5')
const cinder = new Color('#ff6518'), slag = new Color('#9a3914'), sulphur = new Color('#f7ff8b')

type Draw = (mesh: InstancedMesh, x: number, y: number, z: number, width: number, height: number,
  length: number, angle: number, color: Color, tilt?: number, roll?: number) => void

// The tip, barbs and fins use the round's local axes. No separate tracer
// history, no direction guessed from a moving caster and no random flicker.
export class HostileFlight {
  private draw: Draw
  private mesh: InstancedMesh
  private flare: InstancedMesh
  private readonly heat = new Color()
  constructor(draw: Draw, mesh: InstancedMesh, flare: InstancedMesh) {
    this.draw = draw
    this.mesh = mesh
    this.flare = flare
  }

  show(p: Projectile, angle: number, age: number, remaining: number, stones: InstancedMesh) {
    const {x,y,element,emitter,bossVolley} = p
    const z = p.z + .08
    const r = Math.max(.095,p.radius)
    const phase = p.id * 2.4 + age * 10
    const fire = element === 'fire', frost = element === 'ice', arc = element === 'electric'
    const flare = fire ? cinder : frost ? sky : arc ? (emitter === 'hexer' ? amethyst : azure)
      : element === 'poison' ? sulphur : amber
    const hot = fire ? brass : frost ? ice : arc ? plasma : element === 'poison' ? sulphur : brass
    const dx = Math.sin(angle)*r, dy = Math.cos(angle)*r
    const detail = this.mesh.count + remaining + 3 <= this.mesh.instanceMatrix.count
    const pulse = .07 * Math.sin(phase)
    const reach = r * ((bossVolley ? 2.58 : fire ? 2.3 : 1.96) + pulse)
    const draw = this.draw, mesh = this.mesh
    // Do not move the central mass away from the simulated contact centre.
    if (bossVolley) {
      // The three Wardens shed bronze, molten glass or frost. The two
      // swept prongs read as a crown even at narrow portrait widths.
      draw(mesh,x,y,z,.95*r,.87*r,1.19*r,angle,hot)
      if (detail) {
        const flareAngle = frost ? .34 : fire ? .98 : -.46
        for (let side=-1;side<=1;side+=2)
          draw(mesh,x+side*dy*.87,y-side*dx*.87,z,.41*r,.54*r,.98*r,angle+side*flareAngle,arc ? brass : flare)
        draw(mesh,x,y,z+.57*r,.51*r,.43*r,.62*r,angle,pearl)
      }
    } else if (fire && emitter!=='quiet') {
      // Draconian breath splits into three co-moving flakes. The Cantor
      // throws an iron-bound coal, and rift debris tumbles as it flies.
      const breath = emitter==='draconian', bound = emitter==='cantor'
      const spin = bound ? angle : phase*.61
      const coal = stones.count < 64
      if (coal) {
        this.heat.setRGB((breath ? 2.8 : 1.4)+pulse,breath ? .71 : .46,.062)
        draw(stones,x,y,z,1.66*r,1.6*r,1.92*r,spin,this.heat,.24,phase)
      } else draw(mesh,x,y,z,1.1*r,.94*r,.88*r,spin,breath ? cinder : slag,.24,phase)
      if (detail) {
        draw(mesh,x,y,z+.64*r,.89*r,.62*r,.79*r,spin+.48,brass,.17)
        for (let side=-1;side<=1;side+=2) {
          const offset = side*(breath ? .71+pulse : .83)
          const back = breath ? .91+side*pulse : .02
          draw(mesh,x+dy*offset-dx*back,y-dx*offset-dy*back,z+.24*r,.39*r,.46*r,.88*r,
            angle+side*(breath ? .39 : bound ? -1.03 : 1.2),bound ? iron : cinder)
        }
      }
    } else if (frost) {
      const spear = emitter === 'frostseer'
      draw(mesh,x,y,z,.81*r,.68*r,(spear ? 1.54 : 1.05)*r,angle,ice,0,phase*.6)
      if (detail) for (let side=-1;side<=1;side+=2) {
        const offset = side*(spear ? .69 : .76)
        draw(mesh,x+dy*offset-dx*.35,y-dx*offset-dy*.35,z,.41*r,.49*r,(spear ? .98 : 1.25)*r,
          angle-side*(spear ? .24 : 1.17),side>0 ? sky : azure)
      }
    } else if (arc && emitter !== 'quiet') {
      // The Grey's turbine spins in its own plane. The Hexer's forks
      // face forward. The storm champion gets two crossing plasma blades.
      const rotor = emitter==='grey', hex = emitter==='hexer'
      draw(mesh,x,y,z,.83*r,.8*r,1.09*r,angle,hex ? amethyst : plasma)
      if (detail) {
        if (rotor) for (let i=0;i<3;i++) {
          const a=phase+i*2.0943951
          draw(mesh,x+.85*r*Math.sin(a),y+.85*r*Math.cos(a),z,.44*r,.31*r,.87*r,a+1.12,sky)
        }
        else for (let side=-1;side<=1;side+=2)
          draw(mesh,x+dy*side*.62,y-dx*side*.62,z+.18*r,.36*r,.52*r,1.17*r,
            angle+side*(hex ? .48+pulse : 1.14),side>0 ? pearl : flare)
      }
    } else {
      // A brass broadhead or the Man in Black's jacketed slug. The spine
      // catches the light, unlike a long luminous line following the shot.
      const slug = emitter==='quiet'
      draw(mesh,x,y,z,(slug ? .73 : .84)*r,.68*r,(slug ? 1.48 : 1.28)*r,angle,slug ? hot : iron)
      if (detail) {
        draw(mesh,x,y,z+.43*r,.36*r,.43*r,1.25*r,angle,slug ? pearl : hot)
        if (!slug) for (let side=-1;side<=1;side+=2)
          draw(mesh,x+dy*side*.72-dx*.25,y-dx*side*.72-dy*.25,z,.36*r,.32*r,1.18*r,angle-side*.64,brass)
      }
    }
    draw(this.flare,x,y,z,reach,reach,reach*1.15,angle,flare)
    return flare
  }
}
