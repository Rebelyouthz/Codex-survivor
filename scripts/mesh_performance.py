"""Pack Meshy exports for the game's instanced shader. No offline pose generation.
The base LODs are seam-split, quantised versions of Meshy's pre-rig model, with
weapons already fitted. Transfer the service skin by rest-space position. Keep
the original topology, cutting IDs, prop grip and accessory bones on both LODs.
"""
import json, struct
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
from scipy.spatial.transform import Rotation as R

NAMES=['Hips','Spine','Spine1','Spine2','Neck','Head']
for parts in [('Shoulder','Arm','ForeArm','Hand','HandMiddle4'),('UpLeg','Leg','Foot','ToeBase')]:
    for side in ('Left','Right'):
        NAMES.extend(side+part for part in parts)
# Blender glTF +Z forward to game +X forward, both Y up.
VIEW=np.array([[0,0,1],[0,1,0],[-1,0,0]])
OFFSETS={'devil':.278,'lizard':.2,'draconian':.26,'reptile':.221}

# Meshy names anatomical sides. Reflect whole recorded takes for right-hand
# props when the capture actually attacked with its left. Frames were selected
# at blade-tip contact, not at the backswing or the fastest return motion.
OTHER=[*range(6),*range(11,16),*range(6,11),*range(20,24),*range(16,20)]
CONTACT={
    'bones':-36,'skeleton':-31,'king':-33,'jotun':-17,'hollow':44,
    'acolyte':-23,'hexer':26,'goblin':20,'quiet':28,'reptile':-25,
    'draugr':-14,'visitor':-36,'bockfot':-45,'vampire':29,'ashguard':23,
    'veil':42,'cantor':32,'lizard':-30,'rimejaw':23,'draconian':26,
    'wendigo':31,'werewolf':34,'grey':27,
}

# The blade or clenched hand missed the target in these generated takes.
# Keep the personal wind-up, then cut to a Meshy action on that SAME rig.
# In particular never cross a right-handed weapon over to an empty hand.
RELEASE={
    'goatman':('headsplitter',57),'troll':('groundSlam',52),
    'werewolf':('uppercut',20),'reptile':('duelist',67),
    'skeleton':('legion',22),'wendigo':('overhand',32),
    'ashmaw':('hornCharge',37),'dogman':('dodge',-155),
    'bockfot':('billhook',35),
}

