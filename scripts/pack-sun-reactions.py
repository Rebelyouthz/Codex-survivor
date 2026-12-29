"""Pack Meshy animations for the temple's Mixamo skeletons, independent of LOD.

Run python3 scripts/pack-sun-reactions.py PATH_TO_ORIGINAL_MESHY_GLBS from
the repository root (numpy + scipy). Keys below are the original export
filenames, minus .glb. The binary records animation names, frame ranges and
the SHA-256 of every input for provenance. No source geometry is included.
"""
import hashlib
import json
from pathlib import Path
import struct
import sys
import numpy as np
from scipy.spatial.transform import Rotation as R, Slerp

# 30 fps source windows. Skip idle leads and long recoveries: combat owns
# the warning and return to walking. Keep each complete landing.
WINDOWS = {
    'hurt': (0, 20), 'stagger': (0, 22), 'gut': (3, 27), 'shock': (15, 44),
    'head': (10, 32), 'gun': (4, 25), 'neck': (13, 35), 'bow': (1, 23),
    'fallBack': (10, 104), 'spine': (14, 111), 'electric': (60, 174),
    'blast': (1, 70), 'fallFront': (0, 64), 'bleed': (0, 99),
    'collapse': (9, 65), 'thump': (11, 92), 'headfall': (3, 67),
}
BODIES = 'cult priest king bast warden falcon sobek ibis scribe'.split()
JOINTS = 'Hips Spine Spine1 Spine2 Neck Head'.split() + [
    side + joint for side in ['Left', 'Right']
    for joint in 'Shoulder Arm ForeArm Hand UpLeg Leg Foot ToeBase'.split()
]
SIZE = len(JOINTS)
FPS = 30

def read(path):
    data = path.read_bytes()
    assert data[:4] == b'glTF'
    n = struct.unpack_from('<I', data, 12)[0]
    doc = json.loads(data[20:20+n])
    bin = memoryview(data)[28+n:]
    def array(i):
        a = doc['accessors'][i]
        v = doc['bufferViews'][a['bufferView']]
        cols = {'VEC3':3, 'VEC4':4, 'SCALAR':1}[a['type']]
        typ = {5126:'<f4', 5121:'u1', 5123:'<u2'}[a['componentType']]
        start = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        assert 'byteStride' not in v
        return np.frombuffer(bin, typ, a['count'] * cols, start).reshape(-1,cols)
    return doc, array, hashlib.sha256(data).hexdigest()

def skeleton(doc):
    nodes = doc['nodes']
    by_name = {n.get('name','').split(':')[-1]: i for i,n in enumerate(nodes)}
    parents = {child:i for i,n in enumerate(nodes) for child in n.get('children',[])}
    index = [by_name[name] for name in JOINTS]
    links = [-1] + [index.index(parents[i]) for i in index[1:]]
    rot = [R.identity()] * SIZE
    pos = np.zeros((SIZE,3))
    for j,i in enumerate(index):
        parent = links[j]
        assert parent < j
        rot[j] = rot[parent] * R.from_quat(nodes[i].get('rotation',[0,0,0,1]))
        pos[j] = pos[parent] + rot[parent].apply(nodes[i].get('translation',[0,0,0]))
    return links, rot, pos, index, parents

def capture(path, first, last):
    doc, array, digest = read(path)
    links, rest, pos, index, _ = skeleton(doc)
    a = doc['animations'][0]
    curves = {(ch['target']['node'], ch['target']['path']):a['samplers'][ch['sampler']]
              for ch in a['channels']}
    times = np.arange(first,last+1) / FPS
    values = np.empty((len(times),SIZE,4))
    # Export axes differ, even on bones with matching names. Factor out
    # parent and joint bind axes. At runtime the target inverts this step.
    for j,i in enumerate(index):
        track = curves[i,'rotation']
        t = array(track['input']).ravel()
        q = R.from_quat(array(track['output']))
        if len(t) > 1:
            q = Slerp(t,q)(np.clip(times,t[0],t[-1]))
        parent = rest[links[j]] if j else R.identity()
        values[:,j] = (parent * q * rest[j].inv()).as_quat()
    move = curves[index[0],'translation']
    t = array(move['input']).ravel()
    xz = np.stack([np.interp(times,t,col) for col in array(move['output']).T[::2]],axis=1)
    xz = (xz - xz[0]) / pos[0,1]
    # Keep the shot direction, limit drift to the footprint of a chamber lane.
    xz *= min(1, 1.15 / max(.01,np.linalg.norm(xz,axis=1).max()))
    angle = np.max(np.arccos(np.clip(np.abs(np.sum(values*values[:1],axis=2)),0,1))) * 2
    assert np.isfinite(values).all() and angle > .15, path
    return values, xz, dict(id=path.stem, source=a['name'], sha256=digest, first=first, count=len(times))

