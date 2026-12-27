"""Measure built game in fresh Chromium contexts. Python Playwright, system Chromium.
Usage: python scripts/startup.py dist [runs] [--iphone16]. No skips or game state injection.
The phone flag reproduces display geometry and preset selection in Chromium.
It cannot reproduce A18 frame times or Safari.
"""
import argparse
import gzip
import json
import os
import statistics
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from mimetypes import guess_type
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, TimeoutError as PlaywrightTimeout

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('root', type=Path)
parser.add_argument('runs', type=int, nargs='?', default=3)
parser.add_argument('--iphone16', action='store_true')
options = parser.parse_args()
if options.runs < 1:
    parser.error('runs must be positive')
root = options.root.resolve()
width, height, dpr = (393, 852, 3) if options.iphone16 else (390, 844, 2)
device = dict(viewport=dict(width=width, height=height), has_touch=True, is_mobile=True, device_scale_factor=dpr)
if options.iphone16:
    device['user_agent'] = ('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 '
                            '(KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1')
files = {}
for path in root.rglob('*'):
    if not path.is_file():
        continue
    name = '/' + path.relative_to(root).as_posix()
    compress = path.suffix in ('.js', '.css', '.html', '.json', '.svg')
    files[name] = (gzip.compress(path.read_bytes(), compresslevel=6) if compress else path, compress)


class Static(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        key = urlsplit(self.path).path
        if key == '/':
            key = '/index.html'
        if key not in files:
            return self.send_error(404)
        data, compressed = files[key]
        if not compressed:
            data = data.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', guess_type(key)[0] or 'application/octet-stream')
        if compressed:
            self.send_header('Content-Encoding', 'gzip')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        try:
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionResetError):
            pass


server = ThreadingHTTPServer(('127.0.0.1', 0), Static)
threading.Thread(target=server.serve_forever, daemon=True).start()
results = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'),
                                 args=['--enable-unsafe-swiftshader', '--no-sandbox'])
    print(browser.version, f'{width}x{height} DPR {dpr}, 15/5 Mbit/s, 60 ms, gzip, no CPU throttling', flush=True)
    for i in range(options.runs):
        ctx = browser.new_context(**device)
        p = ctx.new_page()
        errors = []
        failed = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('requestfailed', lambda req: failed.append((req.url, req.failure)))
        cd = ctx.new_cdp_session(p)
        cd.send('Network.enable')
        cd.send('Network.setCacheDisabled', {'cacheDisabled': True})
        cd.send('Network.emulateNetworkConditions', dict(offline=False, latency=60,
                downloadThroughput=1875000, uploadThroughput=625000, connectionType='cellular4g'))
        p.add_init_script("""new MutationObserver((_, obs)=>{
          const m=document.querySelector('#main-menu');
          if(!m || m.inert || m.hasAttribute('aria-busy'))return;
          obs.disconnect();
          window.menuAt=performance.now();
          window.scriptsAt=performance.getEntriesByType('resource').filter(
            e=>/\\.(?:js|css)$/.test(e.name)).map(e=>[e.name.split('/').pop(), e.decodedBodySize, e.encodedBodySize]);
        }).observe(document,{subtree:true,attributes:true,attributeFilter:['inert','aria-busy']})""")
        p.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='commit')
        try:
            p.wait_for_function('!!window.menuAt', timeout=45000, polling=100)
        except PlaywrightTimeout:
            # Keep failures in the series. Identify a blocked ident, module or profile read.
            state = p.evaluate("""() => {
                const menu = document.getElementById('main-menu')
                return {ready: document.readyState, hidden: document.hidden, inert: menu?.inert,
                        busy: menu?.getAttribute('aria-busy'), ident: document.querySelector('.studio-ident')?.innerText,
                        loaded: performance.getEntriesByType('resource').map(e => e.name.split('/').pop())}
            }""")
            print(json.dumps(dict(run=i + 1, timeout=True, errors=errors, failed=failed, state=state)), flush=True)
            raise
        ms, assets = p.evaluate('[Math.round(menuAt),scriptsAt]')
        p.locator('#main-menu [data-stage="2"]').click(timeout=5000)
        assert p.locator('#start-label').text_content() == 'Expedition locked'
        p.locator('#main-menu [data-stage="1"]').click()
        assert p.locator('#start-label').text_content() == 'Wake in the capsule'
        assert not errors, errors
        print(json.dumps(dict(menu_ms=ms, raw=sum(x[1] for x in assets),
                              encoded=sum(x[2] for x in assets), assets=assets)), flush=True)
        results.append(ms)
        ctx.close()
    browser.close()
server.shutdown()
print('Median ms', statistics.median(results))
