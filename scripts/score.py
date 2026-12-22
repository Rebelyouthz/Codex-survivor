"""Render original camp and combat loops with numpy, scipy and ffmpeg."""
import sys
import numpy as np
from scipy import signal
from subprocess import run

# Name pieces on the command line to render only those.
only=set(sys.argv[1:])
sr=32000
rng=np.random.default_rng(7461)
pi=np.pi

def hz(note):
    return 440*2**((note-69)/12)

def filt(x,cut,mode="lowpass"):
    return signal.sosfilt(signal.butter(2,cut,mode,fs=sr,output="sos"),x)

def write(name,beats,bpm,arrange):
    if only and name not in only: return
    beat=60/bpm
    n=round(beats*beat*sr)
    mix=np.zeros((n,2))
    def hit(b,note,dur,vol,kind,pan=0):
        at=round(b*beat*sr)
        t=np.arange(int(dur*beat*sr))/sr
        x=2*pi*hz(note)*t
        noise=rng.standard_normal(len(t))
        if kind=='rivet':
            # Down-tuned double-tracked strings into a nonlinear amp and cabinet.
            w=x*(1+.0017*pan+.014*np.exp(-42*t))+.04*np.sin(29*t)
            tone=np.sin(w)+.42*np.sin(1.498*w)+.5*np.sin(2*w)+.18*np.sin(3.008*w+.2)
            v=filt(np.tanh((4*tone+.4*noise*np.exp(-t*48))*np.exp(-t*6)),[65,3350],"bandpass")
        elif kind=='bell':
            v=(np.sin(x+.65*np.sin(2.01*x)*np.exp(-5*t))+.13*np.sin(3.008*x))*np.exp(-1.9*t)
        elif kind=='bow':
            phase=x+.1*np.sin(30*t)
            v=(np.sin(phase)+.37*np.sin(phase*2)+.18*np.sin(phase*3))*np.minimum(1,t*3)*np.exp(-.6*t)
        elif kind=='anvil':
            v=sum(np.sin(x*f) for f in [1,1.42,2.77,3.8])*.32*np.exp(-8*t)+.18*noise*np.exp(-60*t)
        elif kind=='kick':
            v=np.sin(2*pi*(45*t+4.8*(1-np.exp(-43*t))))*np.exp(-10*t)+.25*noise*np.exp(-160*t)
        elif kind=='snare':
            v=filt(noise,1400,'highpass')*.55*np.exp(-16*t)+np.sin(t*1180+2*np.sin(t*69))*np.exp(-24*t)
        elif kind=='hat':
            v=filt(noise,8000,'highpass')*np.exp(-34*t)
        elif kind=='bass':
            v=np.tanh(2.4*np.sin(x)+.4*np.sin(2*x))*np.exp(-2*t)
        elif kind=='reed':
            v=np.sin(x+.047*np.sin(32*t))+.21*np.sin(2*x)+.07*np.sin(3*x)
            v*=np.minimum(1,t*7)*np.exp(-.9*t)
        elif kind=='drum':
            # Frame drum: a falling skin tone and a dull slap.
            v=np.sin(x*(1+.5*np.exp(-t*22)))*np.exp(-6*t)+.3*filt(noise,900)*np.exp(-45*t)
        elif kind=='pluck':
            # Struck string whose upper partials die first.
            v=sum(np.sin(x*h*(1+.0004*h*h))*np.exp(-t*(2.2+1.5*h))/h for h in range(1,7))
        elif kind=='choir':
            w=x*(1+.0006*np.sin(5.1*t+pan*3))
            v=np.sin(w)+.5*np.sin(1.003*w)+.34*np.sin(2*w)+.2*np.sin(3*w)+.1*np.sin(4*w)
            v*=np.minimum(1,t*2.4)*np.minimum(1,(t[-1]-t)*2.2)*.6
        elif kind=='glass':
            v=(np.sin(x)+.46*np.sin(2.006*x)*np.exp(-t*4)+.17*np.sin(3.96*x)*np.exp(-t*6))*np.exp(-1.85*t)
        else:
            v=(np.sin(x)+np.sin(x*1.004)+.27*np.sin(2*x))*.5*np.sin(pi*t/(t[-1]+1/sr))**1.5
        v*=vol*np.minimum(1,t*400)*np.minimum(1,(t[-1]-t)*(12 if kind in ['pad','reed','choir'] else 90))
        mix[(at+np.arange(len(v)))%n]+=v[:,None]*np.sqrt([1-pan,1+pan])
    arrange(hit)
    tail=mix.copy()
    for i,delay in enumerate([.067,.096,.139,.223,.326,.479,.617,.87,1.21]):
        mix+=np.roll(tail[:,::-1] if i%2 else tail,round(delay*sr),axis=0)*(.09 if bpm>100 else .18)*.82**i
    mix=np.tanh(mix*.24/np.sqrt(np.mean(mix**2)))
    mix*=.76/np.max(np.abs(mix))
    run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-b:a','112k','public/audio/'+name+'.mp3'],input=mix.astype('<f4').tobytes(),check=True)