class Export:
    def __init__(self,path,breed):
        b=path.read_bytes()
        n=struct.unpack_from('<I',b,12)[0]
        self.meta=d=json.loads(b[20:20+n])
        self.blob=memoryview(b)[28+n:]
        self.names=[node.get('name','').split(':')[-1] for node in d['nodes']]
        self.src=d['meshes'][0]['primitives'][0]['attributes']
        self.coords=VIEW.copy()
        if breed=='frostseer':self.coords[2]*=-1
        self.joints=[]
        for name in NAMES:
            # One source surface had its lateral coordinates mirrored before seam
            # splitting. Its raw left weights now belong to the right-hand prop.
            if breed=='frostseer':
                name=name.replace('Left','Temp').replace('Right','Left').replace('Temp','Right')
            if name not in self.names and name.endswith('Middle4'):
                name=next(k for k in (name[:-1]+'3',name[:-1]+'2',name.split('Middle')[0]+'Index3') if k in self.names)
            self.joints.append(self.names.index(name))
        self.parents={k:i for i,n in enumerate(d['nodes'])for k in n.get('children',[])}
        self.rotation=[];self.position=[]
        for i,node in enumerate(d['nodes']):
            self.rotation.append(R.from_quat(node.get('rotation',[0,0,0,1])).as_matrix())
            self.position.append(node.get('translation',[0,0,0]))
        self.rotation=np.array(self.rotation)
        self.position=np.array(self.position)
        self.restRot,self.rest=self.world(self.rotation[None],self.position[None])
        v=self.get(self.src['POSITION'])@self.coords.T
        self.centre=(v.max(0)+v.min(0))/2;self.centre[1]=v[:,1].min()
        self.height=np.ptp(v[:,1])
        self.centre[0]+=OFFSETS.get(breed,0)*self.height
        self.vertices=(v-self.centre)/self.height
        self.bind=(self.rest[0]@self.coords.T-self.centre)/self.height

    def get(self,i):
        a=self.meta['accessors'][i];v=self.meta['bufferViews'][a['bufferView']]
        t=np.dtype({5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']])
        dim=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)[a['type']]
        return np.ndarray((a['count'],dim),t,self.blob,v.get('byteOffset',0)+a.get('byteOffset',0),(v.get('byteStride',dim*t.itemsize),t.itemsize))

    def world(self,rot,pos):
        r,p=rot.copy(),pos.copy()
        done=set()
        def fk(i):
            if i in done:return
            if i in self.parents:
                j=self.parents[i];fk(j)
                p[:,i]=(r[:,j]@p[:,i,:,None])[:,:,0]+p[:,j]
                r[:,i]=r[:,j]@r[:,i]
            done.add(i)
        for i in self.joints:fk(i)
        return r[:,self.joints],p[:,self.joints]

def transfer(root,breed,verify=False):
    f=root/'work'/breed
    e=Export(root/'raw'/(breed+'Rig.glb'),breed)
    tree=cKDTree(e.vertices)
    mapping=[]
    for j in e.meta['skins'][0]['joints']:
        while j not in e.joints and j in e.parents:
            j=e.parents[j]
        mapping.append(e.joints.index(j) if j in e.joints else 0)
    joints=np.array(mapping)[e.get(e.src['JOINTS_0'])]
    weights=e.get(e.src['WEIGHTS_0'])
    if breed in ('devil','draconian'):
        # Wing roots confused auto-rigging. Preserve the service skeleton,
        # project shoulder pivots back onto the arm and mirror the undistorted
        # side for the devil's left elbow and wrist. Bind wings to upper spine.
        if breed=='devil':
            e.bind[6:11]=e.bind[11:16]*[1,1,-1]
        for j in (7,12):
            e.bind[j,0]=.5*(e.bind[3,0]+e.bind[j+1,0])
    for lod in range(2):
        def read(k,t='u1'):
            return np.fromfile(str(f)+str(lod)+k,t).reshape(-1,4)
        p=read('POSITION','<i2')[:,:3]/32767
        dist,link=tree.query(p)
        w0=read('WEIGHTS_0');j0=read('JOINTS_0')
        part=read('_PART','<u2')
        accessories=((part[:,3]>0)&(part[:,3]!=0x6000))|((j0>=24)&(w0>0)).any(1)
        if lod==0:
            print(breed,len(p),np.round(np.percentile(dist[~accessories],[50,90,98,100])*1000,3),'hip',e.bind[0].round(3),'hand',e.bind[9].round(3))
        if verify:continue
        if np.percentile(dist[~accessories],85)>.006:raise ValueError('surface mismatch '+breed)
        jj,ww=joints[link],weights[link]
        if breed in ('devil','draconian'):
            if breed=='devil':
                left=(part[:,0]==2)&(p[:,0]>-.115)
                mirrored=tree.query(p[left]*[1,1,-1])[1]
                jj[left]=np.take(OTHER,joints[mirrored])
                ww[left]=weights[mirrored]
            wings=(p[:,0]<-.125)&(p[:,1]>.55)&~accessories
            jj[wings]=3
            ww[wings]=[1,0,0,0]
        order=np.argsort(-ww,axis=1)
        jj=np.take_along_axis(jj,order,axis=1).astype('u1')
        ww=np.rint(np.take_along_axis(ww,order,axis=1)*255).astype('u1')
        ww[:,0]=255-ww[:,1:].sum(1)
        jj[accessories]=j0[accessories];ww[accessories]=w0[accessories]
        assert (ww.sum(1)==255).all()
        np.hstack([jj,ww]).tofile(str(f)+str(lod)+'.skin')
    if not verify:
        f.with_suffix('.bind').write_text(json.dumps(e.bind.round(6).tolist()))

def frames(e):
    data=e.meta['animations'][0]
    samplers=data['samplers']
    end=max(e.get(s['input'])[-1,0] for s in samplers)
    count=int(round(float(end)*30))+1
    time=np.linspace(0,end,count)
    r=np.broadcast_to(e.rotation,(count,*e.rotation.shape)).copy()
    p=np.broadcast_to(e.position,(count,*e.position.shape)).copy()
    for ch in data['channels']:
        target=ch['target']
        j=target['node']
        sp=samplers[ch['sampler']]
        times=e.get(sp['input'])[:,0]
        v=e.get(sp['output']).astype(float)
        if target['path']=='rotation':
            v[1:]*=np.cumprod(np.where((v[1:]*v[:-1]).sum(1)<0,-1.,1.))[:,None]
        v=np.stack([np.interp(time,times,col) for col in v.T],axis=-1)
        if target['path']=='translation':p[:,j]=v
        if target['path']=='rotation':r[:,j]=R.from_quat(v).as_matrix()
    w,p=e.world(r,p)
    # Model-space rotation relative to the service's own inverse bind.
    delta=e.coords@w@e.restRot.swapaxes(2,3)@e.coords.T
    q=R.from_matrix(delta.reshape(-1,3,3)).as_quat().reshape(count,24,4)
    p=(p@e.coords.T-e.centre)/e.height
    return q,p

def measure(q,p):
    deg=2*np.rad2deg(np.arccos(np.clip(abs((q[:,1:]*q[0:1,1:]).sum(-1)),0,1)))
    v=np.linalg.norm(np.diff(p[:,[9,14],:],axis=0),axis=-1)
    return (len(q),round(deg.max()),round(p[:,0,1].min(),2),round(p[:,0,1].max(),2),round(np.min(p[:,[19,23],1]),2),round(np.max(p[:,[19,23],1].min(1)),2),int(v.max(1).argmax()) if len(v)>0 else 0)

def audit(root,keys):
    for key,breed in keys.items():
        path=root/'raw'/(key+'.glb')
        if not path.is_file():continue
        try:
            e=Export(path,breed)
            q,p=frames(e)
            print(key,*measure(q,p))
        except Exception as exc: print(key,'ERROR',exc)

# Meshy library cuts. Index at which a weapon reaches the target, independent
# of the simulation's wind-up length. Hit cuts stop before the second blow.
CUTS={
 'slash':(0,42,16), 'sweep':(98,158,124), 'cut':(0,54,22),
 'bash':(21,56,46), 'chop':(9,65,35), 'fist':(25,70,42),
 'flank':(5,53,25), 'upper':(8,63,31), 'spin':(0,70,28),
 'pounce':(33,101,71), 'shoot':(41,95,67), 'mage':(0,53,19),
 'thunder':(0,58,21), 'howl':(0,72,29), 'ward':(0,66,26),
 'jab':(24,62,44), 'sting':(48,85,71),
 'hurt':(8,29,16), 'stagger':(0,22,6), 'gut':(0,24,9),
 'shock':(53,91,67), 'head':(11,37,22), 'face':(8,39,23),
 'gun':(0,22,7), 'back':(7,32,20), 'thrown':(0,12,4),
 'neck':(10,38,19), 'bow':(0,23,6),
 'fallBack':(34,99,53), 'spine':(26,104,50), 'electric':(68,174,103),
 'blast':(0,75,29), 'fallFront':(7,66,40), 'slow':(41,123,72),
 'throat':(36,263,100), 'trip':(0,76,21), 'bleed':(0,94,34),
 'collapse':(0,67,37), 'thump':(7,84,38), 'headfall':(0,69,26),
}

def blend(a,b,t):
    # Short arc nlerp. Both inputs are service samples in the same rig space.
    sign=np.where((a*b).sum(-1,keepdims=True)<0,-1.,1.)
    c=a*(1-t)+b*sign*t
    return c/np.maximum(np.linalg.norm(c,axis=-1,keepdims=True),1e-10)

def root_samples(p,loop=False):
    hip=p[:,0].copy()
    drift=hip[:,[0,2]]
    drift-=drift[0].copy()
    if loop:drift-=np.linspace(0,1,len(p))[:,None]*drift[-1]
    # Translation along the map belongs to combat, not the recording.
    cap=.042 if loop else .088
    hip[:,[0,2]]=cap*np.tanh(drift/cap)
    low=np.clip(p[:,:,1].min(1),.006,.052)
    return np.column_stack([hip,low])

def cycle(q,p,period=None):
    sep=p[:,18,0]-p[:,22,0]
    if period is None:
        # Find two releases of the same leg with matching upper body and
        # foot velocity. Avoid counting a quiet pose as a second footfall.
        def score(i,j):
            window=sep[i:j]
            swing=np.ptp(window)
            mismatch=np.mean(1-abs((q[i]*q[j]).sum(-1)))
            slip=abs((sep[i+1]-sep[i])-(sep[j]-sep[j-1]))
            return 5*mismatch+.4*abs(sep[i]-sep[j])+.3*slip-.13*swing+.002*abs(j-i-30)
        start,end=min(((i,j)for i in range(len(q)-19)for j in range(i+19,min(i+44,len(q)))),key=lambda ij:score(*ij))
    else:start,end=0,period
    q=q[start:end+1].copy()
    roots=root_samples(p[start:end+1],True)
    # Distribute any seam error across the approach to the next heel strike.
    n=min(8,len(q)//3)
    t=np.linspace(0,1,n)
    t=t*t*(3-2*t)
    correction=R.from_quat(q[0])*R.from_quat(q[-1]).inv()
    rot=R.from_rotvec((t[:,None,None]*correction.as_rotvec()).reshape(-1,3))
    q[-n:]=(rot*R.from_quat(q[-n:].reshape(-1,4))).as_quat().reshape(n,24,4)
    roots[-n:]+=t[:,None]*(roots[0]-roots[-1])
    phase=np.argmax(sep[start:end])
    return np.roll(q[:-1],-phase,axis=0),np.roll(roots[:-1],-phase,axis=0),np.ptp(sep[start:end])

def retime(a,length):
    index=np.arange(length)*len(a)/length
    i=index.astype(int)
    return blend(a[i],a[(i+1)%len(a)],(index-i)[:,None,None])

def locomotion(root,breed):
    def read(key):
        q,p=frames(Export(root/'raw'/(breed+key+'.glb'),breed))
        return cycle(q,p,None if key=='Gait' else len(q)-1)
    gait,hips,span=read('Gait')
    for key in ('Walk','Run'):
        standard,ground,stride=read(key)
        # A few short text clips only shift weight in place. Use Meshy's
        # rig-specific footwork underneath that character's own performance.
        if key=='Walk' and .32<span<1.17:
            t=retime(standard,len(gait))
            q=gait.copy()
            q[:,16:]=blend(q[:,16:],t[:,16:],.24)
            ground=hips
            stride=.76*span+.24*stride
        else:
            q=standard.copy()
            t=retime(gait,len(q))
            weight=.48 if key=='Run' else .86
            q[:,1:16]=blend(q[:,1:16],t[:,1:16],weight)
        # A weapon at rest must have weight. In three takes the elbows were
        # level with the shoulders for most of the loop. Recover the low carry
        # from that character's original service walk, preserving torso sway.
        if breed in ('troll','reptile','cantor'):
            low=retime(standard,len(q))
            weight=.55 if key=='Walk' else .32
            q[:,6:16]=blend(q[:,6:16],low[:,6:16],weight)
        yield key.lower(),q,ground,float(np.clip(stride,.58,1.58))

def smooth(q,anchor,loop):
    """Redistribute captured rotation spikes across nearby frames.

    Leave clean motion untouched. Damped adjacent pairs share excess rotation,
    except that the contact frame stays fixed. Include the wrap for gaits.
    A moving hand never takes a shortcut through a different quaternion sign.
    """
    cap=np.deg2rad(28.)
    a=q.copy()
    count=len(q)
    for _ in range(45):
        before=np.arange(count if loop else count-1)
        after=(before+1)%count
        dot=abs((a[before]*a[after]).sum(-1))
        bad,bone=np.nonzero(dot<np.cos(cap/2))
        if not len(bad):break
        for parity in (0,1,2):
            # Disjoint edges can be adjusted as one array. An odd loop's
            # last edge is handled separately so it never writes vertex 0 twice.
            groups=np.where(before[bad]==count-1,2,before[bad]%2)
            here=groups==parity
            if not np.any(here):continue
            i,j,k=before[bad[here]],after[bad[here]],bone[here]
            u,v=a[i,k],a[j,k]
            angle=2*np.arccos(np.clip(abs((u*v).sum(-1)),0,1))
            amount=np.maximum(0,(angle-cap*.92)/np.maximum(angle,.001))
            x=np.where(i==anchor,0,np.where(j==anchor,1,.5))
            # Slerp gives an exact cap even on a near-180 degree outlier.
            def shift(t):
                r=R.from_quat(u)
                rot=(r.inv()*R.from_quat(v)).as_rotvec()
                return (r*R.from_rotvec(t[:,None]*rot)).as_quat()
            a[i,k]=shift(amount*x)
            a[j,k]=shift(1-amount*(1-x))
    return a

class Packet:
    def __init__(self,root,breed):
        self.rest=json.loads((root/'work'/(breed+'.bind')).read_text())
        self.clips=[]
        self.q=[]
        self.roots=[]
        self.length=0

    def add(self,name,q,samples,contact=0,loop=False,stride=0):
        assert len(q)==len(samples) and len(q)>2 and 0<=contact<len(q)
        assert np.isfinite(samples).all() and np.allclose(np.linalg.norm(q,axis=-1),1)
        self.clips.append(dict(name=name,first=self.length,count=len(q),loop=loop,
                               stride=round(stride,5),contact=round(float(contact)/30,6)))
        self.q.append(smooth(q,contact if not loop else -1,loop))
        self.roots.append(samples)
        self.length+=len(q)

    def write(self,target,extra=None,skin=b''):
        head=dict(hz=30,frames=self.length,rest=self.rest,clips=self.clips,**(extra or {}))
        header=json.dumps(head,separators=(',',':'),allow_nan=False).encode()
        header+=b' '*(-len(header)%4)
        def pack(data,scale):
            return np.rint(np.vstack(data)*scale).clip(-32767,32767).astype('<i2').tobytes()
        data=struct.pack('<II',0x4f4d505a,len(header))+header+pack(self.roots,8191)+pack(self.q,32767)
        assert len(data)==8+len(header)+self.length*200
        target.write_bytes(data+skin)

def pack(root,output,bindings,library):
    output.mkdir(exist_ok=True,parents=True)
    family=Packet(root,'bones')
    for name,item in library.items():
        q,p=frames(Export(root/'raw'/(name+'.glb'),item['breed']))
        if name in ('brace','rest','crawl'):
            q,s,_=cycle(q,p,len(q)-1)
            family.add(name,q,s,loop=True,stride=.61 if name=='crawl' else 0)
        else:
            first,end,impact=CUTS[name]
            family.add(name,q[first:end],root_samples(p[first:end]),impact-first)
    family.write(output/'reactions.bin')
    for breed,ids in bindings.items():
        asset=Packet(root,breed)
        for key,q,s,stride in locomotion(root,breed):
            asset.add(key,q,s,loop=True,stride=stride)
        q,p=frames(Export(root/'raw'/(breed+'Strike.glb'),breed))
        hand=p[:,[9,14]]-p[:,0:1]
        velocity=np.linalg.norm(np.diff(hand,axis=0),axis=-1)
        # Favor an extended hand over the return arc of a wind-up.
        peak=(velocity*(1+np.clip(hand[1:,:,0],0,.6)*2)).max(1)
        contact=11+np.argmax(peak[10:46])
        contact=CONTACT.get(breed,contact)
        if contact<0:
            q=q[:,OTHER]*[-1,-1,1,1]
            p=p[:,OTHER]*[1,1,-1]
        contact=abs(contact)
        samples=root_samples(p)
        if breed in RELEASE:
            key,impact=RELEASE[breed]
            take,src=frames(Export(root/'raw'/(key+'.glb'),breed))
            if impact<0:
                take=take[:,OTHER]*[-1,-1,1,1]
                src=src[:,OTHER]*[1,1,-1]
            impact=abs(impact)
            # Avoid playing the next attack of a combo during recovery.
            clip=slice(impact-19,impact+14)
            take=take[clip]
            base=root_samples(src[clip])
            n=14
            t=np.linspace(0,1,n)
            t=t*t*(3-2*t)
            intro=slice(max(0,contact-n),max(n,contact))
            take[:n]=blend(q[intro],take[:n],t[:,None,None])
            base[:n]+= (samples[intro]-base[:n])*(1-t[:,None])
            q,samples,contact=take,base,19
        window=slice(max(0,contact-22),contact+16)
        asset.add('signature',q[window],samples[window],contact-window.start)
        if breed=='bockfot':
            # 365 starts on the knee. Play the descent and stay there until
            # the vulnerability window closes instead of swinging a weapon.
            q,p=frames(Export(root/'raw'/'kneel.glb',breed))
            asset.add('kneel',q[48:8:-1],root_samples(p[48:8:-1]),34)
        skin=b''
        layout=[]
        for i in range(2):
            f=root/'work'/(breed+str(i)+'.skin')
            data=Path(str(f)+'.opt').read_bytes()
            layout.append(dict(count=f.stat().st_size//8,bytes=len(data)))
            skin+=data
        asset.write(output/(breed+'.bin'),dict(breed=breed,rig=ids['rig'],skin=layout),skin)

if __name__=='__main__':
    import argparse, subprocess
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('exports',type=Path,help='directory containing raw service GLBs')
    parser.add_argument('--pack-only',action='store_true',help='reuse previously transferred skin files')
    parser.add_argument('--out',type=Path,default=Path('public/media/meshy'))
    args=parser.parse_args()
    root=args.exports
    bindings=json.loads((root/'bindings.json').read_text())
    library=json.loads((root/'library.json').read_text())
    if not args.pack_only:
        for step in ('extract','compress'):
            subprocess.run(['node','scripts/mesh-surfaces.mjs',root],check=True)
            if step=='extract':
                for breed in bindings:transfer(root,breed)
    pack(root,args.out,bindings,library)