def ground(path, rotations):
    # Solve the hip height offline from the true skinned surface, including
    # soles, armour and the final shoulder contact. Fingers follow the hand.
    # This leaves one scalar per body and frame, not nine sets of rotations.
    doc, array, _ = read(path)
    links, _, pos, index, parents = skeleton(doc)
    skin = doc['skins'][0]['joints']
    def joint(i):
        while i not in index:
            i = parents[i]
        return index.index(i)
    attrs = doc['meshes'][0]['primitives'][0]['attributes']
    vertex = array(attrs['POSITION'])
    skin_ids = array(attrs['JOINTS_0'])
    ids = np.array([joint(i) for i in skin])[skin_ids]
    weights = array(attrs['WEIGHTS_0']).copy()
    if path.stem == 'sun-king':
        # Match fitKilt in sunKilt.ts. The unanimated skirt would otherwise
        # prop up a fallen king above the floor on invisible cloth.
        names = {f'Bone_{n:03}' for n in range(5,34)}
        panel = np.array([doc['nodes'][i]['name'] in names for i in skin])[skin_ids]
        x,y,z = vertex.T
        cloth = ((panel*weights).sum(axis=1) >= .15) & (y >= .86) & (y <= 2.03)
        side = np.clip(x / np.where(z < 0,.27,.07),-1,1)
        u = np.clip((2.03-y)/.37,0,1)
        f = u*u*(3-2*u)
        ids[cloth] = [0,JOINTS.index('LeftUpLeg'),JOINTS.index('RightUpLeg'),0]
        weights[cloth] = np.stack([1-f,f*(.5+.5*side),f*(.5-.5*side),0*f],axis=1)[cloth]
    # Precompute each influence in its pivot's bind axes. Aggregate a few
    # hundred poses at a time to bound memory without per-frame allocations.
    from scipy.sparse import csr_matrix
    offsets = vertex[:,None,:] - pos[ids]
    weighted = weights[:,:,None] * np.concatenate([offsets,np.ones((*ids.shape,1))],axis=2)
    cols = ids[:,:,None]*4 + np.arange(4)
    coeff = csr_matrix((weighted.ravel(),cols.ravel(),np.arange(0,weighted.size+1,16)),
                       shape=(len(vertex),SIZE*4),dtype='f')
    coeff.eliminate_zeros()
    trans = np.zeros((len(rotations),SIZE,4))
    global_rot = []
    for j,parent in enumerate(links):
        local = R.from_quat(rotations[:,j])
        rot = global_rot[parent] * local if j else local
        if j:
            trans[:,j,3] = trans[:,parent,3] + trans[:,parent,:3] @ (pos[j]-pos[parent])
        global_rot.append(rot)
        trans[:,j,:3] = rot.as_matrix()[:,1,:]
    batches = np.array_split(trans.reshape(len(trans),-1).astype('f'),12)
    return np.concatenate([-(coeff @ batch.T).min(axis=0) for batch in batches])

def main(folder):
    captures = [capture(folder/(key+'.glb'),*window) for key,window in WINDOWS.items()]
    q = np.concatenate([c[0] for c in captures])
    xz = np.concatenate([c[1] for c in captures])
    floor = np.stack([ground(Path('public/media/sun-'+body+'.glb'),q) for body in BODIES],axis=1)
    data = np.column_stack([q.reshape(len(q),-1)*32767, xz*8192, floor*8192])
    assert np.isfinite(data).all() and np.abs(data).max() < 32768
    header = json.dumps(dict(fps=FPS,bodies=BODIES,joints=JOINTS,clips=[c[-1] for c in captures]),
                        separators=(',',':')).encode()
    header += b' ' * (-len(header)%4)
    packed = struct.pack('<4sI',b'SUN1',len(header)) + header + np.rint(data).astype('<i2').tobytes()
    Path('public/media/sun-reactions.bin').write_bytes(packed)
    print(len(WINDOWS),'Meshy clips,',len(q),'frames,',len(packed),'bytes')

if __name__ == '__main__':
    main(Path(sys.argv[1]))
