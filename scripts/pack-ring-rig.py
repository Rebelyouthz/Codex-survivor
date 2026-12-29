"""Lossless skin transfer + 60 Hz sampled Meshy clips for both Ringbreaker LODs.

python scripts/pack-ring-rig.py /path/to/exports public/media/ringbreaker.rig
Requires NumPy + SciPy. Input names correspond to the retained export manifest.
No mesh, texture, joint or animation is generated here.
"""
import hashlib
import json
from pathlib import Path
import struct
import sys

import numpy as np
from scipy.spatial.transform import Rotation, Slerp

HEIGHT = 4.65
RATE = 60


class Model:
    def __init__(self, path):
        raw = path.read_bytes()
        self.digest = hashlib.sha256(raw).hexdigest()
        size, = struct.unpack_from('<I', raw, 12)
        self.doc = doc = json.loads(raw[20:20+size])
        self.blob = memoryview(raw)[28+size:]
        self.attributes = doc['meshes'][0]['primitives'][0]['attributes']
        pos = self.read('POSITION')
        self.scale = HEIGHT / np.ptp(pos[:, 1])
        self.origin = (pos.min(0) + pos.max(0)) / 2
        self.origin[1] = pos[:, 1].min()
        self.surface = (pos - self.origin) * self.scale

    def read(self, key):
        index = self.attributes[key] if isinstance(key, str) else key
        a = self.doc['accessors'][index]
        view = self.doc['bufferViews'][a['bufferView']]
        k = {'VEC3': 3, 'VEC4': 4, 'VEC2': 2, 'MAT4': 16, 'SCALAR': 1}[a['type']]
        t = np.dtype({5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']])
        offset = view.get('byteOffset', 0) + a.get('byteOffset', 0)
        return np.ndarray((a['count'], k), t, self.blob, offset,
                          (view.get('byteStride', k*t.itemsize), t.itemsize))


class Rig(Model):
    def __init__(self, path):
        super().__init__(path)
        skin = self.doc['skins'][0]
        self.ids = ids = skin['joints']
        self.names = [self.doc['nodes'][i]['name'].split(':')[-1] for i in ids]
        parents = {child: i for i in ids for child in self.doc['nodes'][i].get('children', [])}
        self.parent = [ids.index(parents[i]) if i in parents else -1 for i in ids]
        assert self.parent[0] == -1 and all(0 <= p < i for i, p in enumerate(self.parent) if i)
        bind = np.linalg.inv(self.read(skin['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1))
        self.bind = (bind[:, :3, 3] - self.origin) * self.scale
        self.axes = bind[:, :3, :3]
        self.joints = self.read('JOINTS_0')
        self.weights = self.read('WEIGHTS_0')
        assert self.joints.max() < len(ids) < 256 and np.allclose(self.weights.sum(1), 1, atol=1e-5)

    def verify(self, path):
        original = Model(path)
        # Match every UV seam as well as positions. Never guess nearest weights.
        assert np.allclose(self.surface, original.surface, atol=1e-6), path
        assert np.array_equal(self.read('TEXCOORD_0'), original.read('TEXCOORD_0')), path

    def motion(self, path):
        clip = Model(path)
        take, = clip.doc['animations']
        nodes = clip.doc['nodes']
        by_name = {node.get('name', '').split(':')[-1]: i for i, node in enumerate(nodes)}
        keys = {}
        for channel in take['channels']:
            target = channel['target']
            sampler = take['samplers'][channel['sampler']]
            assert sampler.get('interpolation', 'LINEAR') == 'LINEAR'
            keys[target['node'], target['path']] = (clip.read(sampler['input'])[:, 0], clip.read(sampler['output']))
        duration = max(times[-1] for times, _ in keys.values())
        times = np.linspace(0, duration, round(RATE * duration) + 1)
        result = np.empty((len(times), len(self.ids), 4))
        for i, name in enumerate(self.names):
            idx = by_name[name]
            before = self.axes[self.parent[i]] if i else np.eye(3)
            rot = keys.get((idx, 'rotation'))
            if rot is not None and len(rot[0]) > 1:
                t, r = rot
                local = Slerp(t, Rotation.from_quat(r))(times.clip(t[0], t[-1])).as_matrix()
            else:
                local = Rotation.from_quat(rot[1][0] if rot else nodes[idx].get('rotation', [0, 0, 0, 1])).as_matrix()
            # Rebase Meshy's joint axes to the same rest-space basis used by
            # the world-space contact constraints. The skin matrices are unchanged.
            result[:, i] = Rotation.from_matrix(before @ local @ self.axes[i].T).as_quat()
            if i == 0:
                t, pos = keys[idx, 'translation']
                root = (np.array([np.interp(times, t, v) for v in pos.T]).T - self.origin) * self.scale - self.bind[0]
            elif (idx, 'translation') in keys:
                # Meshy bakes many redundant translation keys, but joint lengths
                # must remain constant for this packing format.
                t, pos = keys[idx, 'translation']
                assert np.ptp(pos, axis=0).max() < 0.0001, (name, path)
        meta = dict(name=take['name'], frames=len(times), seconds=float(duration), sha256=clip.digest)
        return meta, root, result


def pack(raw, destination):
    rig = Rig(raw / 'ringbreakerRig.glb')
    for ext in ('.glb', '.small.glb'):
        rig.verify(Path('public/media/ringbreaker' + ext))
    payload = bytearray(rig.joints.astype('u1').tobytes() + rig.weights.astype('<f4').tobytes())
    header = dict(version=1, source=rig.digest, vertices=len(rig.surface), joints=rig.names, parents=rig.parent,
                  bind=rig.bind.tolist(), clips={})
    for key in ['Walk', 'Run', 'Idle', 'Blow', 'Hammer', 'Wind', 'Collapse', 'Stagger', 'Throw', 'Sweep', 'Pound']:
        path = raw / (('ringbreaker' if key in ['Walk', 'Run'] else 'ring') + key + '.glb')
        metadata, root, rot = rig.motion(path)
        print(key, metadata['name'], metadata['frames'], 'frames')
        header['clips'][key.lower()] = metadata
        payload.extend(root.astype('<f4').tobytes())
        payload.extend(np.rint(rot * 32767).astype('<i2').tobytes())
    data = json.dumps(header, separators=(',', ':')).encode()
    data += b' ' * (-len(data) % 4)
    packed = struct.pack('<I', len(data)) + data + payload
    print(len(packed), 'bytes')
    destination.write_bytes(packed)


if __name__ == '__main__':
    pack(*(Path(arg) for arg in sys.argv[1:]))
