"""Measure built game in fresh Chromium contexts. Python Playwright, system Chromium.
Usage: python scripts/startup.py dist [runs]. No skips or game state injection.
"""
import gzip
import json
import os
import statistics
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from mimetypes import guess_type
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

root = Path(sys.argv[1]).resolve()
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
    print(browser.version, '390x844 DPR 2, 15/5 Mbit/s, 60 ms, gzip, no CPU throttling', flush=True)
    for i in range(int(sys.argv[2]) if len(sys.argv)>2 else 3):
        ctx = browser.new_context(viewport={'width': 390, 'height': 844},
                                  has_touch=True, is_mobile=True, device_scale_factor=2)
        p = ctx.new_page()
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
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
        p.wait_for_function('!!window.menuAt', timeout=45000)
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
