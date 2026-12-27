"""Small offline film renderer. All coordinates here are in metres, Y up.
Run from the root after 'node scripts/opening/scenery.mjs <working directory>'.
Needs moderngl (EGL), numpy, scipy, ffmpeg. Never shipped as a game dependency.
"""
from pathlib import Path
import math, struct, sys, json, os, subprocess as sp
import moderngl as gl
import numpy as np
from scipy.ndimage import gaussian_filter
from math import sin, cos, pi
here = Path(__file__).parent
tmp = Path(sys.argv[1])
a = np.asarray
norm = lambda v:v/np.linalg.norm(v)
def view(eye,at):
    z=norm(a(eye)-at)
    x=norm(np.cross([0,1,0],z))
    m=np.eye(4)
    m[:3,:3]=a([x,np.cross(z,x),z])
    m[:3,3]=-m[:3,:3]@eye
    return m
def persp(fov,aspect):
    y=1/math.tan(fov*pi/360)
    return np.array([[y/aspect,0,0,0],[0,y,0,0],[0,0,-1.00055,-.24],[0,0,-1,0]])
def colour(s):
    return (np.array([(s>>16)&255,(s>>8)&255,s&255])/255)**2.1
def model(name):
    return np.fromfile(tmp/(name+'.raw'),dtype='f4').reshape(-1,10)
def king():
    # Turn the real rig into a pair of recumbent-armed stone sentinels.
    d=Path('public/media/sun-king.glb').read_bytes()
    n=struct.unpack_from('<I',d,12)[0]
    f=json.loads(d[20:20+n])
    def read(i):
        b=f['accessors'][i];v=f['bufferViews'][b['bufferView']]
        return np.frombuffer(d,{5126:'<f4',5123:'<u2',5121:'u1'}[b['componentType']],offset=28+n+v.get('byteOffset',0)+b.get('byteOffset',0),count=b['count']*{'VEC3':3,'VEC4':4,'SCALAR':1,'VEC2':2}[b['type']]).reshape(b['count'],-1)
    p=read(0).copy();normal=read(1).copy()
    arms=np.array([any(u in f['nodes'][i]['name'] for u in ('Arm','Hand','ForeArm')) for i in f['skins'][0]['joints']])
    w=np.clip((np.abs(p[:,0])-.365)/.267,0,1)
    w=w*w*(3-2*w)
    w*=np.clip((p[:,1]-2.12)/.39,0,1)
    # Rotate weighted upper-arm descendants down. Preserve the headdress.
    for sign in (-1,1):
        ids=np.where((p[:,0]*sign>0)&(w>0))[0]
        angle=-.96*sign
        rot=np.array([[cos(angle),-sin(angle),0],[sin(angle),cos(angle),0],[0,0,1]])
        for data,pivot in [(p,[.485*sign,2.79,-.03]),(normal,[0,0,0])]:
            r=data[ids]-pivot
            data[ids]+=(r@rot.T-r)*w[ids,None]
    out=np.ones((len(p),10),dtype='f4')
    out[:,:3]=p
    out[:,3:6]=normal
    out[:,6:9]=colour(0x887d66)
    out[:,9]=3
    return out[read(5).ravel()]
def tr(m,pos,scale=1,yaw=0,c=None):
    v=m.copy()
    rot=a([[cos(yaw),0,sin(yaw)],[0,1,0],[-sin(yaw),0,cos(yaw)]],dtype='f4')
    v[:,:3]=(v[:,:3]*scale)@rot.T+pos
    v[:,3:6]=(v[:,3:6]/scale)@rot.T
    if c is not None:v[:,6:9]*=colour(c)
    return v
