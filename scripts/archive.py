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
for asset in sorted((dist / 'media').rglob('*')):
    # The copies for phones would only make the one file larger. It shrinks the full pictures itself.
    if not asset.is_file() or asset.name.endswith('.small.glb'):
        continue
    mime = {'.png':'image/png', '.mp4': 'video/mp4', '.glb': 'model/gltf-binary', '.bin': 'application/octet-stream', '.rig': 'application/octet-stream', '.webp': 'image/webp'}[asset.suffix]
    media[asset.relative_to(dist / 'media').as_posix()] = 'data:' + mime + ';base64,' + base64.b64encode(asset.read_bytes()).decode()
if media:
    html = html.replace('</head>', '<script>window.zeroMedia=' + json.dumps(media, separators=(',', ':')) + ';</script></head>', 1)
logo = base64.b64encode((dist/'meridian.png').read_bytes()).decode()
html = html.replace('./meridian.png', 'data:image/png;base64,'+logo)
files=subprocess.check_output(['git','ls-files'],text=True).splitlines()
with zipfile.ZipFile(dist/'Zero-Point-Recalled.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  z.writestr('Zero Point Recalled/Play.html',html)
  z.write('SPELGUIDE.md','Zero Point Recalled/Game Guide.md')
  z.write('node_modules/three/LICENSE','Zero Point Recalled/Three-LICENSE.txt')
  # Store the recordings and full meshes once. They are already inside the offline player.
  z.writestr('Zero Point Recalled/Source/restore_assets.py', r"""# Run with Python 3 before building the source from the downloadable edition.
import base64, json
from pathlib import Path
root = Path(__file__).resolve().parent
html = (root.parent / 'Play.html').read_text(encoding='utf-8')
for key, directory, suffix in [('nollAudio', 'audio', '.mp3'), ('zeroMedia', 'media', '')]:
    target = root / 'public' / directory
    target.mkdir(parents=True, exist_ok=True)
    table = html.split('<script>window.'+key+'=', 1)[1].split(';</script>', 1)[0]
    for name, value in json.loads(table).items():
        rel = Path(name + suffix)
        dest = target / rel
        if not name or rel.is_absolute() or '..' in rel.parts or not rel.name or not dest.resolve().is_relative_to(target.resolve()):
            raise ValueError(name)
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(base64.b64decode(value.split(',', 1)[1], validate=True))
""")
  for path in files:
    if path.startswith('.') or ('/' not in path and path.endswith('.png') and '=>' in path):continue
    if path.startswith('public/audio/') and Path(path).stem in audio: continue
    if path.startswith('public/media/') and path[len('public/media/'):] in media: continue
    z.write(path,'Zero Point Recalled/Source/'+path)
(dist/'.nojekyll').touch()
