from pathlib import Path
import base64, json, os, re, shutil, zipfile, subprocess
dist=Path('dist')
# The site comes in several files. This edition is one page, so it gets a build of its own with everything in one script.
subprocess.run(['npx','vite','build','--base=./','--logLevel=error'],check=True,env={**os.environ,'EDITION':'offline'})
one=dist/'offline'
html=(one/'index.html').read_text()
assert 'modulepreload' not in html
# Nothing to fetch early: every picture is in the page.
html=re.sub(r'\s*<link rel="preload"[^>]*>','',html)
script=re.search(r'<script type="module"[^>]+src="([^"]+)"[^>]*></script>',html)
style=re.search(r'<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>',html)
js=(one/script[1]).read_text()
assert len(list((one/'assets').glob('*.js')))==1
css=(one/style[1]).read_text()
shutil.rmtree(one)
css=re.sub(r'^@import.*?";','',css,count=1)
assert not css.startswith('@import')
refs=[]
for art in sorted((dist/'art').rglob('*.webp')):
  # Interiors live in a subfolder, so the key carries the folder: --image-interiors-forge.
  rel=art.relative_to(dist/'art').as_posix()
  key='--image-'+rel[:-5].replace('/','-')
  refs.append(key+':url(data:image/webp;base64,'+base64.b64encode(art.read_bytes()).decode()+');')
  css=css.replace('url(../art/'+rel+')','var('+key+')')
for font in (dist/'fonts').glob('*.woff2'):
  css=css.replace('url(../fonts/'+font.name+')','url(data:font/woff2;base64,'+base64.b64encode(font.read_bytes()).decode()+')')
assert '../fonts/' not in css
assert '../art/' not in css
html=html.replace(style[0],'<style>:root{'+''.join(refs)+'}'+css+'</style>')
html=html.replace(script[0],'<script type="module">'+js.replace('</script','<\\/script')+'</script>')
audio = {
    clip.stem: 'data:audio/mpeg;base64,' + base64.b64encode(clip.read_bytes()).decode()
    for clip in sorted((dist / 'audio').glob('*.mp3'))
}
if audio:
    html = html.replace('</head>', '<script>window.nollAudio=' + json.dumps(audio, separators=(',', ':')) + ';</script></head>', 1)
media = {}
for asset in sorted((dist / 'media').glob('*')):
    # The copies for phones would only make the one file larger. It shrinks the full pictures itself.
    if asset.name.endswith('.small.glb'):
        continue
    mime = {'.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.webp': 'image/webp'}[asset.suffix]
    media[asset.name] = 'data:' + mime + ';base64,' + base64.b64encode(asset.read_bytes()).decode()
if media:
    html = html.replace('</head>', '<script>window.zeroMedia=' + json.dumps(media, separators=(',', ':')) + ';</script></head>', 1)
logo = base64.b64encode((dist/'meridian.png').read_bytes()).decode()
html = html.replace('./meridian.png', 'data:image/png;base64,'+logo)
files=subprocess.check_output(['git','ls-files'],text=True).splitlines()
with zipfile.ZipFile(dist/'Zero-Point-Recalled.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  z.writestr('Zero Point Recalled/Play.html',html)
  z.write('SPELGUIDE.md','Zero Point Recalled/Game Guide.md')
  z.write('node_modules/three/LICENSE','Zero Point Recalled/Three-LICENSE.txt')
  for path in files:
    if path.startswith('.'):continue
    # Made from the full ones by small_bodies.py, and not used by this edition.
    if path.endswith('.small.glb'):continue
    z.write(path,'Zero Point Recalled/Source/'+path)
(dist/'.nojekyll').touch()