def grid(coords,c,kind):
    dx=np.gradient(coords,axis=1);dz=np.gradient(coords,axis=0)
    n=np.cross(dz,dx); n/=np.maximum(.0001,np.sqrt((n*n).sum(axis=-1,keepdims=True)))
    buf=np.ones((*coords.shape[:2],10),dtype='f4')
    buf[:,:,:3]=coords;buf[:,:,3:6]=n;buf[:,:,6:9]=c;buf[:,:,9]=kind
    ix=np.arange(coords.shape[0]*coords.shape[1]).reshape(coords.shape[:2])[:-1,:-1].ravel()
    k=coords.shape[1]
    return buf.reshape(-1,10)[(ix[:,None]+a([[0,k,k+1,0,k+1,1]])).ravel()]
def mesh(pts,tint,kind=1):
    p=a(pts,dtype='f4').reshape(-1,3,3)
    v=np.ones((len(p),3,10),dtype='f4')
    v[:,:,:3]=p
    v[:,:,3:6]=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0])[:,None]
    v[:,:,6:9]=tint
    v[:,:,9]=kind
    return v.reshape(-1,10)
def landscape(stage):
    rng=np.random.default_rng(stage+17)
    rand=rng.uniform
    parts=[]
    slabs=[model('slab'+str(i)) for i in range(5)]
    def stone(pos,s,yaw=0,c=0xffffff):parts.append(tr(slabs[rng.integers(5)],pos,s,yaw,c))
    def h(x,z):
        waves=np.sin(x*.32+np.sin(.39*z))*.34+.22*np.cos(.63*z-.14*x)+np.cos(x*.17+z*.13)*.5
        hills=np.sin(.066*x+.11*z)*1.7 + .84*np.sin(.137*x+.024*z)+.27*np.cos(.24*x+.082*z)
        r=np.sqrt(x*x+z*z)
        if stage==0: return np.maximum(-1.85,np.minimum(.12,-.18+np.abs(x)*.043-.172*(z+4)))+.35*waves*np.clip((r-7)*.07,0,1)+np.clip((-z-11)*.09,0,1)*(hills+1.4)
        if stage==1:return .26*waves+np.clip((r-15)*.058,0,1)*(1.03*hills+.45*waves)
        if stage==2:return -.046+np.minimum(1,np.maximum(0,(np.hypot((x-13)*1.12,z+9)-12)*.15))*(.28*waves+.31*hills)
        return .25*waves+np.clip((np.abs(x)-3)*.035,0,1)*(1.65*hills+.35*waves)
    ground=[0x69783d,0x697431,0xb0885b,0xc3894e][stage]
    for begin,end,step,wide in [(-50,45,.64,56),(-275,-48,3,255),(-65,58,4,270)]:
        x,z=np.meshgrid(np.linspace(-wide,wide,int(2*wide/step)+1),np.linspace(begin,end,int((end-begin)/step)+1))
        heights=h(x,z)
        if wide==270: heights=h(x,z)-3.5+np.clip((np.abs(x)-39)/24,0,1)*5.2
        elif begin<-60:
            heights+=np.clip((-z-50)/42,0,1)*((13+8*np.sin(x*.046+z*.082)+2.4*np.sin(x*.19+z*.22))+1.16*rng.normal(size=x.shape))*(1.15 if stage==0 else .69)
        parts.append(grid(np.stack([x,heights,z],-1),colour(ground)*(1+rand(-.12,.12,x.shape))[:,:,None],4))
    # Layered spires with cut, irregular branch ends and separated whorls.
    def tree(x,z,H):
        y=h(x,z)-.1
        L=8 if H>5 else 5
        points=[];tints=[]
        for i in range(L):
            top=y+H*(.30+.7*(i+1)/L)
            width=.205*H*(1-.82*i/L)
            base=top-H*(.48-i/L*.21)
            for k in range(9):
                def pt(k):
                    a=k*(2*pi/9)+i*1.95
                    r=width*(.79+.37*cos(k*8.95+i))
                    return [x+r*sin(a),base+.084*H*cos(k*5.7+i),z+r*cos(a)]
                points.extend([pt(k),pt(k+1),[x,top,z]])
                tints.append(colour(0x385d44)*(.61+rand(0,.35)+.32*i/L))
        parts.append(mesh(points,a(tints)[:,None],5))
    if stage==0:
        for i in range(260):
            x,z=rand(-45,45),rand(-62,4)
            if z<-15 or abs(x)>12+3*sin(.7*z): tree(x,z,rand(2,8.2))
        for name,x,z,yaw in [('forge',-5.7,-8.6,.41),('home',-.35,-11.2,.04),('stash',5.5,-8.1,-.38),('shop',10,-6.8,-1.1),('questboard',-10.4,-5.7,.8),('observatory',-6.3,-13.5,.57)]:
            parts.append(tr(model(name),(x,h(x,z),z),1,yaw))
        # Wooden footbridge over the narrow outlet on the left.
        for k in range(18):
            r=k/17
            stone((-8.8+5*r,.28+.37*sin(r*pi),1),(.34,.18,1.93),0,0xb28157)
            if k%4==0:
                for side in (-1,1):stone((-8.8+5*r,.37+.37*sin(r*pi),1+side*.85),(.21,1.3,.22),0,0x9b7751)
        for k in range(110):
            x=rand(-17,17);z=rand(-4,-2)+.18*abs(x)
            stone((x,h(x,z)-.07,z),rand(.18,.95)*a([1,.5,.75]),rand(-3,3),0x9c9084)
    if stage==1:
        for n,r,height in [(30,13,4.2),(10,6.45,6.9)]:
            for j in range(n):
                b=j*2*pi/n
                if n==30 and j in [7,11,15,20,21,24,28]:continue
                if n==10:b+=.12 if j%2==0 else -.12
                x,z=r*sin(b),r*cos(b)
                y=height+rand(-.17,.17)
                stone((x,h(x,z)+y/2-.14,z),[2.15 if n==30 else 2.38,y+.3,1.47],b,0xa9aca5)
                if (n==30 and j not in [2,3,6,9,10,14,16,19,23,26,27]) or (n==10 and j%2==0):
                    angle=b+(pi/n if n==30 else pi/n-.12)
                    stone((r*sin(angle),height+.41,r*cos(angle)),[3.68 if n==30 else 4.65,1.1,1.61],angle,0x98988d)
        for _ in range(120):
            b,r=rand(-pi,pi),rand(7,22)
            x,z=r*sin(b),r*cos(b)
            stone((x,h(x,z),z),rand(.22,1.2)*a([1,.48,.78]),b,0x777e68)
    if stage<2:
        # Blades cast in a clump; taper and lean into the prevailing breeze.
        n=46000 if stage else 17000
        x,z=rand(-23,23,n),rand(-22,26,n)
        y=h(x,z)
        if stage==0:y=np.where(y<0,-1.,y)
        height=rand(.07,.55,n) * (1 if stage else .62)
        wd=height*rand(.046,.2,n)
        foot=np.stack([x,y-.025,z],-1)
        side=np.stack([wd,wd*0,.2*wd],-1)
        tip=foot+np.stack([height*.46,height,wd],-1)
        pts=np.stack([foot-side,foot+side,tip],axis=1)
        col=colour(0x91a94d)*rand(.23,1.39,n)[:,None,None]
        parts.append(mesh(pts,col,6))
    if stage==2:
        parts.append(model('tepe'))
        for i in range(330):
            x,z=rand(-12,39),rand(-36,17)
            if np.hypot(x-13,z+9)>11: stone((x,h(x,z),z),rand(.09,1.05)*a([1,.67,.95]),rand(-pi,pi),0xd6b48f)
    if stage==3:
        # Raking light catches each of the courses, polished upper cap remaining.
        for cx,cz,R,H in [(0,-98,53,69),(-86,-133,41,53),(79,-125,32,41)]:
            for k in range(114):
                r=R*(1-k/114);s=R*(1-(k+1)/114)
                lower=k*H/114
                for j in range(4):
                    def pt(r,a,y): return [cx+1.41421*r*sin(j*pi/2+.24+a),y,cz+1.41421*r*cos(j*pi/2+.24+a)]
                    l=pt(r,0,lower);m=pt(r,pi/2,lower)
                    q=pt(s,pi/2,lower+H/114);p=pt(s,0,lower+H/114)
                    edge1=pt(r,0,lower+H/114);edge2=pt(r,pi/2,lower+H/114)
                    parts.append(mesh([p,edge1,edge2,p,edge2,q],colour(0xd19c63),7))
                    p,q=edge1,edge2
                    parts.append(mesh([l,m,q,l,q,p],colour(0xf2bd69 if k>103 else 0xc49965)*rand(.84,1.08),7))
        statue=king()
        for side in [-1,1]:
            for i,z in enumerate([8,-10,-29]):
                x=side*(9 if i==0 else 10)
                S=4.2 if i==0 else 3.25
                for j in range(4):stone([x,.32+j*.58,z],[S*(2.4-.17*j),.94,S*(1.6-.13*j)],0,0xb09479)
                parts.append(tr(statue,[x,2.22,z],S,-side*.89))
            for i in range(32):
                z=14-1.6*i
                for j in range(2):
                    stone([side*4.6,j*.64,z],[1.24,.84,1.63],0,0xaf8e60)
                if i%5==1:stone([side*4.6,1.63,z],[.82,1.32,.82],0,0x665342)
    return np.vstack(parts).astype('f4')
