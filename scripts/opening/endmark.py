"""Render just the transparent engraved title and orbiting meridian."""
import base64
from pathlib import Path
import shutil
import subprocess as sp
import sys
from playwright.sync_api import sync_playwright

script = r"""
async ([meridian,font]) => {
 const emblem = new Image()
 emblem.src = 'data:image/svg+xml;base64,' + meridian
 const barlow = new FontFace('Barlow', 'url(data:font/woff2;base64,' + font + ')')
 document.fonts.add(await barlow.load())
 await emblem.decode()
 const canvas = Object.assign(document.createElement('canvas'), {width:960,height:500})
 const c = canvas.getContext('2d')
 c.translate(480, 250)
 const tau = 2*Math.PI
 function sweep(x) { x = Math.max(0, Math.min(1,x)); return x*x*(3-2*x) }
 function arc(r,from,to,color,width=1) {
   c.strokeStyle = color; c.lineWidth=width; c.beginPath()
   c.arc(0,-131,r,from,to); c.stroke()
 }
 function beam(y, size, gap) {
   for (const dir of [-1,1]) {
     const out = size*dir, start = gap*dir
     let g = c.createLinearGradient(start,0,out,0)
     g.addColorStop(0,'#ffecaf'); g.addColorStop(1,'#e1ae5900')
     c.fillStyle=g; c.fillRect(start,y,out-start,2)
   }
 }
 function metal(label, y, font, height, spacing, light, tint) {
   c.font=font; c.letterSpacing=spacing+'px'; c.textAlign='center'
   const gold = c.createLinearGradient(0,y-height,0,y+3)
   const colors = tint ? ['#ffefd3','#ffe8a5','#c38742','#ffcb76','#fff4ba'] :
     ['#fffefa','#fffadc','#dbc59a','#fff3d1','#b68d50']
   colors.forEach((v,i)=>gold.addColorStop([0,.36,.61,.8,1][i],v))
   const x = spacing/2
   c.shadowColor='#070b0e'; c.shadowBlur=14
   c.lineWidth=3.5; c.strokeStyle='#27180f'; c.strokeText(label,x,y+3)
   c.shadowBlur=0; c.strokeStyle='#805123'; c.lineWidth=1.5; c.strokeText(label,x,y+1)
   c.fillStyle=gold; c.fillText(label,x,y)
   const sheen=c.createLinearGradient(light-75,0,light+120,60)
   sheen.addColorStop(0,'#ffffff00'); sheen.addColorStop(.5,'#ffffecc0'); sheen.addColorStop(1,'#ffffea00')
   c.fillStyle=sheen; c.fillText(label,x,y)
 }
 window.sample = frame => {
   let t = frame/30, a=sweep(t/.8), b=sweep((t-.52)/.67), d=sweep((t-1.42)/.55)
   let light=-430+365*(t-.95)
   c.clearRect(-480,-250,960,500); c.save()
   c.globalAlpha=a
   const glow = c.createRadialGradient(0,-131,35,0,-131,98)
   glow.addColorStop(0,'#7cfff056'); glow.addColorStop(1,'#2ca6cf00')
   c.fillStyle=glow; c.fillRect(-105,-241,210,220)
   beam(-131,345*a+100,90)
   for(let i=0;i<4;i++){
     const angle=i*tau/4+t*.34
     arc(77,angle,angle+1.23*a,'#e7c171',1.8)
     arc(82,angle+.36,angle+.66,'#ffedc8',2)
   }
   c.save(); c.translate(0,-131); c.rotate(-.8*(1-a))
   c.beginPath(); c.arc(0,0,66,0,tau); c.clip(); c.drawImage(emblem,-72,-72,144,144); c.restore()
   c.globalAlpha=b
   metal('ZERO POINT',76+(1-b)*12,'152px Barlow',107,8+(1-b)*6,light,false)
   c.globalAlpha=d
   beam(154,420,247)
   metal('RECALLED',178+(1-d)*9,'76px Barlow',56,22+(1-d)*5,light-220,true)
   c.restore()
   return canvas.toDataURL().split(',')[1]
 }
}"""
def encode(file):
    return base64.b64encode(Path(file).read_bytes()).decode()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page()
    page.evaluate(script, [encode('public/meridian.svg'), encode('public/fonts/barlowcondensed-700.woff2')])
    with sp.Popen(['ffmpeg','-v','error','-y','-threads','1','-framerate','30','-f','image2pipe',
                   '-c:v','png','-i','-','-c:v','qtrle','-threads','1',sys.argv[1]],stdin=sp.PIPE) as encoder:
        for i in range(135):
            encoder.stdin.write(base64.b64decode(page.evaluate('i=>sample(i)',i)))
    browser.close()
    if encoder.returncode:
        raise SystemExit(encoder.returncode)
