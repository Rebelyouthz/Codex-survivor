"""Pack the two original Meshy exports for the existing instanced flight shader.

Run from the repo root: python scripts/pack-bats.py /path/to/exports public/media
Requires Pillow, numpy, Node and the project's meshoptimizer. The source GLBs
have one UV-mapped surface each, without an armature or animation tracks.
"""
import hashlib
import io
import json
from pathlib import Path
import struct
import subprocess
import sys

import numpy as np
from PIL import Image


TASKS = {'bat': '01a2c053-7935-702e-aa78-68454997b89f',
         'gold': '01a2c053-81a5-773f-b888-6bf2a65ad1f7'}
SIMPLIFY = """
import {MeshoptSimplifier as s} from 'meshoptimizer'
import {readFileSync} from 'node:fs'
await s.ready
s.useExperimentalFeatures = true
const [n, target, repair] = process.argv.slice(1).map(Number)
const b = readFileSync(0)
const p = new Float32Array(b.buffer, b.byteOffset, 3 * n)
const uv = new Float32Array(b.buffer, b.byteOffset + 12 * n, 2 * n)
const f = new Uint32Array(b.buffer, b.byteOffset + 20 * n, b.length/4 - 5*n)
const [out] = s.simplifyWithAttributes(f,p,3,uv,2,[.23,.23],null,target*3,repair ? .001 : .01,repair ? ['LockBorder'] : [])
process.stdout.write(Buffer.from(out.buffer, out.byteOffset, out.byteLength))
"""


def read(raw):
    size, = struct.unpack_from('<I', raw, 12)
    model = json.loads(raw[20:20+size])
    mesh, = model['meshes']
    primitive, = mesh['primitives']
    assert not model.get('skins') and len(model['images']) == 1

    def view(index):
        info = model['bufferViews'][index]
        start = 28 + size + info.get('byteOffset', 0)
        return raw[start:start+info['byteLength']]

    def attr(name):
        index = primitive['indices'] if name == 'indices' else primitive['attributes'][name]
        a = model['accessors'][index]
        data = np.frombuffer(view(a['bufferView']), {5123:'<u2', 5125:'<u4', 5126:'<f4'}[a['componentType']])
        return data.reshape(a['count'], -1)

    texture = Image.open(io.BytesIO(view(model['images'][0]['bufferView'])))
    return attr('POSITION'), attr('NORMAL'), attr('TEXCOORD_0'), attr('indices'), texture


def ramp(value, lo, hi):
    u = np.clip((value - lo) / (hi - lo), 0, 1)
    return u*u*(3 - 2*u)