vertex="""#version 330
uniform mat4 vp,light; uniform float clock;
in vec3 pos, normal, tint; in float mode;
out vec3 world,n,base;out float k;out vec4 sunPosition;
void main(){
 world=pos;
 if(mode==6. && gl_VertexID%3==2)world.x+=.057*sin(clock*2.+pos.x*1.1+pos.z*.57);
 gl_Position=vp*vec4(world,1.);
 sunPosition=light*vec4(world,1.);
 n=normalize(normal);base=tint;k=mode;
}"""
atmosphere="""
uniform vec3 sun,eye,haze,sunColour,zenith;uniform sampler2D grain;
uniform float density,clock;uniform int stage;
float noise(vec2 p){return texture(grain,p).r;}
vec3 air(vec3 ray){
 float u=max(dot(ray,sun),0.);
 float h=max(.0,ray.y);
 vec3 c=mix(haze,zenith,1.-exp(-h*4.2));
 vec2 p=ray.xz/(h+.09)*.054+vec2(clock*.002,0.);
 float w=.54*noise(p)+.31*noise(p*2.7)+.15*noise(p*7.1);
 float clouds=smoothstep(.42,.775,w)*smoothstep(.0,.13,h);
 c=mix(c,c*.56+sunColour*pow(u,17.)*.11,clouds);
 c+=sunColour*(pow(u,16.)*.24+pow(u,290.)*.49+smoothstep(.99978,.99986,u)*7.5)*(1.-.84*clouds);
 return c;
}
"""
fragment="""#version 330
"""+atmosphere+"""
in vec3 world,n,base;in float k;in vec4 sunPosition;
uniform sampler2DShadow shadows;
out vec4 frag;
void main(){
 if(stage==0 && eye.y<0. && world.y<0.) discard;
 vec3 N=normalize(n),to=world-eye;
 vec3 V=normalize(to);
 vec2 p=world.xz+world.y*vec2(.33,1.31);
 vec3 samples=texture(grain,p*.083).rgb;
 float grainy=samples.g-.5;
 float m=(samples.r-.5)*.8+grainy*.57+(samples.b-.5)*.47;
 if (k==3.)m+=.093*sin(32.*world.y+noise(p*.09));
 if(k>6.5)m-=smoothstep(.47,.5,abs(fract(world.y*1.65)-.5))*.31;
 if(k==6.) N=normalize(vec3(grainy,.8,m+.41));
 float diff=dot(N,sun);
 vec3 uv=sunPosition.xyz*.5+.5;
 uv.z-=max(.00024,.000075+.00027*(1.-abs(diff)));
 float sh=texture(shadows,uv); if(any(greaterThan(abs(uv.xy-.5),vec2(.497)))) sh=1.;
 float lambert=max(0.,diff)*sh;
 float d=length(to);
 vec3 albedo=base*max(.24,1.+m);
 float fres=pow(max(0.,1.-abs(dot(N,V))),3.);
 float ao=clamp(.65+.16*world.y,.42,1.);
 vec3 c=albedo*((.36+.51*max(N.y,0.))*mix(haze,vec3(.08,.14,.23),.69)*ao+
     sunColour*(lambert*(stage==0?1.9:3.1)+.26*pow(max(0.,dot(V,sun)),24.)*sh*fres));
 if(k==5.)c+=sunColour*.02*albedo*pow(max(0.,dot(sun,V)),12.);
 if(k==2.)c+=vec3(2.6,.89,.24)*base;
 if (stage==3) {
  c+=vec3(1.,.61,.27)*albedo*max(.0,dot(N,normalize(vec3(.82,.56,.45))))*1.35;
  if (k==3.)c+=vec3(.36,.26,.18)*pow(max(0.,dot(N,normalize(vec3(.32,.44,.67)))),1.96)*.55;
 }
 if(stage==0 && world.y<3.8) {
   for(int j=-1;j<2;j++){
    vec3 loc=vec3(float(j)*5.35,1.5,-8.4+abs(float(j))*2.5);
    float r=distance(world,loc);
    c+=vec3(1.,.32,.074)*(albedo+.047)*(2.5+.23*sin(11.*clock+world.y))/(r*r+.20);
   }
 }
 float dust=exp(-max(world.y,.0)*.62)*(.68+.55*noise(world.xz*.011+.004*clock));
 float fog=1.-exp(-density*d*(.68+dust*.49));
 float glow=pow(max(dot(V,sun),0.),6.);
 vec3 fogCol=haze*(.31+.078*samples.r)+sunColour*(.13*glow+.028);
 c=mix(c,fogCol,fog);
 c+=sunColour*pow(max(dot(V,sun),0.),60.)*(.027+fog*.14);
 frag=vec4(c,1.);
}"""
quad="""#version 330
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,.999995,1.);
}"""
sky="""#version 330
"""+atmosphere+"""
uniform mat4 inverseVP;
in vec2 uv;out vec4 frag;
void main(){
 vec4 ray=inverseVP*vec4(uv*2.-1.,1.,1.);
 frag=vec4(air(normalize(ray.xyz/ray.w-eye)),1.);
}"""
water="""#version 330
"""+atmosphere+"""
in vec3 world;in vec4 sunPosition;
uniform sampler2D reflection;uniform vec2 size;
out vec4 frag;
void main(){
 vec2 uv=gl_FragCoord.xy/size;
 vec2 p=world.xz*vec2(.09,.65);
 float w=noise(p+clock*.12)+.77*noise(p*.63-clock*.08)-.88;
 vec2 waves=vec2(w*.013,(noise(p*.5)-.5)*.036+w*.084);
 vec3 ref=textureLod(reflection,clamp(uv+waves,.001,.999),.95+abs(w)*1.1).rgb;
 float f=1.-normalize(eye-world).y;
 vec3 c=mix(vec3(.012,.068,.071),ref*vec3(.42,.55,.72),.48+f*f*.38);
 float rip=pow(max(0.,1.-abs(w)*3.),8.);
 c+=vec3(.29,.55,.49)*rip*.036;
 for (int j=-1;j<=1;j++){
  float x=world.x-eye.x-(float(j)*5.35-eye.x)*(eye.z-world.z)/(eye.z+6.);
  c+=vec3(.85,.37,.09)*exp(-abs(x+w*2.3)*2.1)*pow(max(0.,w+.46),3.)*.52;
 }
 frag=vec4(c,1.);
}"""
grade="""#version 330
uniform sampler2D frame;uniform float clock;uniform int stage;
in vec2 uv;out vec4 frag;
void main(){
 vec3 c=textureLod(frame,uv,0.).rgb;
 vec3 glow=textureLod(frame,uv,4.).rgb+textureLod(frame,uv,6.).rgb;
 c+=max(vec3(0.),glow-.66)*vec3(.16,.135,.13);
 float lum=dot(c,vec3(.21,.72,.07));
 c+=.016*vec3(.13,.41,.62)*max(0.,1.-lum);
 c=mix(vec3(lum),c,1.15);
 c*=.83-1.11*dot(uv-.5,uv-.5);
 c=max(vec3(0.),c*1.2);
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 c=pow(clamp(c,.0,1.),vec3(.46));
 c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.018;
 frag=vec4(c,1.);
}"""
def textures(ctx):
    rng=np.random.default_rng(501)
    def layer(r):
        x=gaussian_filter(rng.normal(size=(512,512)),r,mode='wrap')
        return x/x.std()
    channels=[layer(7)+.62*layer(3)+.36*layer(1),layer(.7)+.5*layer(.15),layer(2.2)]
    tex=ctx.texture((512,512),3,np.clip(np.stack(channels,-1)*33+127,0,255).astype('u1').tobytes(),alignment=1)
    tex.build_mipmaps();tex.use(0)
    return tex
