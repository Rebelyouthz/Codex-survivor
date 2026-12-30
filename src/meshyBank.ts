import * as THREE from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { type Breed, SPECIES } from './bestiary.ts'
import { recordings } from './meshImpacts.ts'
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
      if (action === 'hit') source.alignHit(clip as ClipName)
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
    for (const action of ['hit','death'] as const) {
      for (const clip of recordings.field[action]) add(action,clip).captures = 'field'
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
