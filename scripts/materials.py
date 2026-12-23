"""Turns photographed materials from Poly Haven (CC0) into the small detail maps the world uses.

  python3 scripts/materials.py <folder with name_d.jpg and name_h.jpg> public/media [<folder with the fir_tree_01 twig sheet>]

A detail map only says how much lighter, darker, warmer or cooler a spot is than the rest of the material;
the colour itself comes from the place. So one map serves a grey ring of stones and a red desert alike, and
its mean is the same everywhere. Broad blotches are taken out, since they are what gives a repeat away.
"""
import os
import sys

import numpy as np
from PIL import Image

MEAN = 0.77
# name: (material, size, strength, relief from the height map, how broad a blotch may stay)
MAPS = {
    'rock': ('rock_boulder_dry', 512, 0.15, 0.6, 90),
    'bark': ('pine_bark', 256, 0.19, 0.5, 60),
    'soil': ('forrest_ground_01', 512, 0.12, 0.35, 60),
    'gravel': ('dry_ground_rocks', 512, 0.12, 0.5, 60),
    'slab': ('stone_tiles_02', 512, 0.13, 0.9, 80),
    'sand': ('sandstone_cracks', 512, 0.10, 0.7, 60),
    'snow': ('snow_field_aerial', 512, 0.085, 0.5, 40),
}


def blur(a, r):
    """A soft blur that wraps round the edge, so the map still tiles."""
    f = np.fft.fft2(a, axes=(0, 1))
    y = np.fft.fftfreq(a.shape[0])[:, None]
    x = np.fft.fftfreq(a.shape[1])[None, :]
    k = np.exp(-2 * (np.pi * r) ** 2 * (x * x + y * y))
    return np.real(np.fft.ifft2(f * (k[..., None] if a.ndim == 3 else k), axes=(0, 1)))


def bake(source, name, target):
    material, size, strength, relief, broad = MAPS[name]
    colour = np.asarray(Image.open(f'{source}/{material}_d.jpg').convert('RGB'), float) / 255
    height = np.asarray(Image.open(f'{source}/{material}_h.jpg').convert('L'), float) / 255
    colour = np.log(np.clip(colour, 0.02, 1))
    colour -= blur(colour, broad)
    grey = colour.mean(-1, keepdims=True)
    # The joints between these slabs are pale in the photograph; in a tomb they are dark.
    if name == 'slab':
        grey = -grey
    # Hollows are dark and ridges light, as if the sky alone lit them.
    hollow = height - blur(height, 7)
    grey = grey / grey.std() + relief * (hollow / max(1e-6, hollow.std()))[..., None]
    grey = grey / grey.std() * strength
    out = MEAN * np.exp(np.clip(grey, -3 * strength, 2.2 * strength) + (0.35 if name == 'soil' else 0.8) * np.clip(colour - colour.mean(-1, keepdims=True), -0.12, 0.12))
    out *= MEAN / out.mean((0, 1))
    picture = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)).resize((size, size), Image.LANCZOS)
    path = f'{target}/detail-{name}.webp'
    picture.save(path, quality=58, method=6)
    print(name, material, os.path.getsize(path), np.asarray(picture).mean((0, 1)).round(1) / 255)


# Where the photographed twigs lie on Poly Haven's fir_tree_01 sheet: left, top, right, bottom.
TWIGS = [(316, 410, 662, 800), (650, 460, 975, 846), (668, 38, 965, 384), (192, 42, 440, 320)]


def bough(source, target):
    """One whole spruce bough, stem at the foot of the picture and tip at the top, set together from single twigs."""
    colour = np.asarray(Image.open(f'{source}/fir_tree_01_diff.png').convert('RGB'), float) / 255
    alpha = np.asarray(Image.open(f'{source}/fir_tree_01_alpha.png').convert('L'), float) / 255
    twigs = [Image.fromarray((np.dstack([colour, alpha])[t:b, l:r] * 255).astype(np.uint8), 'RGBA') for l, t, r, b in TWIGS]
    # Scraps of neighbouring pictures reach into the corners at the foot; a twig stands on its middle.
    for twig in twigs:
        cut = np.array(twig)
        foot, half = int(cut.shape[0] * 0.8), cut.shape[1] // 2
        cut[foot:, : int(half * 0.55), 3] = 0
        cut[foot:, int(half * 1.45) :, 3] = 0
        twig.paste(Image.fromarray(cut, 'RGBA'))
    wide, tall = 768, 1536
    sheet = Image.new('RGBA', (wide, tall), (0, 0, 0, 0))

    def lay(twig, x, y, length, angle):
        """Put the foot of a twig at x, y and let it point `angle` degrees off straight up."""
        scale = length / twig.height
        t = twig.resize((max(1, round(twig.width * scale)), max(1, round(length))), Image.LANCZOS)
        pad = Image.new('RGBA', (2 * t.height + t.width, 2 * t.height), (0, 0, 0, 0))
        pad.paste(t, (pad.width // 2 - t.width // 2, 0))
        turned = pad.rotate(-angle, Image.BICUBIC)
        sheet.paste(turned, (round(x - pad.width / 2), round(y - pad.height / 2)), turned)

    rows = 11
    for i in range(rows):
        t = i / (rows - 1)
        y = tall * (0.93 - 0.72 * t)
        length = wide * (0.62 - 0.27 * t) * (0.9 + 0.1 * np.sin(i * 2.4))
        for side in (-1, 1):
            lay(twigs[(i * 2 + (side > 0)) % 3], wide / 2 + side * 4, y + side * 16, length, side * (56 - 20 * t))
    for i in range(7):
        lay(twigs[3], wide / 2, tall * (0.97 - 0.125 * i), wide * 0.34, (-1) ** i * 8)
    lay(twigs[2], wide / 2, tall * 0.30, wide * 0.55, 0)
    a = np.asarray(sheet, float) / 255
    solid = a[..., 3]
    rgb = a[..., :3]
    body = solid > 0.5
    rgb = rgb / rgb[body].mean() * 0.62
    # Bleed the green outward, so that no dark rim shows when the picture is small.
    weight = blur(solid, 14) + 1e-3
    spread = blur(rgb * solid[..., None], 14) / weight[..., None]
    rgb = np.where(solid[..., None] > 0.4, rgb, spread)
    grey = rgb.mean(-1, keepdims=True)
    rgb = grey + (rgb - grey) * 0.45
    out = np.dstack([np.clip(rgb, 0, 1), np.clip(solid * 1.25, 0, 1)])
    picture = Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA').resize((256, 512), Image.LANCZOS)
    path = f'{target}/bough.webp'
    picture.save(path, quality=62, alpha_quality=70, method=6, exact=True)
    print('bough', os.path.getsize(path), 'covered', round(float(body.mean()), 3))


if __name__ == '__main__':
    for name in MAPS:
        bake(sys.argv[1], name, sys.argv[2])
    if len(sys.argv) > 3:
        bough(sys.argv[3], sys.argv[2])
