"""Render original camp and combat loops with numpy, scipy and ffmpeg."""
import numpy as np
from scipy import signal
from subprocess import run

sr=32000
rng=np.random.default_rng(7461)
pi=np.pi

def hz(note):
    return 440*2**((note-69)/12)

def filt(x,cut,mode="lowpass"):
    return signal.sosfilt(signal.butter(2,cut,mode,fs=sr,output="sos"),x)

def write(name,beats,bpm,arrange):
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
        elif kind=='glass':
            v=(np.sin(x)+.46*np.sin(2.006*x)*np.exp(-t*4)+.17*np.sin(3.96*x)*np.exp(-t*6))*np.exp(-1.85*t)
        else:
            v=(np.sin(x)+np.sin(x*1.004)+.27*np.sin(2*x))*.5*np.sin(pi*t/(t[-1]+1/sr))**1.5
        v*=vol*np.minimum(1,t*400)*np.minimum(1,(t[-1]-t)*(12 if kind in ['pad','reed'] else 90))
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
write('camp-embers',64,80,sanctuary)
write('iron-depths',96,144,descent)

# Distinct dry transients for the three new guns. Reload latches share the energy kit.
for name in ['harpoon', 'harpoon-2', 'shard', 'shard-2', 'viper']:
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