def bind(program,**params):
    for k,v in params.items():
        if k not in program:continue
        if isinstance(v,np.ndarray) and v.ndim==2:program[k].write(v.T.astype('f4').tobytes())
        else:program[k].value=tuple(v) if isinstance(v,np.ndarray) else v
def shot(stage,t):
    if stage==0:
        return (3.3-5.8*t,1.28+3.4*t*t,15.2-15*t),(-.95+1.6*t,2.85-t,-7),44
    if stage==1:
        return (18*cos(.54+.83*t),15.8-11.3*t,22*sin(.54+.83*t)-.2),(-1.5,2.1+t*.9,-.6),50
    if stage==2:
        return (2.1+9*t,10.5-7.9*t,-.8-5.8*t),(14-1.2*t,1.1+1.9*t,-11.3),48
    return (3.4-3.4*t,9.3-5.6*t,24.8-26*t),(4.9-4.9*t,11.8+1.3*t,-3.3-28*t),54
def render(stage,W,H,N,preview=False):
    ctx=gl.create_standalone_context(backend='egl')
    dims=(W,H)
    def buffer(w,h):
        c=ctx.texture((w,h),4,dtype='f2')
        c.repeat_x=c.repeat_y=False
        return ctx.framebuffer(c,ctx.depth_renderbuffer((w,h))),c
    rt,img=buffer(W,H)
    refl,mir=buffer(W//2,H//2)
    result=ctx.simple_framebuffer(dims,components=3)
    scene=landscape(stage)
    solid=ctx.buffer(scene)
    lit=ctx.program(vertex_shader=vertex,fragment_shader=fragment)
    group=ctx.vertex_array(lit,[(solid,'3f 3f 3f 1f','pos','normal','tint','mode')])
    sun=norm(a([(-.32,.37,-1.),(-.78,.23,-.52),(.61,.35,-.84),(-.69,.44,-.72)][stage]))
    lightpos=a([(0,2,-7),(0,1,0),(13,1,-9),(0,6,-6)][stage])
    area=[25,23,24,42][stage]
    light=np.diag([1/area,1/area,-1/130,1])@view(lightpos+sun*110,lightpos)
    light[2,3]-=110/130
    atlas=ctx.depth_texture((2048,2048)); atlas.repeat_x=atlas.repeat_y=False
    shadows=ctx.framebuffer(depth_attachment=atlas)
    dep=ctx.program(vertex_shader=vertex,fragment_shader='#version 330\nvoid main(){}')
    geo=ctx.vertex_array(dep,[(solid,'3f 24x 1f','pos','mode')])
    bind(dep,vp=light,clock=0.)
    ctx.enable(gl.DEPTH_TEST)
    shadows.use();shadows.clear(depth=1)
    geo.render()
    grain=textures(ctx)
    atmosphere=ctx.program(vertex_shader=quad,fragment_shader=sky)
    background=ctx.vertex_array(atmosphere,[])
    post=ctx.program(vertex_shader=quad,fragment_shader=grade)
    finish=ctx.vertex_array(post,[])
    pond=ctx.program(vertex_shader=vertex,fragment_shader=water)
    waterVerts=ctx.buffer(a([[-30,0,-13],[30,0,-13],[30,0,40],[-30,0,-13],[30,0,40],[-30,0,40]],dtype='f4'))
    lake=ctx.vertex_array(pond,[(waterVerts,'3f','pos')])
    common=dict(haze=[(.28,.39,.45),(.62,.44,.28),(.42,.34,.28),(.66,.479,.302)][stage],
      sunColour=[(1.38,.95,.53),(1.54,.88,.36),(1.5,.9,.51),(1.56,1.08,.56)][stage],sun=sun,
      zenith=[(.005,.031,.064),(.01,.056,.099),(.028,.075,.135),(.011,.06,.113)][stage],
      grain=0,density=[.023,.017,.024,.009][stage],light=light,shadows=1,reflection=2,size=dims,stage=stage)
    for prog in (lit,atmosphere,pond,post):bind(prog,**common)
    bind(post,frame=3)
    if not preview:
        proc=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','30','-i','-','-vf','vflip','-pix_fmt','yuv420p','-preset','veryfast','-threads','2','-crf','15','-c:v','libx264',str(tmp/f'pass{stage}.mp4')],stdin=sp.PIPE)
    for i in range(N):
        t=i/max(1,N-1)
        clock=t*[6,3.8,3.5,6.1][stage]
        eye,at,fov=shot(stage,t)
        vp=persp(fov,W/H)@view(eye,at)
        for flip in ([True,False] if not stage else [False]):
            surface=refl if flip else rt
            surface.use();surface.clear(depth=1)
            ctx.enable(gl.DEPTH_TEST)
            mat=vp@np.diag([1,-1,1,1]) if flip else vp
            origin=eye if not flip else (eye[0],-eye[1],eye[2])
            atlas.use(1);grain.use(0)
            bind(lit,eye=origin,clock=clock,vp=mat)
            group.render()
            bind(atmosphere,eye=origin,inverseVP=np.linalg.inv(mat),clock=clock)
            background.render(vertices=3)
            if flip: mir.build_mipmaps()
            elif not stage:
                bind(pond,eye=eye,vp=mat,clock=clock)
                mir.use(2);lake.render()
        img.build_mipmaps(max_level=6)
        result.use()
        ctx.disable(gl.DEPTH_TEST);img.use(3)
        finish.render(vertices=3)
        data=result.read(components=3,alignment=1)
        if preview:
            sp.run(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-i','-','-vf','vflip','-q:v','2',str(tmp/f'qa{stage}-{i}.jpg')],input=data,check=True)
        else:proc.stdin.write(data)
        if i%20==0:print(stage,i,flush=True)
    if not preview:
        proc.stdin.close()
        if proc.wait():raise RuntimeError('encode')
    ctx.release()
if __name__=='__main__':
    stage=int(sys.argv[2])
    if len(sys.argv)>3:render(stage,720,450,3,True)
    else:render(stage,1536,960,[180,108,105,183][stage])
