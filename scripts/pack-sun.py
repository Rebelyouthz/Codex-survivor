"""Combine Meshy exports without rebaking rigs or keeping seven copies of the textures.
Run from the repo root with the folder of original GLBs as the first argument.
"""
import json, struct, sys
from pathlib import Path
src=Path(sys.argv[1])
def read(name):
    data=(src/(name+'.glb')).read_bytes()
    assert data[:4]==b'glTF' and len(data)==struct.unpack_from('<I',data,8)[0],name
    n=struct.unpack_from('<I',data,12)[0]
    return json.loads(data[20:20+n]),data[28+n:]

def pack(key):
    d,b=read(key+'rig')
    blob=bytearray(b)
    names=[node.get('name') for node in d['nodes']]
    d['animations']=[]
    for suffix,label in [('rigwalking','Walk'),('rigrunning','Run'),('Strike','Strike'),('Sweep','Sweep'),('Hit','Hit'),('Fall','Fall')]:
        original,bits=read(key+suffix if key=='cult' else 'v2'+key+label)
        clip=original['animations'][0]
        saved={}
        def add(i):
            if i in saved:return saved[i]
            acc=original['accessors'][i].copy()
            view=original['bufferViews'][acc['bufferView']].copy()
            pos=view.get('byteOffset',0)
            blob.extend(bytes(-len(blob)%4))
            view['byteOffset']=len(blob)
            blob.extend(bits[pos:pos+view['byteLength']])
            acc['bufferView']=len(d['bufferViews'])
            d['bufferViews'].append(view)
            saved[i]=len(d['accessors'])
            d['accessors'].append(acc)
            return saved[i]
        result=dict(name=label,channels=[],samplers=[])
        for ch in clip['channels']:
            target=ch['target']
            bone=original['nodes'][target['node']]['name']
            if target['path']=='scale' or (target['path']=='translation' and not bone.endswith('Hips')):continue
            target['node']=names.index(bone)
            sm=clip['samplers'][ch['sampler']]
            result['channels'].append(dict(target=target,sampler=len(result['samplers'])))
            result['samplers'].append(dict(input=add(sm['input']),output=add(sm['output']),interpolation=sm.get('interpolation','LINEAR')))
        d['animations'].append(result)
    blob.extend(bytes(-len(blob)%4))
    d['buffers'][0]['byteLength']=len(blob)
    data=json.dumps(d,separators=(',',':')).encode()
    data+=b' '*(-len(data)%4)
    output=Path('public/media/sun-'+key+'.glb')
    output.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(data)+len(blob),len(data),b'JSON')+data+struct.pack('<I4s',len(blob),b'BIN\0')+blob)
    print(output,len(blob),len(d['skins'][0]['joints']))
for key in sys.argv[2:]:pack(key)