def sanctuary(hit):
    chords=[(38,57,62,65,69),(34,53,60,62,65),(41,57,60,65,69),(36,55,60,62,64),
            (31,55,58,62,69),(34,53,57,62,65),(36,55,62,64,67),(38,57,60,65,69)]
    for bar in range(16):
        bass,*notes=chords[bar%8]
        start=bar*4
        for i,k in enumerate(notes+[bass]):
            hit(start-.45,k,5,.117 if i<4 else .28,'pad',np.sin(i*2)*.55)
        for j,index in enumerate([0,2,1,3,2,1,0,2]):
            hit(start+j*.5+.038*(j%2),notes[index]+12*(j==3 and bar>=8),3,.14 if j%4 else .23,'glass',.48*np.cos(j))
        if bar>=4:
            note=[69,65,72,67,70,69,67,65][bar%8]
            hit(start+.5,note,2.4,.205,'reed',.12)
            hit(start+3,notes[2]+(12 if bar%3==0 else 0),.9,.13,'reed',-.14)
def descent(hit):
    for bar in range(24):
        root= [26,26,27,26,31,29,27,25][bar%8]
        start=bar*4
        rhythm=[0,.75,1,1.5,2.25,2.5,3.5] if bar%2==0 else [0,.5,1.25,1.75,2,2.75,3,3.75]
        if 16<=bar<20: rhythm=[0,.75,2,3.25]
        for j,b in enumerate(rhythm):
            d=(rhythm+[4])[j+1]-b
            key=root+( [0,0,12,0,6,5,0,1][j] if bar%4==3 else 0)
            for pan in [-.76,.76]:
                hit(start+b+.013*(pan>0),key+12,min(.83,d*.94),.345,'rivet',pan)
            hit(start+b,key,d,.47,'bass')
            if j%2==0 or d<=.25:hit(start+b,0,.56,.94,'kick')
        for b in [1,3] if bar<16 or bar>=20 else [2]:
            hit(start+b,0,.61,.66,'snare',-.08)
        for j in range(8):
            hit(start+j*.5,0,.21,.17 if j%2 else .25,'hat',.28)
        if bar>=8:
            hit(start,root+31,4,.21,'pad',.26)
            hit(start+2,root+36,2,.15,'glass',-.43)

def ring(hit):
    # Salisbury: D dorian over a walking frame drum. Tense, open, never crowded.
    chords=[(38,57,62,65),(38,57,60,64),(43,55,59,62),(36,55,60,64),(38,57,62,65),(41,57,60,65),(43,55,59,62),(45,57,60,64)]
    line=[69,72,74,72,71,69,67,64]
    for bar in range(24):
        bass,*notes=chords[bar%8]; start=bar*4; full=bar>=8
        for i,k in enumerate(notes): hit(start,k,4.4,.1,'pad',.6*np.cos(i*2))
        for b in [0,1.5,2.5]: hit(start+b,bass,1.2,.3,'bass')
        for b in ([0,.75,1.5,2,3,3.5] if full else [0,1.5,3]): hit(start+b,38 if b in (0,2) else 45,.9,.5 if b==0 else .32,'drum',.2)
        for j in range(8): hit(start+j*.5,notes[[0,2,1,2,0,1,2,1][j]]+12,1.6,.17 if j%4 else .25,'pluck',.5*np.sin(j*1.7))
        if full:
            for j in range(4): hit(start+j+.5,0,.2,.1,'hat',-.3)
            hit(start+1,0,.5,.2,'snare',.1); hit(start+3,0,.5,.24,'snare',.1)
        if bar>=12: hit(start+(bar%2)*.5,line[bar%8],3,.2,'reed',-.15)
def gate(hit):
    # Gobekli Tepe: E phrygian dominant, seven beats grouped 3+2+2.
    roots=[40,40,41,40,38,40,41,40]
    scale=[64,65,68,69,71,72,74,76]
    phrase=[4,3,2,1,2,0,1]
    for bar in range(16):
        root=roots[bar%8]; start=bar*7
        for k,p in [(root+12,-.5),(root+19,.5)]: hit(start,k,7.4,.13,'choir',p)
        for b in [0,3,5]: hit(start+b,root,1.6,.34,'bass'); hit(start+b,36,1,.55,'drum')
        for b in [1,2,4,4.5,6,6.5]: hit(start+b,50,.5,.24,'drum',.45 if b%1 else -.35)
        if bar>=4:
            for j in range(7): hit(start+j,scale[(phrase[j]+(bar%4==3)*2)%8],1.5,.24,'pluck',.35*np.cos(j))
        if bar>=8:
            hit(start+3,scale[[4,5,6,4][bar%4]],3.6,.2,'reed',.1)
            for j in range(14): hit(start+j*.5,0,.16,.09 if j%2 else .13,'hat',.4)
