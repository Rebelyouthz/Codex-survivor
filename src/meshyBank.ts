import * as THREE from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { type Breed, SPECIES } from './bestiary.ts'
import { mediaFile } from './media.ts'
import { type MeshyAction, type MeshyTrack } from './meshyAction.ts'
import { type ClipName, MotionLibrary, type Pose } from './motion.ts'

type Skin = { count: number; bytes: number }
type Binding = {
  breed: Breed
  rig: string
  rest: number[][]
  skin: Skin[]
  frames: number
}

type Track = MeshyTrack & { source: MotionLibrary }
const shared = 'meshy/reactions.bin'
let waiting: Promise<MotionLibrary> | undefined

async function load(path: string) {
  const response = await fetch(mediaFile(path))
  if (!response.ok) throw new Error('Missing Meshy data ' + path)
  return response.arrayBuffer()
}

// A secondary move comes from an actual library performance, selected to match
// the grip, attack shape and release, alongside each character's own take.
const attacks: Record<string, string> = {
  slash:'slash', claw:'flank', scythe:'sweep', cut:'cut', sword:'upper', slam:'bash',
  chop:'chop', swing:'spin', pounce:'pounce', shoot:'shoot', cast:'mage', howl:'howl',
}
const personal: Partial<Record<Breed,string>> = {
  skeleton:'slash', werewolf:'fist', dogman:'flank', wendigo:'fist', king:'sweep',
  troll:'bash', jotun:'sweep', goblin:'sting', vampire:'pounce', goatman:'sweep',
  ashguard:'chop', devil:'bash', rimejaw:'jab', frostseer:'sweep', veil:'slash',
  cantor:'howl', ashmaw:'sweep', lizard:'cut', draconian:'bash', rake:'slash',
}

// Multiple recordings per delivery, with specific bones, projectiles and
// elements winning over a general reaction. Repeated hits rotate between ties.
const reactions: [string, string[], string[]][] = [
  ['', ['hurt','stagger'], ['collapse','headfall','fallFront']],
  ['bullet', ['gun','hurt'], ['fallBack','slow','fallFront']],
  ['scatter', ['stagger','back'], ['blast','thump']],
  ['scatter near', ['stagger','thrown'], ['blast','thump']],
  ['scatter far', ['gun','hurt'], ['fallBack','fallFront']],
  ['burst bullet', ['gun','back'], ['spine','fallFront']],
  ['beam', ['shock','back'], ['slow','spine']],
  ['flame', ['stagger','neck'], ['slow','throat']],
  ['element:ice', ['stagger','shock'], ['collapse','headfall']],
  ['element:poison', ['gut','neck'], ['bleed','slow']],
  ['shaft', ['bow','gut'], ['bleed','fallFront']],
  ['blade', ['neck','hurt'], ['throat','collapse']],
  ['thrust', ['gut'], ['bleed']],
  ['cut:rising', ['face','thrown'], ['trip','thump']],
  ['zone:head', ['head','face'], ['headfall','slow']],
  ['bullet zone:head', ['head','face'], ['headfall','fallBack']],
  ['piercing', ['back','gun'], ['spine','fallFront']],
  ['exit bullet', ['back','gun'], ['spine','fallFront']],
  ['explosion', ['thrown','stagger'], ['blast','trip']],
  ['ammo:dumdum', ['stagger','thrown'], ['blast','thump']],
  ['ammo:hollow', ['gut','neck'], ['bleed','collapse']],
  ['ammo:armor', ['gun','back'], ['spine','fallFront']],
  ['piercing bullet', ['back','gun'], ['spine','fallFront']],
  ['blade zone:leg', ['gut','stagger'], ['trip','collapse']],
  ['blade zone:head', ['neck','face'], ['throat','headfall']],
  ['electric-round', ['gun','back'], ['collapse','spine']],
  ['electric-round round-arc', ['shock','stagger'], ['electric','thump']],
  ['lightning', ['shock'], ['electric']],
  ['element:electric', ['shock'], ['electric']],
  ['element:fire', ['stagger','hurt'], ['slow','throat']],
  ['magic', ['gut','neck'], ['collapse','thump']],
  ['heavy', ['stagger','face'], ['thump','trip']],
  ['blunt', ['stagger','gut'], ['trip','blast']],
]

