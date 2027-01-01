import * as T from 'three'
import { recordings } from './meshImpacts.ts'
import { mediaFile } from './media.ts'
import { selectMeshyAction, type MeshyTake } from './meshyAction.ts'
import type { CombatEvent } from './combat.ts'
import type { SunModel } from './sunBody.ts'

type Capture = { id: string; source: string; count: number }
type Header = { fps: number; clips: Capture[]; bodies: string[]; joints: string[] }
type Candidate = MeshyTake & { animation: T.AnimationClip }

let request: Promise<ArrayBuffer | undefined> | undefined
/** Fetch once on temple entry, in parallel with the first body. Older cached
 * chapters still have the original Meshy Hit and Fall in each body GLB. */
export function sunReactions() {
  return request ??= fetch(mediaFile('sun-reactions.bin')).then(response => {
    if (!response.ok) throw new Error('Missing Sun Gate reaction pack')
    return response.arrayBuffer()
  }).catch(() => {
    request = undefined
    return undefined
  })
}

/** Shared by every clone of a GLB. Only the original import is retargeted.
 * All work below runs at body load, never during the animation update. */
export class SunReactions {
  readonly body: SunModel
  private readonly takes: Candidate[] = []

  constructor(body: SunModel, scene: T.Object3D, buffer: ArrayBuffer) {
    this.body = body
    const view = new DataView(buffer)
    if (view.getUint32(0) !== 0x53554e31) throw new Error('Unknown Sun Gate capture format')
    const length = view.getUint32(4, true)
    const header: Header = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, length)))
    const values = new Int16Array(buffer, 8 + length)
    const column = header.bodies.indexOf(body), xyz = header.joints.length * 4
    const width = xyz + 2 + header.bodies.length
    if (column < 0 || header.clips.reduce((n, c) => n + c.count, 0) * width !== values.length)
      throw new Error('Incomplete reaction pack for ' + body)

    const mesh = scene.getObjectByProperty('isSkinnedMesh', true) as T.SkinnedMesh
    const rig = header.joints.map(id => {
      const joint = mesh.skeleton.bones.find(b => b.name.endsWith(id))
      if (!joint) throw new Error('Missing ' + id + ' in ' + body)
      return {
        joint, bind: joint.getWorldQuaternion(new T.Quaternion()),
        parent: joint.parent!.getWorldQuaternion(new T.Quaternion()).invert(),
      }
    })
    const hip = rig[0].joint
    const rotation = new T.Quaternion()
    const clips = new Map<string,T.AnimationClip>()
    let base = 0
    for (const { id, count } of header.clips) {
      const times = new Float32Array(count)
      const position = new Float32Array(count * 3)
      for (let frame=0; frame<count; frame++) {
        const at = base + width * frame + xyz
        times[frame] = frame / header.fps
        position[frame*3] = hip.position.x + values[at] * hip.position.y / 8192
        position[frame*3+1] = values[at + 2 + column] / 8192
        position[frame*3+2] = hip.position.z + values[at+1] * hip.position.y / 8192
      }
      const tracks: T.KeyframeTrack[] = [new T.VectorKeyframeTrack(hip.name+'.position', times, position)]
      for (let i=0; i<rig.length; i++) {
        const { joint, parent, bind } = rig[i]
        const turns = new Float32Array(count * 4)
        for (let frame=0; frame<count; frame++) {
          const at = base + width * frame + i * 4
          // Undo the source's change of basis using this skeleton's bind
          // axes. Bone lengths and skin weights remain those of the target.
          rotation.set(values[at],values[at+1],values[at+2],values[at+3]).normalize()
            .premultiply(parent).multiply(bind).toArray(turns,frame*4)
        }
        tracks.push(new T.QuaternionKeyframeTrack(joint.name+'.quaternion',times,turns))
      }
      clips.set(id,new T.AnimationClip(id,times[count-1],tracks))
      base += width * count
    }
    for (const action of ['hit','death'] as const) {
      for (const clip of recordings.temple[action]) {
        const animation = clips.get(clip)
        if (!animation) throw new Error('Missing Meshy capture ' + clip)
        this.takes.push({ body, action, clip, captures:'temple', animation })
      }
    }
  }

  select(action: 'hit' | 'death', event: Partial<CombatEvent>, seed: number, previous?: string, recent?: string[]) {
    return selectMeshyAction(this.takes, {body:this.body, action, event, seed, previous, recent})?.animation
  }
}
