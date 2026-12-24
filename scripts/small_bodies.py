"""Lay a phone's copy beside every body in public/media: the same shape, its pictures at half the size.

A phone shrank them itself before, in the middle of a fight: some thirty milliseconds for each picture.
Run it again whenever a body changes. Needs Pillow and numpy.

    python3 scripts/small_bodies.py
"""

import io
import json
import struct
from pathlib import Path

import numpy as np
from PIL import Image

MEDIA = Path(__file__).resolve().parent.parent / 'public' / 'media'


def read(path):
    data = path.read_bytes()
    magic, _, length = struct.unpack_from('<4sII', data)
    assert magic == b'glTF' and length == len(data), path
    size, kind = struct.unpack_from('<I4s', data, 12)
    assert kind == b'JSON'
    head = json.loads(data[20 : 20 + size])
    at = 20 + size
    size, kind = struct.unpack_from('<I4s', data, at)
    assert kind == b'BIN\0'
    return head, data[at + 8 : at + 8 + size]


def write(path, head, body):
    text = json.dumps(head, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    body += b'\0' * (-len(body) % 4)
    path.write_bytes(
        struct.pack('<4sII', b'glTF', 2, 28 + len(text) + len(body))
        + struct.pack('<I4s', len(text), b'JSON')
        + text
        + struct.pack('<I4s', len(body), b'BIN\0')
        + body
    )


def halve(data, normal):
    picture = Image.open(io.BytesIO(data)).convert('RGB')
    w, h = picture.width // 2, picture.height // 2
    if normal:
        # Directions are averaged as directions and made whole again, or the skin would go flat.
        n = np.asarray(picture, np.float32).reshape(h, 2, w, 2, 3).mean((1, 3)) / 127.5 - 1
        n /= np.maximum(np.linalg.norm(n, axis=2, keepdims=True), 1e-6)
        small = Image.fromarray(np.uint8(np.round((n + 1) * 127.5)))
    else:
        small = picture.resize((w, h), Image.Resampling.LANCZOS)
    out = io.BytesIO()
    small.save(out, 'WEBP', quality=90 if normal else 86, method=6)
    return out.getvalue()


def source(texture):
    return texture.get('extensions', {}).get('EXT_texture_webp', {}).get('source', texture.get('source'))


def shrink(path):
    head, body = read(path)
    normals = {source(head['textures'][m['normalTexture']['index']]) for m in head['materials'] if 'normalTexture' in m}
    fresh = {}
    for i, image in enumerate(head.get('images', [])):
        view = head['bufferViews'][image['bufferView']]
        start = view.get('byteOffset', 0)
        fresh[image['bufferView']] = halve(body[start : start + view['byteLength']], i in normals)
        image['mimeType'] = 'image/webp'
    for texture in head.get('textures', []):
        texture['extensions'] = {**texture.get('extensions', {}), 'EXT_texture_webp': {'source': source(texture)}}
        texture.pop('source', None)
    for key in ('extensionsUsed', 'extensionsRequired'):
        head[key] = sorted({*head.get(key, []), 'EXT_texture_webp'})
    out = b''
    for i, view in enumerate(head['bufferViews']):
        # A packed view keeps its bytes under its extension. The plain fields then speak of an empty buffer.
        packed = view.get('extensions', {}).get('EXT_meshopt_compression')
        at = packed or view
        assert at.get('buffer', 0) == 0
        start = at.get('byteOffset', 0)
        data = fresh.get(i) or body[start : start + at['byteLength']]
        out += b'\0' * (-len(out) % 8)
        at['byteOffset'], at['byteLength'] = len(out), len(data)
        out += data
    head['buffers'][0]['byteLength'] = len(out)
    to = path.with_suffix('.small.glb')
    write(to, head, out)
    return path.stat().st_size, to.stat().st_size


total = 0
for path in sorted(MEDIA.glob('*.glb')):
    if path.name.endswith('.small.glb'):
        continue
    before, after = shrink(path)
    total += after
    print(f'{path.stem:12} {before // 1024:5} -> {after // 1024:4} kB')
print(f'{total // 1024} kB in all')