def ice(hit):
    # Antarctica: B minor, wide glass over a slow pulse.
    chords=[(35,54,59,62,66),(31,55,59,62,66),(38,54,57,62,66),(33,52,57,61,64),(35,54,59,62,66),(31,55,59,62,69),(28,52,55,59,66),(30,54,58,61,66)]
    for bar in range(20):
        bass,*notes=chords[bar%8] if bar<16 else chords[4+bar%4]
        start=bar*4
        for i,k in enumerate(notes): hit(start-.4,k,5,.105,'choir' if bar>=8 and i==3 else 'pad',.7*np.sin(i*2.1))
        for j in range(8): hit(start+j*.5,bass+(12 if j%4==3 else 0),.55,.25,'bass')
        for b in ([0,2.5] if bar<8 else [0,1.5,2.5]): hit(start+b,0,.7,.55,'kick')
        if bar>=4: hit(start+2,0,.7,.3,'snare',.1)
        for j,k in enumerate([3,1,2,0,3,2]): hit(start+j*.66+.02,notes[k]+12,2.4,.19 if j else .27,'glass',.6*np.cos(j*2))
        if bar>=8:
            for j in range(8): hit(start+j*.5+.25,0,.15,.1,'hat',-.35)
def judgement(hit):
    # The Warden: C minor, driving guitars under a choir.
    roots=[24,24,20,22,24,27,20,19]
    for bar in range(24):
        root=roots[bar%8]+12; start=bar*4
        rhythm=[0,.5,.75,1.5,2,2.5,2.75,3.5] if bar%4!=3 else [0,.5,1,1.5,2,2.25,2.5,2.75,3,3.5]
        thin=12<=bar<16
        for j,b in enumerate(rhythm):
            d=(rhythm+[4])[j+1]-b
            if not thin or b in (0,2):
                for pan in (-.74,.74): hit(start+b+.012*(pan>0),root+(1 if bar%8==7 and b>=3 else 0),min(.8,d*.95),.32,'rivet',pan)
            hit(start+b,root,d,.4,'bass')
            if b%1==0 or b%1==.75: hit(start+b,0,.5,.85,'kick')
        for b in (1,3): hit(start+b,0,.6,.6,'snare',-.08)
        for j in range(8): hit(start+j*.5,0,.18,.2 if j%2==0 else .13,'hat',.3)
        if bar>=4:
            for k,p in ((root+24,-.5),(root+31,.5),(root+(39 if bar%8 in (0,1,4) else 40),0)): hit(start,k,4.2,.15,'choir',p)
        if bar>=16: hit(start+.5,[72,75,74,70,72,79,75,74][bar%8],3,.2,'reed',.1)
def night(hit):
    # A quiet answer to the daytime melody in D minor.
    harmony = [(38,53,57,64,69), (34,53,57,62,65), (41,53,60,65,69),
               (36,55,60,64,67), (31,53,58,62,69), (38,53,57,62,65),
               (34,53,58,60,65), (33,52,55,61,64)]
    for bar in range(16):
        bass, *notes = harmony[bar%8]
        at = 4*bar
        hit(at-.7, bass, 5.3, .25, 'pad')
        for i, note in enumerate(notes):
            hit(at-.5+.08*i, note, 5, .12, 'pad', (-1)**i*.51)
        hit(at, bass+12, 3.9, .18, 'bow', -.17)
        for j, k in enumerate([0,2,1,3,2,1]):
            if bar%4==3 and j>=4:
                break
            hit(at+[0,.5,1.25,2,2.75,3.5][j], notes[k]+(12 if bar>=8 and j==3 else 0),
                3, .13 if j else .2, 'bell', .36*(-1)**k)
        if bar in (1,2,4,5,8,9,10,12,13,14):
            hit(at+.85, notes[3]+12, 3, .105, 'reed', .22)
            hit(at+2.55, notes[2]+12, 1.6, .09, 'reed', -.2)


write('camp-embers',64,80,sanctuary)
write('chalk-ring',96,112,ring)
write('sunken-gate',112,126,gate)
write('black-ice',80,100,ice)
write('warden',96,152,judgement)
write('iron-depths',96,144,descent)

# Distinct dry transients for the three new guns. Reload latches share the energy kit.
for name in ['harpoon', 'harpoon-2', 'shard', 'shard-2', 'viper']:
    if only and name not in only: continue
    t=np.arange(int(sr*(.22 if name=='viper' else .53)))/sr
    detune=1.036 if '-' in name else 1
    noise=rng.standard_normal(len(t))
    def drop(freq, decay, sweep, fall=40):
        phase=detune*2*pi*(freq*t+sweep*(1-np.exp(-fall*t))/fall)
        return np.sin(phase)*np.exp(-decay*t)
    if name.startswith('harpoon'):
        y=drop(51,11,308)+.32*drop(705,9,1470,20)+filt(noise,1700)*np.exp(-24*t)*2.6
    elif name.startswith('shard'):
        y=drop(69,13,145)+filt(noise,3000)*np.exp(-21*t)*1.8
        for f in [1881,2317,2776,3077]:
            y+=.1*drop(f,8,90)
    else:
        y=.65*drop(140,32,1180,50)+.55*filt(noise,4200,'highpass')*np.exp(-34*t)
    y=.74*np.tanh(y)*np.minimum(1,t*3500)*np.minimum(1,(t[-1]-t)*80)
    run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','96k','public/audio/'+name+'.mp3'],input=y.astype('<f4').tobytes(),check=True)

write('still-water',64,72,night)
