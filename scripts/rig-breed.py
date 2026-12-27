"""Fit a Meshy single-surface humanoid to the combat rig.
python3 scripts/rig-breed.py path/to/ashmaw.glb [--inspect]
Needs numpy, Pillow and the project's meshoptimizer package.
"""
from pathlib import Path
import io
import json
import struct
import subprocess
import sys
import tempfile
import numpy as np
from PIL import Image, ImageDraw

BASE = Path(__file__).resolve().parents[1]
PARENTS = [-1,0,1,2,3,4, 3,6,7,8,9, 3,11,12,13,14, 0,16,17,18, 0,20,21,22]
NAMES = ['hip','waist','spine','chest','neck','head']
for area in [['clavicle','arm','forearm','hand','finger'],['thigh','shin','foot','toe']]:
    NAMES.extend(x+suffix for suffix in ['_l','_r'] for x in area)

def source(path):
    raw = path.read_bytes()
    n = struct.unpack_from('<I',raw,12)[0]
    meta = json.loads(raw[20:20+n])
    data = raw[28+n:]
    assert len(meta['meshes']) == len(meta['meshes'][0]['primitives']) == 1
    primitive = meta['meshes'][0]['primitives'][0]
    def view(k):
        v = meta['bufferViews'][k]
        start = v.get('byteOffset',0)
        return data[start:start+v['byteLength']]
    def get(k):
        a = meta['accessors'][k]
        dtype = np.dtype({5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']])
        dim = dict(SCALAR=1,VEC2=2,VEC3=3)[a['type']]
        stride = meta['bufferViews'][a['bufferView']].get('byteStride',dim*dtype.itemsize)
        return np.ndarray((a['count'],dim),dtype,view(a['bufferView']),a.get('byteOffset',0),(stride,dtype.itemsize))
    idx = get(primitive['indices']).reshape(-1,3)
    attrs = primitive['attributes']
    p,normal,uv = [get(attrs[k]) for k in ('POSITION','NORMAL','TEXCOORD_0')]
    mat = meta['materials'][primitive.get('material',0)]
    pbr = mat['pbrMetallicRoughness']
    pictures = {}
    for key,info in [('colour',pbr['baseColorTexture']),('normal',mat.get('normalTexture')),('surface',pbr.get('metallicRoughnessTexture'))]:
        if info:
            image = meta['images'][meta['textures'][info['index']]['source']]
            pictures[key] = Image.open(io.BytesIO(view(image['bufferView']))).convert('RGB')
    # Meshy exports +Z facing and Y up. Rotate without reflecting the skin.
    p = np.column_stack([p[:,2],p[:,1],-p[:,0]])
    normal = np.column_stack([normal[:,2],normal[:,1],-normal[:,0]])
    p -= (p.max(0)+p.min(0))/2
    p[:,1] -= p[:,1].min()
    p /= p[:,1].max()
    if path.stem == 'frostseer':
        # The sweep leads with the chronometer. Reflect the bind surface,
        # including its normals and winding, onto the striking arm.
        p[:,2] *= -1
        normal[:,2] *= -1
        idx = idx[:,[0,2,1]]
    # The devil's tail extends far past the heels. Centre on the hips.
    if path.stem == 'devil':
        p[:,0] -= .278
    if path.stem == 'lizard':
        p[:,0] -= .20
    if path.stem == 'draconian':
        p[:,0] -= .26
    if path.stem == 'reptile':
        p[:,0] -= .221
    if 'surface' not in pictures:
        pictures['surface'] = Image.new('RGB',(16,16),(0,184,9))
    return p,normal,uv,idx,pictures

def inspect(p,path):
    im = Image.new('RGB',(1740,1080),'#0c141b')
    d = ImageDraw.Draw(im)
    for x,axis,orth in [(635,2,0),(1480,0,2)]:
        for i in range(-12,13):
            d.line((x+i*50,24,x+i*50,1030),fill='#2b3942')
            if i%2==0:d.text((x+i*50,1035),f'{i*.05:.2f}')
        for i in range(21):
            y=1030-50*i
            d.line((0,y,1740,y),fill='#2b3942')
            d.text((0,y),f'{i*.05:.2f}')
        for v in p[np.argsort(p[:,orth])]:
            u=x+v[axis]*1000
            y=1030-v[1]*1000
            d.ellipse((u-1,y-1,u+1,y+1),fill='#aeb8bf' if v[orth]<0 else '#e4b088')
    im.save(path.with_suffix('.png'))

def smooth(x, start, end):
    t = np.clip((x-start)/(end-start),0,1)
    return t*t*(3-2*t)

def rig(p,idx,j,name):
    # Each chain is parametrised in quarters, exactly as defined by CHAIN in
    # creatures.ts. First choose the anatomical region, then smooth weights on
    # the welded topology (UV seams must not split when an elbow bends).
    x,y,z = p.T
    outward = np.abs(z)
    arm_start = j[12,2]
    side = z>0
    arm_axis = j[14]-j[12]
    arm_base = j[12,1] + (outward-arm_start)*arm_axis[1]/arm_axis[2]
    arm = (outward > arm_start*.79) & (np.abs(y-arm_base) < .117)
    if name != 'ashmaw':
        arm &= y > arm_base-.082
    leg = y < j[0,1]-.018
    heads = (y>j[4,1]) & (outward<.12)
    if name == 'rimejaw':
        # The tusks sit below the shoulders but travel with the muzzle.
        heads = ((y>.79) & (outward<.12)) | ((x>.075) & (y>.695) & (outward<.083))
    if name == 'goatman':
        # The outer coils overhang both shoulders. The long beard and
        # muzzle sit well below the base of the horns on this scan.
        heads = ((y>.814) & (outward<.19)) | ((x>.058) & (y>.704) & (outward<.072))
    if name == 'devil':
        # The folded pinions stay on the upper back, clear of the arms.
        wing = (x<-.106) & (y>.64)
        arm &= ~wing
        heads = ((y>.792) & (outward<.138) | ((x>.075) & (y>.724) & (outward<.07))) & ~wing
        tail = (x<-.095) & (y>.248) & (y<.498) & (outward<.056)
        leg &= ~tail
    if name == 'draconian':
        wing = (x<-.106) & (y>.358) & (outward>.078)
        heads = ((y>.843) | ((x>.075) & (y>.824))) & (outward<.084)
        tail = (x<-.086) & (y<.51) & (outward<.06)
        leg &= ~(wing | tail)
        arm &= ~wing
    if name == 'lizard':
        heads = (y>.832) & (outward<.094)
        tail = (x<-.098) & (y<.532)
        leg &= ~tail
    if name == 'king':
        heads = (y>.807) & (outward<.059)
    if name == 'reptile':
        tail = (x<-.143) & (y<.538) & ((outward<.059) | (x<-.234))
        leg &= ~tail
        heads = ((y>.884) | ((x>.044) & (y>.846))) & (outward<.092)
    if name == 'jotun':
        heads = ((y>.829) & (outward<.078)) | ((y>.695) & (x>.085) & (outward<.051))
        arm &= y<.805
    if name == 'bockfot':
        heads = (y>.811) | ((x>.075) & (y>.746) & (outward<.059))
    if name == 'visitor':
        heads = (y>.711) & (outward<.138)
    if name == 'skeleton':
        heads = (y>.799) & (outward<.075)
    if name == 'troll':
        heads = ((y>.822) & (outward<.138)) | ((y>.714) & (x>.091) & (outward<.077))
        arm |= (outward>.365) & (y>.504)
    if name == 'hexer':
        heads = ((y>.847) & (outward<.089)) | ((y>.78) & (x>.083) & (outward<.037))
    if name == 'draugr':
        heads = ((y>.84) & (outward<.086)) | ((y>.724) & (x>.074) & (outward<.063))
    if name == 'goblin':
        heads = (y>.857) & (outward<.143)
    if name == 'dogman':
        heads = ((y>.805) & (outward<.078)) | ((y>.753) & (x>.06) & (outward<.055))
    if name == 'werewolf':
        # The manacles hang below the waist in this A-pose. Follow the
        # descending forearm and keep the loose links attached to the cuff.
        heads = ((y>.858) & (outward<.117)) | ((x>.044) & (y>.776) & (outward<.096))
        arm = ((outward>.144) & (y>.612)) | ((outward>.23) & (y>.36))
        leg &= ~arm
    if name == 'wendigo':
        # The antler tips extend past both shoulders. Attach the entire
        # rack to the skull, including the low tips and projecting snout.
        heads = (y>.717) | ((y>.67) & (x>.037) & (outward<.053))
    if name == 'grey':
        heads = (y>.836) & (outward<.085)
    if name == 'mantid':
        heads = (y>.824) & (outward<.093)
    if name == 'veil':
        heads = (y>.84) & (outward<.077)
    limb = np.select([heads, arm, leg],[1,2+side.astype(int),4+side.astype(int)],0)
    weights = np.zeros((len(p),len(j)))
    along = np.zeros(len(p))
    for k,chain in enumerate([[0,1,2,3,4],[4,5],[7,8,9,10],[12,13,14,15],[16,17,18,19],[20,21,22,23]]):
        rows = np.flatnonzero(limb==k)
        if k==1:
            t = np.clip((y[rows]-j[4,1])/(j[5,1]-j[4,1]),0,1)
            along[rows] = np.clip(t*.52 + .48*(y[rows]-j[5,1])/(1-j[5,1]),0,1)
            weights[rows,5] = .57+.43*t
            weights[rows,4] = 1-weights[rows,5]
            continue
        coords = y[rows] if k==0 else outward[rows] if k<4 else -y[rows]
        levels = j[chain,1] if k==0 else abs(j[chain,2]) if k<4 else -j[chain,1]
        if name == 'werewolf' and k in (2,3):
            # Project the samples onto the arm rather than using lateral
            # distance. The cuff chain and claws must not bend at the elbow.
            axis = arm_axis[1:]/np.linalg.norm(arm_axis[1:])
            coords = y[rows]*axis[0] + outward[rows]*axis[1]
            levels = j[chain,1]*axis[0] + abs(j[chain,2])*axis[1]
        if k>=4:
            coords = coords + np.maximum(0,x[rows]-j[chain[2],0])*smooth(y[rows],.11,.03)
            levels = levels.copy()
            levels[-1] += j[chain[-1],0]-j[chain[2],0]
        along[rows] = np.interp(coords,levels,np.arange(len(chain))*.25)
        if k>=2:
            along[rows] += np.clip((coords-levels[-1])/.045,0,1)*.25
        weights[rows,chain[0]] = 1
        for n,b in enumerate(chain[1:],1):
            t = smooth(coords,levels[n]-.035,levels[n]+.035)
            if k==0:t = smooth(coords,levels[n-1],levels[n]+.03)
            weights[rows,chain[n-1]] -= t
            weights[rows,b] = t
    if name == 'ashmaw':
        # The front and rear panels hang from the belt. Binding opposite
        # edges of a single panel to separate knees makes it stretch on leaps.
        fall = (y>.23) & leg & ((x<-.061) | (x>.065)) & (outward<.084)
        hip = .82*smooth(outward[fall],.084,.022)
        weights[fall] *= (1-hip[:,None])
        weights[fall,0] += hip
        limb[fall & (outward<.044)] = 0
        along[fall & (outward<.044)] = 0
    elif name not in ('dogman','mantid','grey'):
        # Keep the central apron hanging from the belt in a wide stance.
        fold = leg & (y>j[0,1]-.245) & (outward<.078)
        hip = .83*smooth(outward[fold],.078,.019)
        weights[fold] *= (1-hip[:,None])
        weights[fold,0] += hip
        limb[fold & (outward<.031)] = 0
        along[fold & (outward<.031)] = 0
    if name in ('devil','draconian'):
        weights[wing] = 0
        weights[wing,3] = 1
    if name in ('devil','reptile','draconian','lizard'):
        weights[tail] = 0
        weights[tail,24] = 1
        for n in range(25,len(j)):
            blend = smooth(-x[tail],-j[n,0]-.069,-j[n,0]+.069)
            weights[tail,n-1] -= blend
            weights[tail,n] = blend
    if name in ('rimejaw','goatman','devil','frostseer','bockfot','visitor','skeleton','bones','hexer','draugr',
                'quiet','dogman','werewolf','wendigo','grey','mantid','veil'):
        weights[heads] = 0
        weights[heads,5] = 1
    weights = np.maximum(0,weights)
    _,merged = np.unique(p.round(4),axis=0,return_inverse=True)
    merged = merged.reshape(-1)
    edges = merged[idx.astype(int)]
    a,b = edges.ravel(),edges[:,[1,2,0]].ravel()
    dense = np.zeros((merged.max()+1,len(j)))
    np.add.at(dense,merged,weights)
    dense /= dense.sum(1,keepdims=True)
    for _ in range(6):
        temp = np.zeros_like(dense)
        np.add.at(temp,a,dense[b])
        dense = .62*dense + .38*temp/np.maximum(temp.sum(1,keepdims=True),1)
    w = dense[merged]
    joints = np.argsort(-w,axis=1)[:,:4]
    compact = np.take_along_axis(w,joints,axis=1)
    quant = np.rint(compact/compact.sum(1,keepdims=True)*255).astype('u1')
    quant[:,0] = 255-quant[:,1:].sum(1)
    return joints,quant,limb,along

# Palm centres and pitch of the grip in the bind pose.
PALMS = {
    'king': (-.007,.733,.421,.51),
    'vampire': (-.013,.746,.424,.52),
    'visitor': (-.036,.637,.427,.79),
    'goatman': (-.002,.521,.465,.52),
    'veil': (-.027,.758,.416,.81),
    'troll': (-.026,.60,.455,.54),
    'draugr': (.009,.706,.454,.72),
    'goblin': (-.05,.765,.473,.62),
    'hollow': (-.02,.758,.448,.85),
    'hexer': (-.034,.772,.432,.49),
    'quiet': (-.022,.762,.425,.86),
    'bones': (-.027,.801,.458,.68),
    'skeleton': (-.024,.711,.46,.82),
}

def grip(name,p,normal,uv,idx,J,W,limb,along):
    # Palm dimensions measured on each scan. Fold the four fingers
    # around a common axis, then oppose the thumb across the index finger.
    priest = name == 'cantor'
    x0,y0,z0 = (-.018,.721,.411) if priest else (-.016,.776,.443)
    guard = name == 'ashguard'
    if guard: x0,y0,z0 = (-.003,.723,.402)
    croc = name == 'reptile'
    scout = name == 'lizard'
    if scout: x0,y0,z0 = (-.004,.736,.422)
    ram = name == 'bockfot'
    if ram: x0,y0,z0 = (.009,.698,.408)
    frost = name == 'jotun'
    if frost: x0,y0,z0 = (.021,.574,.416)
    if croc: x0,y0,z0 = (-.066,.783,.489)
    angle = .57 if ram else .61 if frost else .52 if croc else .98 if priest else .7 if guard else .77
    radius = .026 if frost else .018
    # Keep a relaxed half-curl in the free hand instead of straight T fingers.
    split = .041 if scout else .043 if ram else .067 if frost else -.039 if croc else .016 if guard else .001
    if name in PALMS:
        x0,y0,z0,angle = PALMS[name]
        split = x0+.025
        if name == 'troll': radius = .031
        if name == 'goatman': radius = .024
    cuff = .43 if name == 'goatman' else .51
    free = (p[:,1]>cuff) & (p[:,2] < -z0) & (p[:,0] < split)
    arc = .073 if priest else .051
    bend = (-p[free,2]-z0)/arc
    r = p[free,1]-y0+arc
    p[free,1] = y0-arc+r*np.cos(bend)
    p[free,2] = -z0-r*np.sin(bend)
    ny,nz = normal[free,1],normal[free,2]
    normal[free,1] = ny*np.cos(bend)+nz*np.sin(bend)
    normal[free,2] = nz*np.cos(bend)-ny*np.sin(bend)
    hand = (p[:,1]>cuff) & (p[:,2] > z0-.037)
    fingers = hand & (p[:,2] > z0) & (p[:,0] < split)
    thumb = hand & (p[:,0] >= split)
    theta = np.clip((p[fingers,2]-z0)/radius,0,3.55)
    r = p[fingers,1]-y0+radius
    p[fingers,1] = y0-radius+r*np.cos(theta)
    p[fingers,2] = z0+r*np.sin(theta)
    ny,nz = normal[fingers,1],normal[fingers,2]
    normal[fingers,1] = ny*np.cos(theta)-nz*np.sin(theta)
    normal[fingers,2] = ny*np.sin(theta)+nz*np.cos(theta)
    fold = smooth(p[thumb,0],split,split+.024)
    p[thumb,1] -= .019*fold
    p[thumb,2] += .005*fold
    p[thumb,0] -= .012*fold
    # Twist the forearm gradually into a forward grip. Both weapon and
    # closed hand are rigid from the wrist beyond the cuff.
    twist = (p[:,1]>cuff)*angle*smooth(p[:,2],z0-.115,z0-.031)
    centre = np.array([x0,y0,z0])
    def rotate(v,a):
        x,y=v[:,0].copy(),v[:,1].copy()
        v[:,0] = x*np.cos(a)-y*np.sin(a)
        v[:,1] = x*np.sin(a)+y*np.cos(a)
    rotate(normal,twist)
    p -= centre
    rotate(p,twist)
    p += centre
    J[hand] = [14,0,0,0]
    W[hand] = [255,0,0,0]

    # Closed, tapered rings along X; final two columns of each station
    # specify offsets for the swept blade and the three crown supports.
    pts,faces,finish = [],[],[]
    metal,bronze,gold,hide = 0x2def,0x2964,0x2fc7,0x4522
    def profile(col, rows, n=8):
        start = len(pts)
        for i,row in enumerate(rows):
            x,h,w,*offset = row
            dy,dz = offset or (0,0)
            for k in range(n):
                t = np.pi*2*k/n
                pts.append([x,dy+h*np.cos(t),dz+w*np.sin(t)])
                finish.append(col)
                if i:
                    a,b=start+(i-1)*n+k,start+(i-1)*n+(k+1)%n
                    faces.extend([[a,b,a+n],[b,b+n,a+n]])
        end = len(pts)-n
        for k in range(1,n-1):
            faces.extend([[start,start+k+1,start+k],[end,end+k,end+k+1]])
    profile(hide,[(-.13 if priest else -.07,.011,.011),(.19 if priest else .064,.011,.011)])
    for x in [-.062,.039]:
        profile(gold,[(x-.005,.012,.012),(x,.016,.016),(x+.005,.012,.012)])
    if name == 'skeleton':
        # A leaf-shaped gladius with a cast pommel, guard and worn central ridge.
        profile(bronze,[(-.102,.003,.003),(-.085,.024,.024),(-.066,.014,.014)])
        profile(gold,[(.039,.014,.018),(.054,.024,.058),(.067,.016,.045),(.073,.01,.024)])
        for col,w,h in [(0x2def,1,.009),(0x28ac,.46,.012)]:
            profile(col,[(x,h*r/.031,r*w) for x,r in [(.065,.033),(.156,.026),(.278,.033),(.321,.031),(.411,.001)]],4)
    elif name == 'king':
        # The ossuary mace. Gold ribs surround a dark iron head, with a
        # bone crown and a garnet set into a slender counterweight.
        profile(0x2432,[(-.19,.015,.015),(.31,.013,.013)],10)
        for t in [-.181,-.103,.091,.206,.28]:
            profile(gold,[(t-.009,.016,.016),(t,.022,.022),(t+.009,.016,.016)])
        profile(0x3812,[(-.224,.004,.004),(-.203,.024,.024),(-.185,.015,.015)])
        profile(0x2456,[(.227,.023,.023),(.278,.066,.066),(.349,.048,.048),(.401,.001,.001)])
        for angle_rad in np.arange(6)*np.pi/3:
            for tone,rows in [(gold,[(.197,.01,.001),(.286,.07,.021),(.335,.057,.015),(.358,.04,.003)]),
                              (0x1edb,[(.317,.057,.014),(.373,.074,.009),(.417,.072,.001)])]:
                profile(tone,[(x,w,w,r*np.cos(angle_rad),r*np.sin(angle_rad)) for x,r,w in rows],5)
    elif name == 'goatman':
        # Blackthorn's hooked wood axe. A dark wedged body and a broad
        # polished bevel sit on an iron-bound haft with a split butt.
        profile(0x4631,[(-.137,.022,.023),(.282,.018,.018),(.342,.022,.024)])
        for t in [-.124,.204,.325]:
            profile(0x2643,[(t-.012,.022,.024),(t+.012,.023,.025)])
        profile(0x2544,[(.24,.026,.057),(.316,.026,.064)],6)
        for tone,height,length in [(0x2334,.021,1),(metal,.011,1.14)]:
            profile(tone,[(x,height*c,w*length,0,-w*.94*length) for x,w,c in [
                (.132,.062,.02),(.172,.069,.29),(.233,.04,.69),(.274,.058,1),
                (.319,.072,.58),(.361,.067,.01)]],6)
    elif name == 'vampire':
        # Scarlet sabre with a swept basket hilt and a thin silver fuller.
        profile(0x3e13,[(-.109,.002,.002),(-.082,.019,.019),(-.069,.012,.012)])
        profile(0x2435,[(.038,.017,.024),(.057,.009,.054),(.068,.005,.028)])
        profile(gold,[(x,r,r,0,z) for x,r,z in [
            (-.079,.004,0),(-.047,.005,.033),(.022,.007,.044),(.058,.006,.04)]],5)
        for tone,height,width in [(metal,.005,1),(0x2913,.008,.66)]:
            profile(tone,[(x,height*w/.014,w*width,0,z) for x,w,z in [
                (.05,.014,0),(.129,.017,0),(.31,.012,.026),(.393,.011,.054),(.448,.001,.094)]],4)
    elif name == 'visitor':
        # A tuning fork: pale ion core, two offset dark ceramic vanes.
        profile(0x2466,[(.036,.016,.012),(.073,.021,.034),(.089,.014,.025)])
        profile(0x33fb,[(.076,.013,.018),(.174,.012,.01),(.261,.002,.001)],6)
        for sign in (-1,1):
            profile(metal,[(x,r,r,0,z*sign) for x,r,z in [
                (.045,.007,.012),(.09,.013,.038),(.165,.008,.031),(.23,.001,.019)]],5)
    elif name == 'veil':
        # The sacrificial bodkin has a forked brass guard and a swept
        # obsidian blade with a thin silver edge along its outer curve.
        profile(gold,[(-.095,.003,.003),(-.082,.021,.021),(-.065,.01,.01)])
        for sign in (-1,1):
            profile(bronze,[(x,r,r,0,z*sign) for x,z,r in [
                (.039,0,.013),(.058,.024,.01),(.052,.047,.008),(.036,.065,.001)]],6)
        for tone,w,h in [(metal,1,.005),(0x2234,.8,.009),(gold,.19,.011)]:
            profile(tone,[(x,h*r/.023,w*r,0,z+r*(w-1)) for x,r,z in [
                (.055,.016,0),(.107,.023,.005),(.197,.018,.031),(.254,.011,.061),(.302,.001,.108)]],4)
    elif name == 'bones':
        # Forward hook with a narrow iron spine.
        profile(0x2821,[(.042,.016,.04),(.056,.013,.047),(.067,.01,.017)])
        for col,w,h in [(metal,1,.006),(0x2743,.69,.01)]:
            profile(col,[(x,h,r*w,0,z+r*(1-w)) for x,r,z in [
                (.054,.014,0),(.143,.019,.016),(.223,.037,.018),(.278,.032,-.004),(.31,.001,-.07)]],4)
    elif name == 'troll':
        # A piece of uprooted oak strapped with iron bands.
        profile(0x4631,[(-.125,.03,.029),(-.07,.022,.021),(.083,.017,.02),(.26,.061,.069),
                        (.386,.086,.084,0,.027),(.426,.061,.055,0,.043)],9)
        for x,r,z in [(-.09,.027,0),(.242,.071,0),(.37,.087,.024)]:
            profile(0x2555,[(x+d,r,r,0,z) for d in (-.014,.014)],9)
        for a in range(7):
            t = a*np.pi*2/7
            profile(0x4741,[(x,r,r,np.cos(t)*s,np.sin(t)*s+z) for x,r,s,z in [
                (.24,.003,.055,0),(.326,.017,.07,.017),(.391,.011,.077,.03),(.442,.003,.054,.044)]],5)
    elif name == 'draugr':
        profile(0x4621,[(-.158,.013,.013),(.325,.014,.014),(.34,.02,.02)])
        for x in [-.147,.206,.251,.316]:
            profile(bronze,[(x-.009,.018,.018),(x,.023,.023),(x+.009,.016,.016)])
        for tone,height,length in [(0x2345,.024,1),(metal,.011,1.12)]:
            profile(tone,[(x,height*c,w*length,0,-w*.75*length) for x,w,c in [
                (.126,.084,.02),(.18,.069,.29),(.26,.044,.9),(.3,.046,1),(.331,.059,.78),(.37,.082,.01)]],6)
    elif name == 'quiet':
        # A blued slide, low iron sights and separate suppressor.
        profile(0x2223,[(-.065,.017,.014),(.049,.016,.014)],6)
        profile(0x2334,
                [(.034,.009,.061,0,-.041),(.057,.014,.061,0,-.041)],4)
        profile(0x2112,[(.039,.01,.04,0,-.135),(.057,.01,.04,0,-.135)],6)
        profile(0x2556,[(.057,.005,.006,0,-.092),(.063,.004,.004,0,-.092)],4)
    elif name == 'hexer':
        # Crozier of the plague raven with a caged ember.
        profile(0x4311,[(-.342,.009,.009),(.313,.011,.012)])
        for x in [-.329,.242,.286]:
            profile(bronze,[(x-.008,.012,.012),(x,.019,.019),(x+.008,.012,.012)])
        profile(0x3f82,[(.298,.009,.009),(.344,.028,.028),(.376,.002,.003)],6)
        for a in range(3):
            t = a*np.pi*2/3
            profile(gold,[(x,r,r,np.cos(t)*s,np.sin(t)*s) for x,r,s in [
                (.264,.009,.006),(.33,.009,.041),(.366,.006,.034),(.41,.002,.039)]],5)
    elif name == 'goblin':
        profile(bronze,[(.036,.014,.038),(.051,.018,.035)])
        for tone,r,w in [(0x2743,.013,.8),(metal,.006,1)]:
            profile(tone,[(x,r,h*w,0,z) for x,h,z in [
                (.046,.018,0),(.083,.029,-.016),(.13,.027,-.006),(.19,.035,-.028),(.234,.047,-.031),
                (.236,.027,-.018),(.25,.023,-.01),(.274,.002,.009)]],4)
    elif name == 'hollow':
        profile(0x4531,[(-.107,.018,.018),(.208,.013,.013),(.229,.017,.017)])
        profile(0x2555,[(.16,.021,.023),(.201,.021,.023),(.227,.018,.023)])
        profile(metal,[(.134,.003,.029,0,-.065),(.176,.011,.046,0,-.041),
                       (.223,.014,.046,0,-.045),(.244,.001,.012,0,-.08)],4)
    elif priest:
        profile(bronze,[(-.16,.003,.003),(-.132,.018,.018),(-.108,.011,.011)])
        profile(bronze,[(.085,.012,.012),(.16,.015,.015),(.192,.031,.031),(.21,.017,.017)])
        profile(gold,[(.151,.018,.018),(.16,.02,.02),(.17,.019,.019)])
        profile(0x3f82,[(.2,.009,.009),(.242,.032,.032),(.314,.001,.001)],6)
        for k in range(4):
            a = k*np.pi/2
            profile(gold,[(x,w,w,r*np.cos(a),r*np.sin(a))
                    for x,r,w in [(.181,.013,.009),(.222,.043,.008),(.255,.044,.006),(.289,.027,.001)]],5)
    elif ram:
        # Fluted head of a blackened iron sceptre. Six tapering flanges.
        profile(0x2323,[(-.16,.009,.009),(-.14,.017,.017),(-.12,.011,.011),(.267,.014,.014),(.34,.027,.027)])
        for x in [-.12,.178,.254,.343]:
            profile(gold,[(x-.007,.014,.014),(x,.023,.023),(x+.008,.014,.014)])
        profile(0x2933,[(.259,.019,.019),(.318,.04,.04),(.35,.028,.028),(.407,.002,.002)],6)
        for t in np.arange(6)*np.pi/3:
            profile(bronze,[(x,w,w,r*np.cos(t),r*np.sin(t))
                    for x,r,w in [(.25,.01,.004),(.286,.049,.011),(.326,.058,.015),(.383,.068,.001)]],4)
    elif frost:
        # Frost-forged bearded axe: two collars, a thick haft and ice edge.
        profile(0x4632,[(-.19,.014,.014),(.34,.012,.012),(.378,.017,.017)])
        for x in [-.186,.22,.266,.372]:
            profile(gold,[(x-.01,.015,.015),(x,.022,.022),(x+.009,.016,.016)])
        for tone,width,length in [(0x2545,.025,.97),(0x28ad,.021,1.04),(0x5bdf,.012,1.11)]:
            profile(tone,[(x,width*c,w*length,0,-w*.78*length) for x,w,c in [
                (.172,.081,.04),(.225,.071,.38),(.291,.054,.82),(.32,.058,1),
                (.354,.064,.92),(.394,.072,.44),(.428,.089,.03)]],6)
    elif croc:
        profile(bronze,[(-.104,.006,.003),(-.081,.02,.018),(-.065,.01,.01)])
        profile(gold,[(.043,.012,.02),(.059,.017,.061),(.07,.013,.047),(.086,.01,.015)])
        # Obsidian inner edge and a bronze spine curve around the forearm.
        for color,h,w in [(0x2345,.009,1),(gold,.013,.28)]:
            profile(color,[(x,h*r/.034,r*w,0,z) for x,r,z in [
                (.066,.016,0),(.12,.027,.02),(.19,.035,.041),(.245,.037,.034),
                (.284,.031,-.001),(.321,.018,-.054),(.331,.001,-.109)]],4)
    elif guard:
        # Gilded ferrules and a sickle sword with a hooked cutting edge.
        profile(gold,[(-.094,.005,.005),(-.081,.016,.016),(-.067,.01,.01)])
        profile(bronze,[(.043,.01,.012),(.053,.017,.041),(.063,.012,.025),(.074,.006,.011)])
        profile(gold,[(.054,.018,.043),(.058,.016,.042)])
        blade_rows = [(.064,.012,0),(.137,.012,0),(.174,.019,-.016),(.217,.034,-.043),
                      (.268,.039,-.049),(.315,.032,-.039),(.366,.022,-.007),(.409,.001,.047)]
        profile(metal,[(x,.009 if w>.01 else .001,w,0,z) for x,w,z in blade_rows],4)
        profile(bronze,[(x,.011 if w>.01 else .001,w*.34,0,z) for x,w,z in blade_rows],4)
        profile(gold,[(x,.004,max(.001,w*.1),0,z-w*.9) for x,w,z in blade_rows],4)
    else:
        profile(bronze,[(-.093,.004,.004),(-.079,.018,.018),(-.065,.01,.01)])
        profile(gold,[(.046,.01,.02),(.052,.017,.052),(.061,.012,.044),(.07,.009,.02)])
        profile(metal,[(.064,.006,.02),(.102,.009,.027),(.187,.007,.022,0,.009),
                       (.244,.005,.014,0,.025),(.295,.001,.001,0,.057)],4)
        profile(bronze,[(.064,.009,.01),(.102,.011,.008),(.187,.009,.003,0,.009),(.244,.006,.001,0,.025)],4)

    blade = np.asarray(pts)
    blade[:,1] -= radius
    rotate(blade,angle)
    blade += centre
    triangles = np.asarray(faces)
    a,b,c = blade[triangles].transpose(1,0,2)
    normals = np.zeros_like(blade)
    np.add.at(normals,triangles,np.cross(b-a,c-a)[:,None,:])
    normals /= np.maximum(1e-8,np.linalg.norm(normals,axis=1,keepdims=True))
    count = len(pts)
    return (np.vstack([p,blade]),np.vstack([normal,normals]),np.vstack([uv,np.zeros((count,2))]),
            np.vstack([idx,triangles+len(p)]),np.vstack([J,np.tile([14,0,0,0],(count,1))]),
            np.vstack([W,np.tile([255,0,0,0],(count,1))]).astype('u1'),
            np.append(limb,np.full(count,3)),np.append(along,np.full(count,.82)),finish)

def fracture(p,limbs,J,along,held=0):
    # Principal-axis bisection keeps each fragment within one severable limb.
    # Record the long axis and capsule extents for rolling on uneven ground.
    groups = []
    part = np.zeros((len(p),4),dtype='<u2')
    part[:,0] = limbs
    part[:,2] = np.rint(np.clip(along,0,1)*65535)
    for limb,n in enumerate([12,8,7,7,7,7]):
        body = np.flatnonzero(limbs==limb)
        weapon = limb == 3 and held>0
        if weapon: n-=1
        cells = [body[:-held] if weapon else body]
        assert cells[0].size>n
        for _ in range(n-1):
            cells.sort(key=len)
            ids = cells.pop()
            v = p[ids]
            axis = np.linalg.eigh(np.cov(v.T))[1][:,-1]
            cells.extend(np.array_split(ids[np.argsort(v @ axis)],2))
        if weapon: cells.append(body[-held:])
        for ids in cells:
            v = p[ids]
            c = v.mean(0)
            a = np.linalg.eigh(np.cov(v.T))[1][:,-1]
            h = np.percentile(abs((v-c)@a),93)
            width = np.median(np.linalg.norm((v-c)-np.outer((v-c)@a,a),axis=1))
            part[ids,1] = len(groups)
            groups.append(dict(c=c.round(5).tolist(),a=a.round(5).tolist(),h=round(max(.008,float(h)),5),
                w=round(max(.004,float(width)),5),l=limb,b=int(np.argmax(np.bincount(J[ids,0])))))
    return part,groups

def pack(folder, path, joints, fragments, pictures, small):
    attrs = [('index','SCALAR',5123,False),('POSITION','VEC3',5122,True),('NORMAL','VEC3',5120,True),
        ('TEXCOORD_0','VEC2',5123,True),('JOINTS_0','VEC4',5121,False),('WEIGHTS_0','VEC4',5121,True),('_PART','VEC4',5123,False)]
    extensions = ['KHR_mesh_quantization','EXT_texture_webp','EXT_meshopt_compression']
    tail = len(joints)>len(PARENTS)
    parents = PARENTS + ([0]+list(range(24,len(joints)-1)) if tail else [])
    extras = dict(joints=joints.round(5).tolist(),parents=parents,tail=24 if tail else -1,fragments=fragments)
    nodes = []
    views = []
    meshes = []
    accessors = []
    body = bytearray()
    def append(data):
        body.extend(b'\0'*(-len(body)%4))
        pos = len(body)
        body.extend(data)
        return dict(buffer=0,byteOffset=pos,byteLength=len(data))
    reserved = 0
    for name,lod in zip(('near','far'),json.loads((folder/'layout.json').read_text())):
        mesh = dict(attributes={},material=0)
        nodes.append(dict(name=name,mesh=len(meshes),skin=0))
        meshes.append(dict(name=name,primitives=[mesh]))
        for row,(attr,kind,component,normalized) in zip(lod,attrs):
            stride,n = row['stride'],row['n']
            ext = append((folder/row['key']).read_bytes())
            ext.update(byteStride=stride,count=n,mode=row['mode'])
            size = stride*n
            view = dict(buffer=1,byteOffset=reserved,byteLength=size,
                extensions={'EXT_meshopt_compression':ext},target=34963 if attr=='index' else 34962)
            acc = dict(bufferView=len(views),componentType=component,type=kind,count=n)
            if attr=='index': mesh['indices'] = len(accessors)
            else:
                mesh['attributes'][attr] = len(accessors)
                view['byteStride'] = stride
            if normalized: acc['normalized'] = True
            if attr=='POSITION':acc.update(min=[-32767,0,-32767],max=[32767]*3)
            accessors.append(acc)
            views.append(view)
            reserved += size+(-size)%4
    # The renderer reads the same bind frame from extras. Include the
    # ordinary glTF hierarchy so desktop editors can inspect it as well.
    bind = np.tile(np.eye(4,dtype='<f4'),(len(joints),1,1))
    bind[:,3,:3] = -joints
    skin = dict(joints=list(range(2,2+len(joints))),inverseBindMatrices=len(accessors),skeleton=2)
    accessors.append(dict(bufferView=len(views),componentType=5126,count=len(joints),type='MAT4'))
    views.append(append(bind.tobytes()))
    for i,origin in enumerate(joints):
        parent = parents[i]
        offset = origin-joints[parent] if parent>=0 else origin
        node = dict(name=NAMES[i] if i<24 else f"Tail{i-23}",translation=offset.round(6).tolist())
        children = [2+k for k,b in enumerate(parents) if b==i]
        if children:node['children']=children
        nodes.append(node)
    images,textures = [],[]
    pbr = dict(baseColorTexture=dict(index=0),metallicFactor=.0,roughnessFactor=.81)
    material = dict(pbrMetallicRoughness=pbr)
    size=512 if small else 1024
    for key,picture in pictures.items():
        dest = size if key=='colour' else max(256,size//2)
        pic = picture.resize((dest,dest),Image.Resampling.LANCZOS)
        if key=='surface':
            # Shader reads emission in R, not ambient occlusion.
            px = np.asarray(pic).copy()
            px[:,:,0] = 0
            pic = Image.fromarray(px)
            pbr.update(metallicRoughnessTexture=dict(index=len(images)),metallicFactor=1,roughnessFactor=1)
        if key=='normal': material['normalTexture'] = dict(index=len(images))
        out = io.BytesIO()
        pic.save(out,'WEBP',quality=86 if key=='colour' else 82,method=4)
        textures.append(dict(extensions={'EXT_texture_webp':dict(source=len(images))}))
        images.append(dict(name=key,mimeType='image/webp',bufferView=len(views)))
        views.append(append(out.getvalue()))
    body.extend(b'\0'*(-len(body)%4))
    buffers = [dict(byteLength=len(body)),dict(byteLength=reserved,extensions={'EXT_meshopt_compression':dict(fallback=True)})]
    meta = dict(asset=dict(version='2.0',generator='Zero Point Recalled / rig-breed'),scene=0,
        scenes=[dict(nodes=[0,1,2],extras=extras)],nodes=nodes,meshes=meshes,skins=[skin],
        extensionsUsed=extensions,extensionsRequired=extensions,buffers=buffers,bufferViews=views,
        accessors=accessors,materials=[material],images=images,textures=textures)
    text = json.dumps(meta,separators=(',',':')).encode()
    text+=b' '*(-len(text)%4)
    packed = struct.pack('<4sIIII',b'glTF',2,28+len(text)+len(body),len(text),0x4e4f534a)+text
    packed += struct.pack('<I4s',len(body),b'BIN\0')+body
    print(path,len(packed))
    assert len(packed)<1_000_000
    path.write_bytes(packed)

def anatomy(name):
    centre = [(0,.51,0),(0,.563,0),(0,.637,0),(0,.72,0),(0,.834,0),(.021,.884,0)]
    arm = [(0,.79,.046),(-.009,.774,.125),(-.015,.767,.269),(0,.769,.388),(.012,.769,.432)]
    leg = [(0,.51,.064),(.015,.287,.087),(-.025,.071,.097),(.053,.027,.108)]
    if name == 'acolyte':
        centre = [(0,.519,0),(0,.597,0),(0,.668,0),(-.007,.738,0),(-.009,.85,0),(.006,.905,0)]
        arm = [(-.01,.793,.045),(-.016,.784,.112),(-.027,.774,.267),(-.024,.776,.395),(-.022,.776,.438)]
        leg = [(0,.519,.058),(.017,.276,.093),(-.026,.061,.123),(.066,.03,.13)]
    elif name == 'cantor':
        centre = [(0,.459,0),(-.002,.538,0),(-.013,.607,0),(-.015,.679,0),(-.006,.797,0),(.011,.848,0)]
        arm = [(-.01,.744,.043),(-.017,.732,.109),(-.026,.728,.248),(-.023,.723,.369),(-.019,.72,.413)]
        leg = [(0,.459,.052),(.017,.248,.082),(-.017,.051,.108),(.076,.03,.124)]
    elif name == 'rimejaw':
        centre = [(-.065,.488,0),(-.057,.565,0),(-.035,.627,0),(-.012,.702,0),(.059,.76,0),(.13,.814,0)]
        arm = [(.002,.743,.044),(0,.741,.104),(-.005,.741,.265),(.004,.733,.403),(.014,.729,.473)]
        leg = [(-.059,.489,.061),(-.035,.29,.098),(-.074,.06,.121),(.012,.024,.139)]
    elif name == 'vampire':
        centre = [(0,.524,0),(.006,.59,0),(.005,.662,0),(.002,.734,0),(0,.86,0),(.012,.922,0)]
        arm = [(-.011,.805,.057),(-.016,.803,.116),(-.025,.753,.261),(-.005,.744,.389),(.016,.742,.444)]
        leg = [(0,.518,.058),(-.006,.276,.065),(-.036,.058,.07),(.045,.018,.074)]
    elif name == 'ashguard':
        centre = [(.012,.505,0),(.011,.565,0),(.008,.63,0),(.003,.693,0),(.008,.793,0),(.03,.85,0)]
        arm = [(-.004,.747,.047),(-.003,.742,.106),(-.012,.72,.24),(-.005,.721,.36),(.003,.722,.411)]
        leg = [(.01,.505,.055),(.018,.268,.062),(-.017,.052,.065),(.057,.023,.077)]
    elif name == 'goatman':
        centre = [(-.011,.477,0),(-.019,.564,0),(-.022,.628,0),(-.026,.705,0),(.025,.812,0),(.05,.871,0)]
        arm = [(-.035,.74,.056),(-.041,.743,.138),(-.043,.631,.309),(-.014,.55,.43),(.001,.518,.478)]
        leg = [(-.007,.476,.075),(.02,.261,.098),(-.066,.084,.109),(.027,.024,.123)]
    elif name == 'devil':
        centre = [(-.013,.456,0),(-.022,.524,0),(-.02,.593,0),(-.011,.662,0),(.002,.767,0),(.06,.815,0)]
        arm = [(-.026,.717,.064),(-.031,.714,.144),(-.032,.595,.299),(-.016,.516,.421),(.004,.464,.477)]
        leg = [(-.019,.447,.072),(.014,.252,.098),(-.053,.081,.109),(.055,.024,.122)]
    elif name == 'frostseer':
        centre = [(-.009,.522,0),(-.003,.586,0),(-.004,.642,0),(-.008,.722,0),(-.002,.835,0),(.008,.916,0)]
        arm = [(-.001,.753,.054),(-.002,.751,.12),(-.02,.751,.268),(-.001,.748,.416),(.016,.738,.471)]
        leg = [(-.008,.511,.055),(.002,.265,.074),(-.023,.074,.084),(.065,.024,.094)]
    elif name == 'king':
        centre = [(-.016,.494,0),(-.016,.558,0),(-.01,.63,0),(-.015,.716,0),(.001,.81,0),(.014,.876,0)]
        arm = [(-.02,.755,.046),(-.022,.758,.109),(-.038,.724,.249),(-.006,.733,.376),(.018,.73,.445)]
        leg = [(-.017,.489,.048),(-.01,.253,.061),(-.033,.046,.069),(.039,.015,.077)]
    elif name == 'reptile':
        centre = [(-.055,.49,0),(-.052,.59,0),(-.054,.684,0),(-.069,.76,0),(-.021,.88,0),(.05,.935,0)]
        arm = [(-.059,.817,.056),(-.083,.822,.137),(-.08,.785,.292),(-.059,.784,.433),(-.043,.78,.504)]
        leg = [(-.054,.492,.069),(-.027,.276,.089),(-.073,.078,.099),(.028,.024,.126)]
    elif name == 'jotun':
        centre = [(.012,.471,0),(.016,.54,0),(.012,.616,0),(-.003,.716,0),(.024,.827,0),(.029,.897,0)]
        arm = [(-.019,.769,.076),(-.031,.752,.159),(-.026,.659,.289),(.011,.599,.377),(.03,.551,.447)]
        leg = [(.013,.473,.083),(.034,.252,.093),(-.018,.068,.096),(.07,.024,.114)]
    elif name == 'bockfot':
        centre = [(0,.499,0),(-.002,.57,0),(-.002,.638,0),(-.003,.703,0),(.016,.792,0),(.046,.851,0)]
        arm = [(0,.739,.064),(.001,.719,.141),(.007,.7,.265),(.009,.697,.359),(.011,.697,.415)]
        leg = [(0,.481,.054),(.009,.27,.059),(-.031,.057,.071),(.024,.024,.074)]
    elif name == 'draconian':
        centre = [(0,.489,0),(-.009,.57,0),(-.004,.656,0),(.002,.751,0),(.014,.835,0),(.041,.91,0)]
        arm = [(0,.773,.06),(.004,.756,.127),(.005,.75,.274),(.009,.751,.41),(.017,.747,.461)]
        leg = [(-.011,.486,.061),(.013,.3,.085),(-.039,.078,.099),(.028,.024,.107)]
    elif name == 'lizard':
        centre = [(0,.489,0),(-.008,.57,0),(-.009,.66,0),(-.002,.752,0),(.004,.829,0),(.039,.913,0)]
        arm = [(0,.778,.06),(.004,.774,.125),(.006,.749,.273),(.007,.744,.39),(.004,.733,.432)]
        leg = [(0,.48,.054),(.004,.3,.076),(-.044,.074,.087),(.025,.025,.095)]
    elif name == 'bones':
        centre = [(-.016,.516,0),(-.019,.594,0),(-.019,.688,0),(-.024,.77,0),(-.008,.862,0),(.016,.925,0)]
        arm = [(-.027,.822,.054),(-.026,.808,.127),(-.024,.814,.287),(-.026,.805,.412),(-.024,.798,.471)]
        leg = [(-.018,.503,.064),(-.01,.285,.084),(-.032,.065,.114),(.029,.023,.12)]
    elif name == 'skeleton':
        centre = [(-.032,.472,0),(-.03,.535,0),(-.023,.619,0),(-.021,.705,0),(-.004,.793,0),(.011,.854,0)]
        arm = [(-.026,.746,.061),(-.029,.727,.139),(-.028,.718,.282),(-.027,.723,.402),(-.025,.709,.466)]
        leg = [(-.032,.461,.058),(-.011,.252,.069),(-.046,.058,.081),(.024,.022,.085)]
    elif name == 'rake':
        centre = [(-.023,.551,0),(-.025,.61,0),(-.019,.706,0),(-.014,.791,0),(.017,.87,0),(.053,.932,0)]
        arm = [(-.022,.842,.061),(-.032,.818,.13),(-.034,.82,.29),(-.035,.822,.404),(-.033,.812,.48)]
        leg = [(-.023,.532,.048),(-.007,.304,.073),(-.053,.066,.094),(.016,.026,.107)]
    elif name == 'visitor':
        centre = [(-.029,.43,0),(-.029,.493,0),(-.026,.544,0),(-.033,.613,0),(-.01,.717,0),(.039,.836,0)]
        arm = [(-.036,.644,.058),(-.036,.636,.112),(-.036,.644,.254),(-.033,.64,.366),(-.037,.632,.443)]
        leg = [(-.03,.42,.045),(-.009,.24,.048),(-.05,.048,.067),(.012,.02,.08)]
    elif name == 'troll':
        centre = [(-.041,.421,0),(-.038,.495,0),(-.042,.611,0),(-.049,.732,0),(.01,.803,0),(.053,.877,0)]
        arm = [(-.062,.799,.101),(-.063,.757,.189),(-.051,.676,.324),(-.036,.619,.425),(-.016,.587,.478)]
        leg = [(-.039,.411,.113),(-.01,.223,.126),(-.078,.075,.148),(.032,.036,.159)]
    elif name == 'goblin':
        centre = [(-.023,.49,0),(-.03,.556,0),(-.033,.638,0),(-.039,.751,0),(-.014,.838,0),(.026,.911,0)]
        arm = [(-.041,.82,.055),(-.045,.804,.131),(-.054,.783,.287),(-.05,.771,.422),(-.049,.761,.479)]
        leg = [(-.015,.48,.054),(-.001,.275,.082),(-.04,.062,.119),(.031,.024,.13)]
    elif name == 'hollow':
        centre = [(-.012,.507,0),(-.014,.568,0),(-.015,.665,0),(-.016,.763,0),(-.008,.84,0),(.006,.903,0)]
        arm = [(-.023,.809,.057),(-.025,.789,.121),(-.022,.768,.281),(-.019,.761,.403),(-.021,.76,.456)]
        leg = [(-.018,.497,.053),(-.02,.271,.075),(-.037,.044,.085),(.022,.023,.091)]
    elif name == 'hexer':
        centre = [(-.021,.498,0),(-.023,.556,0),(-.021,.656,0),(-.032,.754,0),(-.012,.838,0),(-.004,.91,0)]
        arm = [(-.035,.804,.054),(-.041,.786,.12),(-.029,.781,.268),(-.031,.776,.395),(-.033,.769,.438)]
        leg = [(-.022,.482,.065),(-.01,.266,.07),(-.028,.051,.098),(.031,.022,.11)]
    elif name == 'draugr':
        centre = [(-.012,.472,0),(-.016,.555,0),(-.017,.643,0),(-.015,.739,0),(.009,.826,0),(.032,.903,0)]
        arm = [(-.012,.79,.068),(-.016,.77,.15),(-.007,.727,.296),(.008,.71,.402),(.011,.705,.465)]
        leg = [(-.017,.461,.062),(-.004,.268,.083),(-.039,.067,.102),(.026,.023,.116)]
    elif name == 'quiet':
        centre = [(-.01,.487,0),(-.009,.56,0),(-.009,.652,0),(-.02,.744,0),(.001,.825,0),(.014,.89,0)]
        arm = [(-.022,.797,.051),(-.023,.779,.112),(-.028,.772,.255),(-.026,.762,.379),(-.021,.761,.422)]
        leg = [(-.013,.475,.052),(-.007,.263,.058),(-.021,.049,.074),(.04,.023,.078)]
    elif name == 'dogman':
        centre = [(-.036,.488,0),(-.039,.567,0),(-.039,.64,0),(-.038,.716,0),(.012,.79,0),(.063,.86,0)]
        arm = [(-.044,.774,.057),(-.051,.755,.137),(-.066,.7,.283),(-.056,.687,.408),(-.052,.678,.469)]
        leg = [(-.043,.474,.067),(-.01,.293,.091),(-.106,.102,.117),(-.021,.025,.134)]
    elif name == 'werewolf':
        centre = [(-.075,.471,0),(-.079,.55,0),(-.077,.647,0),(-.063,.744,0),(.016,.812,0),(.1,.877,0)]
        arm = [(-.076,.813,.073),(-.081,.781,.174),(-.092,.633,.267),(-.071,.512,.347),(-.066,.437,.441)]
        leg = [(-.077,.457,.087),(-.047,.264,.127),(-.116,.082,.144),(-.008,.032,.168)]
    elif name == 'wendigo':
        centre = [(-.015,.423,0),(-.019,.48,0),(-.022,.543,0),(-.022,.615,0),(.012,.696,0),(.035,.766,0)]
        arm = [(-.024,.655,.041),(-.026,.64,.094),(-.022,.642,.227),(-.018,.644,.342),(-.015,.636,.407)]
        leg = [(-.017,.416,.043),(.006,.24,.062),(-.063,.065,.074),(.003,.018,.079)]
    elif name == 'grey':
        centre = [(-.007,.509,0),(-.01,.564,0),(-.017,.639,0),(-.019,.736,0),(-.01,.831,0),(.01,.915,0)]
        arm = [(-.022,.803,.045),(-.023,.782,.098),(-.021,.765,.233),(-.024,.758,.354),(-.019,.756,.415)]
        leg = [(-.008,.502,.042),(.001,.271,.066),(-.036,.053,.085),(.037,.019,.092)]
    elif name == 'mantid':
        centre = [(-.022,.497,0),(-.022,.562,0),(-.023,.632,0),(-.014,.724,0),(.016,.82,0),(.043,.887,0)]
        arm = [(-.025,.783,.047),(-.025,.762,.114),(-.029,.756,.247),(-.014,.747,.367),(-.012,.744,.474)]
        leg = [(-.019,.485,.053),(.004,.293,.071),(-.054,.059,.089),(.029,.021,.107)]
    elif name == 'veil':
        centre = [(-.012,.513,0),(-.013,.576,0),(-.009,.653,0),(-.009,.739,0),(.001,.839,0),(.014,.912,0)]
        arm = [(-.017,.802,.045),(-.024,.78,.103),(-.033,.778,.244),(-.03,.768,.377),(-.027,.757,.419)]
        leg = [(-.012,.505,.057),(.002,.273,.072),(-.034,.058,.081),(.047,.021,.091)]
    elif name != 'ashmaw':
        raise ValueError(f'No bind landmarks for {name}. Use --inspect first.')
    out = list(centre)
    for chain in [arm,leg]:
        for side in (-1,1):
            out.extend((x,y,z*side) for x,y,z in chain)
    if name == 'devil':
        out.extend([(-.094,.43,0),(-.241,.371,0),(-.399,.31,0),(-.559,.29,0)])
    if name == 'reptile':
        out.extend([(-.128,.48,0),(-.234,.324,0),(-.344,.154,.02),(-.476,.07,.131)])
    if name == 'draconian':
        out.extend([(-.097,.46,0),(-.231,.266,0),(-.365,.092,0),(-.544,.039,0)])
    if name == 'lizard':
        out.extend([(-.11,.474,.018),(-.219,.338,.115),(-.351,.195,.266),(-.49,.082,.424)])
    return np.array(out)

def build(path):
    p,normal,uv,idx,pictures = source(path)
    if '--inspect' in sys.argv:
        print(path,p.shape,idx.shape,p.min(0),p.max(0),pictures.keys())
        inspect(p,path)
        return
    if path.stem == 'king':
        # Remove the radial bone fan, leaving the skull's own narrow diadem.
        x,y,z = p.T
        fan = (y>.941) | ((y>.778) & (abs(z)>.046)) | ((y>.812) & (x<-.045))
        idx = idx[~fan[idx].any(1)]
        keep,idx = np.unique(idx,return_inverse=True)
        p,normal,uv,idx = p[keep],normal[keep],uv[keep],idx.reshape(-1,3)
    if path.stem == 'rimejaw':
        # The scan includes a detached tab behind the belt. Drop the whole
        # island before skinning, including its vertices and wound samples.
        tab = (p[:,0]<-.15) & (abs(p[:,2])<.008) & (abs(p[:,1]-.51)<.022)
        assert tab.sum() == 16 and (tab[idx].any(1) == tab[idx].all(1)).all()
        idx = np.cumsum(~tab)[idx[~tab[idx].any(1)]] - 1
        p,normal,uv = p[~tab],normal[~tab],uv[~tab]
    j=anatomy(path.stem)
    J,W,limb,along = rig(p,idx,j,path.stem)
    skin_count = len(p)
    finish = []
    if path.stem in PALMS or path.stem in ('acolyte','cantor','ashguard','reptile','jotun','bockfot','lizard'):
        p,normal,uv,idx,J,W,limb,along,finish = grip(path.stem,p,normal.copy(),uv,idx,J,W,limb,along)
    part,fragments = fracture(p,limb,J,along,len(finish))
    if finish:
        part[-len(finish):,3] = finish
    if path.stem == 'ashmaw':
        part[(p[:,1]>.812) & (p[:,0]>.018) & (abs(p[:,2])<.075),3] = 0x6000
    with tempfile.TemporaryDirectory() as tmp:
        folder=Path(tmp)
        p.astype('<f4').tofile(folder/'p')
        idx.astype('<u4').tofile(folder/'i')
        assert abs(p).max()<=1, (path.stem, p.min(0), p.max(0))
        np.pad(np.rint(p*32767).astype('<i2'),((0,0),(0,1))).tofile(folder/'position')
        np.pad(np.rint(normal*127).astype('i1'),((0,0),(0,1))).tofile(folder/'normal')
        np.rint(uv.clip(0,1)*65535).astype('<u2').tofile(folder/'uv')
        J.astype('u1').tofile(folder/'joints')
        W.tofile(folder/'weights')
        part.tofile(folder/'part')
        subprocess.run(['node',str(BASE/'scripts/pack-breed.mjs'),tmp,str(skin_count)],check=True)
        for small in [False, True]:
            target = BASE/'public/media'/(path.stem+('.small.glb' if small else '.glb'))
            pack(folder,target,j,fragments,pictures,small)

if __name__=='__main__':
    for name in sys.argv[1:]:
        if not name.startswith('--'):build(Path(name))
