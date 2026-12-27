"""Film TT Games in local Chromium for a later landscape composite.

From the game root, after npm ci with Chromium, Playwright and FFmpeg installed:
  python scripts/opening/studioRender.py /tmp/ident.mkv

The 1200x2000 plate carries straight RGB on top, a matching 8-bit matte below.
Example FFmpeg input filter to recover the transparent 1200x1000 picture:
  [0:v]split=2[a][b];[a]crop=1200:1000:0:0,format=rgb24[top];
  [b]crop=1200:1000:0:1000,extractplanes=g[alpha];[top][alpha]alphamerge[ident]
"""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import threading
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent
WIDTH, HEIGHT, FPS = 1200, 1000, 30
FILTER = (
    '[0:v]split=2[a][b];[a]format=rgb24[top];'
    '[b]alphaextract,format=rgb24[mask];[top][mask]vstack=2[plate]'
)
SETUP = """async ([width, height, fps]) => {
  const {createIdent} = await import('./studio.mjs')
  const canvas = Object.assign(document.createElement('canvas'), {width, height})
  const draw = await createIdent(canvas)
  const capture = Object.assign(document.createElement('canvas'), {width, height})
  const ctx = capture.getContext('2d', {alpha:true, willReadFrequently:true})
  ctx.globalCompositeOperation = 'copy'
  window.frame = async i => {
    draw(i / fps)
    ctx.drawImage(canvas, 0, 0)
    // getImageData removes premultiplication before writing the two planes.
    const bytes = ctx.getImageData(0, 0, width, height).data
    // Below 1.6% coverage, straight colours amplify rounding in the source.
    for (let j = 3; j < bytes.length; j += 4) {
      if (bytes[j] < 4) bytes[j] = bytes[j-1] = bytes[j-2] = bytes[j-3] = 0
    }
    const response = await fetch('/frame', {method:'POST', body:bytes})
    if (!response.ok) throw Error('The offline encoder refused the frame')
  }
}"""


def handler(encoder):
    esbuild = Path('node_modules/.bin/esbuild')
    module = subprocess.check_output([
        str(esbuild), str(ROOT / 'studio.ts'), '--format=esm', '--bundle'
    ])
    sources = {
        '/': ('text/html', b'<!doctype html><link rel="icon" href="data:,">'),
        '/studio.mjs': ('text/javascript', module),
    }
    for file in ('ttgames-3072.avif', 'ttgames-relief.avif'):
        sources['/' + file] = ('image/avif', (ROOT / file).read_bytes())

    class Export(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def do_GET(self):
            if self.path not in sources:
                self.send_error(404)
                return
            mime, data = sources[self.path]
            self.send_response(200)
            self.send_header('Content-type', mime)
            self.end_headers()
            self.wfile.write(data)

        def do_POST(self):
            size = WIDTH * HEIGHT * 4
            if (self.path != '/frame' or self.headers.get('Content-Length') != str(size)
                    or self.headers.get('Origin') != f'http://127.0.0.1:{self.server.server_port}'):
                self.send_error(400)
                return
            data = self.rfile.read(size)
            if len(data) != size:
                self.send_error(400)
                return
            encoder.stdin.write(data)
            self.send_response(200)
            self.end_headers()

    return Export


def render(path):
    command = [
        'ffmpeg', '-hide_banner', '-loglevel', 'error', '-n', '-f', 'rawvideo',
        '-pix_fmt', 'rgba', '-s', f'{WIDTH}x{HEIGHT}', '-r', str(FPS), '-i', '-',
        '-filter_complex_threads', '1', '-filter_complex', FILTER, '-map', '[plate]',
        '-c:v', 'libx264rgb', '-crf', '14', '-preset', 'veryfast', '-threads', '1', '-rc-lookahead', '3',
        '-pix_fmt', 'rgb24', str(path),
    ]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        with ThreadingHTTPServer(('127.0.0.1', 0), handler(encoder)) as server:
            threading.Thread(target=server.serve_forever, daemon=True).start()
            try:
                with sync_playwright() as pw:
                    browser = pw.chromium.launch(
                        executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),
                        args=['--enable-unsafe-swiftshader'],
                    )
                    page = browser.new_page(viewport={'width': WIDTH, 'height': HEIGHT})
                    page.goto(f'http://127.0.0.1:{server.server_port}/')
                    page.evaluate(SETUP, [WIDTH, HEIGHT, FPS])
                    for i in range(round(5.8 * FPS)):
                        page.evaluate('i => window.frame(i)', i)
                        if i % FPS == 0:
                            print(f'{i // FPS}s rendered', flush=True)
                    browser.close()
            finally:
                server.shutdown()
    if encoder.returncode:
        raise subprocess.CalledProcessError(encoder.returncode, command)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    if args.output.exists():
        parser.error('Choose an unused path for the output.')
    render(args.output)