/** The LOD skin was transferred from the service's GLB to the shipping cut
 * topology during packing. No per-actor skeletons or animation mixers here. */
export class MeshyMotionBank {
  readonly takes: MeshyTrack[] = []
  readonly walk: MeshyTrack
  readonly run: MeshyTrack
  readonly idle: MeshyTrack
  readonly crawl: MeshyTrack
  readonly joints: number[][]
  readonly task: string
  private readonly skins: Uint8Array[] = []

  static async load(breed: Breed) {
    waiting ??= load(shared).then(data => new MotionLibrary(data)).catch(error => {
      waiting = undefined
      throw error
    })
    const [library, data] = await Promise.all([waiting, load('meshy/' + breed + '.bin'), MeshoptDecoder.ready])
    return new MeshyMotionBank(breed, library, data)
  }

  constructor(body: Breed, library: MotionLibrary, data: ArrayBuffer) {
    const own = new MotionLibrary(data)
    const length = new DataView(data).getUint32(4,true)
    const header: Binding = JSON.parse(new TextDecoder().decode(new Uint8Array(data,8,length)))
    if (header.breed !== body || header.rest.length !== 24 || header.skin.length !== 2)
      throw new Error('Incorrect Meshy skin for ' + body)
    this.task = header.rig
    this.joints = header.rest
    let at = 8 + length + header.frames * 200
    for (const {count,bytes} of header.skin) {
      const row = new Uint8Array(count * 8)
      MeshoptDecoder.decodeGltfBuffer(row, count, 8, new Uint8Array(data,at,bytes), 'ATTRIBUTES')
      this.skins.push(row)
      at += bytes
    }
    if (at !== data.byteLength) throw new Error('Unexpected skin data ' + body)
    const add = (action: MeshyAction, clip: string, tags?: string[], source = library): Track => {
      const info = source.clips[clip as ClipName]
      if (!info || info.count < 3) throw new Error('Missing Meshy take ' + body + '/' + clip)
      const track = {body,action,clip,source,tags,seconds:info.seconds,contact:info.contact,stride:info.stride}
      this.takes.push(track)
      return track
    }
    this.walk = add('walk','walk',undefined,own)
    this.run = add('run','run',undefined,own)
    this.idle = add('idle',SPECIES[body].armed ? 'brace' : 'rest')
    this.crawl = add('crawl','crawl')
    const strikes = SPECIES[body].strikes
    add('attack','signature',['move:'+strikes[0].clip],own)
    // Campaign variants may have different tells to their parent species.
    for (const [style,clip] of Object.entries(attacks)) {
      if (style === strikes[0].clip) continue
      const secondary = strikes[1]?.clip === style && personal[body]
      add('attack',secondary || clip,['clip:'+style])
    }
    if (body === 'quiet') add('attack','shoot',['move:counter'])
    if (body === 'bockfot') {
      add('attack','kneel',['move:dieKnees'],own)
      add('attack','thunder',['move:cast'])
      add('attack','ward',['move:howl'])
    }
    add('attack','signature',undefined,own)
    for (const [key,hit,death] of reactions) {
      const tags = key ? key.split(' ') : undefined
      for (const clip of hit) add('hit',clip,tags)
      for (const clip of death) add('death',clip,tags)
    }
  }

  dress(near: THREE.BufferGeometry, far: THREE.BufferGeometry) {
    for (const [index,geo] of [near,far].entries()) {
      const data = this.skins[index]
      if (data.length !== geo.getAttribute('position').count * 8) throw new Error('Mismatched Meshy LOD')
      const buffer = new THREE.InterleavedBuffer(data, 8)
      geo.setAttribute('aJoint',new THREE.InterleavedBufferAttribute(buffer,4,0,false))
      geo.setAttribute('aWeight',new THREE.InterleavedBufferAttribute(buffer,4,4,true))
    }
    this.skins.length = 0
  }

  sample(take: MeshyTrack, seconds: number, out: Pose, mirror = false) {
    return (take as Track).source.sample(take.clip as ClipName, seconds, out, mirror)
  }
}