def close_wings(pos, normals, uv, faces):
    # The upper web on the original Sable Devil has two open seven-point
    # seams. Find each corner in bind space. UVs pick the dorsal island
    # where several vertices at an atlas boundary share one position.
    def rim(anchors):
        ids = []
        for x, z, u in anchors:
            distance = (pos[:, 0]-x)**2 + (pos[:, 2]-z)**2 + (uv[:, 0]-u)**2
            i = distance.argmin()
            if distance[i] > .000008 or normals[i, 1] < .6:
                raise ValueError('Sable Devil wing changed, check dorsal seams')
            ids.append(i)
        return ids

    a, b, c, d, e, f, g = rim([
        (1.635,-.190,.196), (1.600,-.091,.202), (1.613,-.002,.200),
        (1.769,.043,.169), (1.849,-.062,.144), (1.731,-.120,.157), (1.681,-.196,.187)])
    web = [(f,g,a), (f,a,b), (f,b,c), (f,c,d), (f,d,e)]
    a, b, c, d, e, f, g = rim([
        (-1.768,-.232,.840), (-1.784,-.104,.848), (-1.909,-.008,.871),
        (-1.838,.114,.855), (-1.684,.069,.825), (-1.672,-.018,.823), (-1.707,-.117,.829)])
    web.extend([(b,g,a), (b,f,g), (b,e,f), (b,d,e), (b,c,d)])
    # Keep both budgets. Collapse ten low-error triangles away from seams,
    # locking boundaries so the new web fits either LOD without any cracks.
    data = pos.astype('<f4').tobytes() + uv.astype('<f4').tobytes() + faces.astype('<u4').tobytes()
    reduced = subprocess.check_output(['node', '--input-type=module', '-e', SIMPLIFY,
                                       str(len(pos)), str(faces.size // 3-len(web)), '1'], input=data)
    shell = np.frombuffer(reduced, '<u4').reshape(-1, 3)
    if len(shell) + len(web) > faces.size // 3 or not np.isin(web,shell).all():
        raise ValueError('Check membrane vertex locks and face count')
    return np.vstack((shell, web)).flatten()


def surface(source, gold, small):
    p, normal, uv, faces, image = source
    target = 2950 if small else 4700
    data = p.tobytes() + uv.tobytes() + faces.astype('<u4').tobytes()
    reduced = subprocess.check_output(['node', '--input-type=module', '-e', SIMPLIFY, str(len(p)), str(target)], input=data)
    f = np.frombuffer(reduced, '<u4').reshape(-1, 3)

    # Move the Meshy pivot from the bounds centre to the flying torso.
    # Split the index at the wing roots, without moving or adding surfaces.
    # Thus a detached wing cannot drag triangles across the remaining body.
    scale = 5.3 if gold else 6.55
    centred = p - ([.018, -.133, 0.] if gold else [.007, -.01, 0.])
    cx = centred[f, 0].mean(axis=1)
    part = np.where(abs(cx) < (.112 if gold else .086), 0, np.sign(cx)).astype(int)
    key, faces = np.unique(f.astype(int) + (part[:, None]+1)*len(p), return_inverse=True)
    ids = key % len(p)
    wing = key // len(p) != 1
    pos = centred[ids] * scale
    x, y, z = np.abs(pos[:, 0]), pos[:, 1], pos[:, 2]

    # Reuse the pre-existing shader channels (wing, jaw, foot). Distances are
    # measured in the plane of the membrane, from each export's folded wrist.
    wrist_x, wrist_z = (1.11, .33) if gold else (1.49, .55)
    u, v = x - wrist_x, wrist_z - z
    ray = np.clip((np.arctan2(np.maximum(0, v), u) - .13) * 1.94, 0, 4)
    span = ramp(x, .68, 2.64 if gold else 3.17)
    foot = ramp(-z, .9, 1.31) if gold else ramp(-z, .69, 1.06)*ramp(x, .19, .32)
    jaw = np.zeros_like(x) if gold else ramp(z, .93, 1.13) * ramp(-y, -.095, .08)
    channel = np.where(wing, 1, np.where(jaw > 0, 2, np.where(foot > 0, 3, 0)))
    skin = np.column_stack((channel, wing*span, np.where(wing, ray % 1, jaw+foot), np.zeros_like(x)))
    tendons = np.column_stack((ray, np.hypot(u, v)))

    atlas = io.BytesIO()
    if small:
        image = image.resize((1024, 1024), Image.Resampling.LANCZOS)
    image.save(atlas, 'WEBP', quality=83 if small else 87, method=5)
    indices = faces.flatten() if gold else close_wings(pos, normal[ids], uv[ids], faces)
    return pos, normal[ids], uv[ids], skin, tendons, indices, atlas.getvalue()


def pack(name, geometry, digest):
    pos, normal, uv, skin, tendons, indices, atlas = geometry
    accessors, views, raw = [], [], bytearray()

    def block(data):
        views.append(dict(buffer=0, byteLength=len(data), byteOffset=len(raw)))
        raw.extend(data)
        raw.extend(bytes(-len(raw) % 4))
        return len(views)-1

    def attr(data, kind, component=5126, **kwargs):
        dtype = '<f4' if component == 5126 else '<u2'
        accessors.append(dict(bufferView=block(data.astype(dtype).tobytes()), type=kind,
                              componentType=component, count=len(data), **kwargs))
        return len(accessors)-1

    pos = pos.astype('<f4')
    attrs = dict(POSITION=attr(pos, 'VEC3', min=pos.min(0).tolist(), max=pos.max(0).tolist()),
                 NORMAL=attr(normal, 'VEC3'),
                 TEXCOORD_0=attr(np.rint(uv * 65535), 'VEC2', 5123, normalized=True),
                 _BAT=attr(skin, 'VEC4'), _TENDONS=attr(tendons, 'VEC2'))
    primitive = dict(attributes=attrs, indices=attr(indices, 'SCALAR', 5123), material=0)
    webp = 'EXT_texture_webp'
    material = dict(doubleSided=True, pbrMetallicRoughness=dict(baseColorTexture={'index': 0},
                    metallicFactor=0, roughnessFactor=.67 if name == 'gold' else .82))
    model = dict(asset=dict(version='2.0', generator='Zero Point Recalled / pack-bats',
                            extras=dict(meshyTask=TASKS[name], sourceSHA256=digest)),
                 accessors=accessors, bufferViews=views, meshes=[dict(primitives=[primitive])],
                 materials=[material], images=[dict(bufferView=block(atlas), mimeType='image/webp')],
                 textures=[dict(extensions={webp: {'source': 0}})], extensionsUsed=[webp], extensionsRequired=[webp],
                 buffers=[dict(byteLength=len(raw))], nodes=[dict(mesh=0)], scenes=[dict(nodes=[0])], scene=0)
    header = json.dumps(model, separators=(',', ':')).encode()
    header += b' ' * (-len(header) % 4)
    return (struct.pack('<4sIII4s', b'glTF', 2, 28+len(header)+len(raw), len(header), b'JSON') +
            header + struct.pack('<I4s', len(raw), b'BIN\0') + raw)


if __name__ == '__main__':
    source, output = map(Path, sys.argv[1:])
    output.mkdir(exist_ok=True, parents=True)
    for name in TASKS:
        raw = (source / (name + '.glb')).read_bytes()
        model = read(raw)
        for small in (True, False):
            geometry = surface(model, name == 'gold', small)
            file = output / (('gold-bat' if name == 'gold' else 'sable-devil') + ('.small' if small else '') + '.glb')
            data = pack(name, geometry, hashlib.sha256(raw).hexdigest())
            print(file, len(data), len(geometry[-2]) // 3, 'triangles')
            file.write_bytes(data)
