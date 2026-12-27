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

# New Meshy rigs arrive in normalized units. Convert all translations
# together, including inverse binds and animation root motion, before export.
def temple_body(d, blob, height):
    import io
    from PIL import Image
    position=d['meshes'][0]['primitives'][0]['attributes']['POSITION']
    scale=height/d['accessors'][position]['max'][1]
    def resize(index,stride,first=0):
        a=d['accessors'][index]
        view=d['bufferViews'][a['bufferView']]
        assert a['componentType']==5126 and 'byteStride' not in view
        start=view.get('byteOffset',0)+a.get('byteOffset',0)+4*first
        for offset in range(start,start+a['count']*stride*4,stride*4):
            vec=struct.unpack_from('<3f',blob,offset)
            struct.pack_into('<3f',blob,offset,*(v*scale for v in vec))
        for key in ['min','max']:
            if key in a:a[key]=[v*scale if first<=i<first+3 else v for i,v in enumerate(a[key])]
    resize(position,3)
    resize(d['skins'][0]['inverseBindMatrices'],16,12)
    for node in d['nodes']:
        if 'translation' in node:node['translation']=[v*scale for v in node['translation']]
    for clip in d['animations']:
        for channel in clip['channels']:
            if channel['target']['path']=='translation':
                resize(clip['samplers'][channel['sampler']]['output'],3)
    # Keep the source resolution; compress only the opaque albedo.
    image=d['images'][0]
    view=d['bufferViews'][image['bufferView']]
    a=view['byteOffset']
    end=a+view['byteLength']
    tex=Image.open(io.BytesIO(blob[a:end])).convert('RGB')
    out=io.BytesIO()
    tex.save(out,format='JPEG',quality=93,subsampling=0,optimize=True)
    pixels=out.getvalue()
    image['mimeType']='image/jpeg'
    view['byteLength']=len(pixels)
    pixels+=bytes((end-a-len(pixels))%4)
    for v in d['bufferViews']:
        if v.get('byteOffset',0)>=end:v['byteOffset']+=len(pixels)-(end-a)
    blob[a:end]=pixels

HEIGHTS = {'falcon':2.38, 'bast':1.94, 'warden':2.45, 'scribe':2.16, 'sobek':2.38, 'ibis':2.18}

def pack(key):
    d,b=read(key+'rig')
    blob=bytearray(b)
    names=[node.get('name') for node in d['nodes']]
    d['animations']=[]
    for suffix,label in [('rigwalking','Walk'),('rigrunning','Run'),('Strike','Strike'),('Sweep','Sweep'),('Hit','Hit'),('Fall','Fall')]:
        original,bits=read(key+suffix if key == 'cult' or key in HEIGHTS else 'v2'+key+label)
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
    if key in HEIGHTS:
        temple_body(d,blob,HEIGHTS[key])
    blob.extend(bytes(-len(blob)%4))
    d['buffers'][0]['byteLength']=len(blob)
    data=json.dumps(d,separators=(',',':')).encode()
    data+=b' '*(-len(data)%4)
    output=Path('public/media/sun-'+key+'.glb')
    output.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(data)+len(blob),len(data),b'JSON')+data+struct.pack('<I4s',len(blob),b'BIN\0')+blob)
    print(output,len(blob),len(d['skins'][0]['joints']))
for key in sys.argv[2:]:pack(key)
