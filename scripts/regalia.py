"""Render the gilded interface pieces: medal, frame, crest, divider, plaque and button rim.

Needs Blender's Python module, outside the game's own toolchain:
    uv venv env && uv pip install --python env/bin/python bpy pillow
    env/bin/python scripts/regalia.py public/art/regalia [piece ...]
"""
import math, random, sys, tempfile
from pathlib import Path
import bpy
import addon_utils  # exists once bpy is loaded
from PIL import Image

out = Path(sys.argv[1])
only = set(sys.argv[2:])
out.mkdir(parents=True, exist_ok=True)
tau = math.tau


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable('cycles')
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 48
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = 'OPENIMAGEDENOISE'
    scene.cycles.max_bounces = 6
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    scene.view_settings.view_transform = 'Standard'
    scene.world = bpy.data.worlds.new('room')
    scene.world.use_nodes = True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.16, 0.19, 0.21, 1)
    studio()
    return scene


def nodes(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    tree = mat.node_tree
    return mat, tree, tree.nodes['Principled BSDF'], lambda kind, **kw: make(tree, kind, kw)


def make(tree, kind, settings):
    node = tree.nodes.new('ShaderNode' + kind)
    for key, value in settings.items():
        setattr(node, key, value)
    return node


def metal(name, bright, dark, rough, grime=0.75, wear=0.035):
    """Metal with darkened crevices, faint hammering and uneven polish."""
    mat, tree, shader, node = nodes(name)
    link = tree.links.new
    ao = node('AmbientOcclusion', samples=8)
    ao.inputs['Distance'].default_value = 0.42
    ramp = node('ValToRGB')
    ramp.color_ramp.elements[0].position = 1 - grime
    ramp.color_ramp.elements[0].color = (*dark, 1)
    ramp.color_ramp.elements[1].position = 0.96
    ramp.color_ramp.elements[1].color = (*bright, 1)
    # Facets turned from the key light deepen towards bronze, so every ridge reads at icon size.
    geometry = node('NewGeometry')
    facing = node('VectorMath', operation='DOT_PRODUCT')
    facing.inputs[1].default_value = (-0.46, 0.84, 0.0)
    shade = node('MapRange')
    shade.inputs['From Min'].default_value = -0.4
    shade.inputs['From Max'].default_value = 0.12
    shade.inputs['To Min'].default_value = 0.3
    tint = node('Mix', data_type='RGBA', blend_type='MULTIPLY')
    tint.inputs['Factor'].default_value = 1
    link(geometry.outputs['Normal'], facing.inputs[0])
    link(facing.outputs['Value'], shade.inputs['Value'])
    place = node('TexCoord')
    noise = node('TexNoise')
    noise.inputs['Scale'].default_value = 2.3
    noise.inputs['Detail'].default_value = 5
    link(place.outputs['Object'], noise.inputs['Vector'])
    polish = node('MapRange')
    polish.inputs['To Min'].default_value = rough * 0.8
    polish.inputs['To Max'].default_value = rough * 1.3
    bump = node('Bump')
    bump.inputs['Strength'].default_value = 0.16
    bump.inputs['Distance'].default_value = wear
    link(ao.outputs['AO'], ramp.inputs[0])
    link(ramp.outputs[0], tint.inputs[6])
    link(shade.outputs[0], tint.inputs[7])
    link(tint.outputs[2], shader.inputs['Base Color'])
    link(noise.outputs[0], polish.inputs['Value'])
    link(polish.outputs[0], shader.inputs['Roughness'])
    link(noise.outputs[0], bump.inputs['Height'])
    link(bump.outputs[0], shader.inputs['Normal'])
    shader.inputs['Metallic'].default_value = 1
    return mat


def crystal(name, color, glow):
    mat, tree, shader, node = nodes(name)
    shader.inputs['Base Color'].default_value = (*color, 1)
    shader.inputs['Roughness'].default_value = 0.06
    shader.inputs['Metallic'].default_value = 0.35
    shader.inputs['Emission Color'].default_value = (*color, 1)
    shader.inputs['Emission Strength'].default_value = glow
    return mat


def materials():
    return {
        'gold': metal('gold', (1, 0.6, 0.2), (0.13, 0.04, 0.01), 0.17),
        'pale': metal('pale', (1, 0.8, 0.45), (0.3, 0.12, 0.03), 0.14),
        'steel': metal('steel', (0.028, 0.055, 0.07), (0.003, 0.007, 0.01), 0.34, wear=0.05),
        'cut': [
            crystal('cut' + str(i), color, 0.42)
            for i, color in enumerate(
                [(0.62, 1, 0.94), (0.12, 0.82, 0.76), (0.02, 0.42, 0.46), (0.005, 0.16, 0.22), (0.1, 0.78, 0.74)]
            )
        ],
        'rune': crystal('rune', (0.25, 0.95, 0.88), 1.3),
    }


def studio():
    """A graded softbox straight above: each spot on a flat face mirrors its own part of it, so plates never look flat."""
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 6))
    box = bpy.context.object
    box.visible_camera = box.visible_shadow = box.visible_diffuse = False
    mat, tree, shader, node = nodes('softbox')
    link = tree.links.new
    where = node('TexCoord')
    turn = node('Mapping')
    turn.inputs['Rotation'].default_value = (0, 0, math.radians(32))
    bands = node('TexWave', bands_direction='Y')
    bands.inputs['Scale'].default_value = 0.052
    bands.inputs['Distortion'].default_value = 1.4
    bands.inputs['Phase Offset'].default_value = 1.1
    ramp = node('ValToRGB')
    ramp.color_ramp.elements[0].color = (0.2, 0.2, 0.2, 1)
    ramp.color_ramp.elements[0].position = 0.12
    ramp.color_ramp.elements[1].color = (1, 0.95, 0.86, 1)
    light = node('Emission')
    light.inputs['Strength'].default_value = 1.55
    link(where.outputs['Object'], turn.inputs[0])
    link(turn.outputs[0], bands.inputs[0])
    link(bands.outputs[0], ramp.inputs[0])
    link(ramp.outputs[0], light.inputs[0])
    link(light.outputs[0], tree.nodes['Material Output'].inputs[0])
    box.data.materials.append(mat)
    for (x, y, z), size, power, color in [
        ((-7, 9, 6), 5, 1500, (1, 0.93, 0.8)),
        ((9, 5, 4), 3, 520, (1, 0.72, 0.42)),
        ((2, -10, 4), 6, 420, (0.4, 0.9, 1)),
    ]:
        data = bpy.data.lights.new('key', 'AREA')
        data.size, data.energy, data.color = size, power, color
        lamp = bpy.data.objects.new('key', data)
        lamp.location = (x, y, z)
        lamp.rotation_euler = (-lamp.location).to_track_quat('-Z', 'Y').to_euler()
        bpy.context.collection.objects.link(lamp)


def link_object(name, data, mat):
    item = bpy.data.objects.new(name, data)
    data.materials.append(mat)
    bpy.context.collection.objects.link(item)
    return item


def plate(loops, mat, z=0.0, depth=0.1, bevel=0.05, steps=3):
    """An extruded outline with rounded edges. Inner loops cut holes."""
    curve = bpy.data.curves.new('plate', 'CURVE')
    curve.dimensions = '2D'
    curve.fill_mode = 'BOTH'
    curve.extrude, curve.bevel_depth, curve.bevel_resolution, curve.offset = depth, bevel, steps, -bevel
    for loop in loops:
        spline = curve.splines.new('POLY')
        spline.points.add(len(loop) - 1)
        for point, (x, y) in zip(spline.points, loop):
            point.co = (x, y, 0, 1)
        spline.use_cyclic_u = True
    item = link_object('plate', curve, mat)
    item.location.z = z
    return item


def blade(spine, widths, mat, z=0.0, rise=0.42, edge=0.02):
    """A ground blade: two bright faces meeting on a ridge that follows the spine."""
    verts, faces = [], []
    n = len(spine)
    for i, (x, y) in enumerate(spine):
        ax, ay = spine[max(0, i - 1)]
        bx, by = spine[min(n - 1, i + 1)]
        length = math.hypot(bx - ax, by - ay) or 1
        nx, ny = -(by - ay) / length, (bx - ax) / length
        w = widths[i]
        verts += [(x + nx * w, y + ny * w, 0), (x, y, edge + w * rise), (x - nx * w, y - ny * w, 0)]
    for i in range(n - 1):
        a = i * 3
        faces += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    mesh = bpy.data.meshes.new('blade')
    mesh.from_pydata(verts, [], faces)
    mesh.validate()
    item = link_object('blade', mesh, mat)
    item.location.z = z
    return item


def curve(a, b, c, steps=22):
    points = []
    for i in range(steps + 1):
        t = i / steps
        points.append(tuple((1 - t) ** 2 * p + 2 * t * (1 - t) * q + t * t * r for p, q, r in zip(a, b, c)))
    return points


def taper(points, width, peak=0.25, tail=0.0):
    n = len(points) - 1
    result = []
    for i in range(n + 1):
        t = i / n
        k = (t / peak) ** 0.6 if t < peak else 1 - (1 - tail) * ((t - peak) / (1 - peak)) ** 1.15
        result.append(max(0.0005, width * k))
    return result


def kite(x, y, angle, length, back, width, mat, z=0.0, rise=0.46):
    """A faceted compass point."""
    c, s = math.cos(angle), math.sin(angle)
    along = [(x - c * back, y - s * back), (x, y), (x + c * length, y + s * length)]
    return blade(along, [0.0005, width, 0.0005], mat, z, rise)


def gem(x, y, r, mats, z=0.0, turn=0.0, tall=1.35):
    """A cut crystal in a gilded seat."""
    corners = [(0, tall), (1, 0), (0, -tall), (-1, 0)]
    def place(k, f=1.0):
        px, py = corners[k][0] * f, corners[k][1] * f
        return (x + r * (px * math.cos(turn) - py * math.sin(turn)), y + r * (px * math.sin(turn) + py * math.cos(turn)))
    plate([[place(k, 1.42) for k in range(4)]], mats['pale'], z, 0.05, 0.035)
    verts = [(*place(k), 0) for k in range(4)] + [(*place(k, 0.5), r * 0.55) for k in range(4)]
    faces = [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)] + [(4, 5, 6, 7)]
    mesh = bpy.data.meshes.new('gem')
    mesh.from_pydata(verts, [], faces)
    item = link_object('gem', mesh, mats['cut'][0])
    for facet in mats['cut'][1:]:
        mesh.materials.append(facet)
    for k, polygon in enumerate(mesh.polygons):
        # Lit from the upper left whatever way the stone is set.
        nx, ny, nz = polygon.normal
        polygon.material_index = 4 if nz > 0.98 else min(3, int((1.0 - (ny * 0.8 - nx * 0.6)) * 2))
    item.location.z = z + 0.07


def ring(r, steps=160):
    return [(r * math.cos(tau * i / steps), r * math.sin(tau * i / steps)) for i in range(steps)]


def annulus(a, b, mat, z=0.0, depth=0.1, bevel=0.05):
    return plate([ring(b), ring(a)], mat, z, depth, bevel)


def rune(x, y, angle, size, seed, mat, z):
    """Angular strokes on one stave. Invented marks, not letters of any real script."""
    pick = random.Random(seed)
    strokes = [((0, -1), (0, 1))]
    for _ in range(pick.choice([2, 3])):
        side, at, lean = pick.choice([-1, 1]), pick.uniform(-0.9, 0.7), pick.choice([-0.6, 0.6])
        strokes.append(((0, at), (0.72 * side, at + lean)))
    c, s = math.cos(angle), math.sin(angle)
    for (ax, ay), (bx, by) in strokes:
        length = math.hypot(bx - ax, by - ay)
        nx, ny = -(by - ay) / length * 0.115, (bx - ax) / length * 0.115
        loop = [(ax + nx, ay + ny), (bx + nx, by + ny), (bx - nx, by - ny), (ax - nx, ay - ny)]
        plate([[(x + size * (px * c - py * s), y + size * (px * s + py * c)) for px, py in loop]], mat, z, 0.01, 0.004, 1)


def shoot(name, width, height, pixels, quality=90):
    """Photograph straight down. `pixels` is the finished width."""
    scene = bpy.context.scene
    data = bpy.data.cameras.new('eye')
    data.type = 'ORTHO'
    data.ortho_scale = max(width, height)
    eye = bpy.data.objects.new('eye', data)
    eye.location = (0, 0, 20)
    bpy.context.collection.objects.link(eye)
    scene.camera = eye
    scene.render.resolution_x = round(pixels * 1.5)
    scene.render.resolution_y = round(pixels * 1.5 * height / width)
    with tempfile.TemporaryDirectory() as folder:
        scene.render.filepath = folder + '/shot.png'
        bpy.ops.render.render(write_still=True)
        image = Image.open(scene.render.filepath).convert('RGBA')
        image = image.resize((pixels, round(pixels * height / width)), Image.LANCZOS)
        image.save(out / (name + '.webp'), quality=quality, alpha_quality=95, method=6)
    print(name, image.size, (out / (name + '.webp')).stat().st_size)


def notched(w, h, cut, step=0.0):
    """A rectangle with cut corners. `step` folds each corner inwards once."""
    if not step:
        return [(-w + cut, h), (w - cut, h), (w, h - cut), (w, -h + cut), (w - cut, -h), (-w + cut, -h), (-w, -h + cut), (-w, h - cut)]
    a, b = cut, cut - step
    quarter = [(w - a, h), (w - a, h - step), (w - step, h - step), (w - step, h - a), (w, h - a)]
    if b < step:
        quarter = [(w - a, h), (w - a, h - a), (w, h - a)]
    points = []
    for sx, sy, flip in [(1, 1, False), (1, -1, True), (-1, -1, False), (-1, 1, True)]:
        run = [(sx * x, sy * y) for x, y in quarter]
        points += run[::-1] if flip else run
    return points


def medal(m):
    annulus(2.72, 3.72, m['steel'], 0, 0.09, 0.04)
    annulus(3.56, 3.9, m['gold'], 0.06, 0.14, 0.085)
    annulus(3.98, 4.07, m['pale'], 0.02, 0.05, 0.03)
    annulus(2.5, 2.8, m['gold'], 0.06, 0.14, 0.085)
    annulus(2.36, 2.44, m['pale'], 0.02, 0.05, 0.03)
    for i in range(24):
        if i % 6 == 3:
            continue
        a = tau * i / 24
        if i % 6:
            rune(3.18 * math.cos(a), 3.18 * math.sin(a), a - tau / 4, 0.2, 40 + i, m['rune'], 0.13)
    for i in range(4):
        a = tau * i / 4
        kite(3.72 * math.cos(a), 3.72 * math.sin(a), a, 1.24, 1.02, 0.44, m['gold'], 0.2)
        kite(3.72 * math.cos(a), 3.72 * math.sin(a), a, 0.62, 0.52, 0.2, m['pale'], 0.44)
        for side in (-1, 1):
            b = a + side * 0.2
            kite(3.93 * math.cos(b), 3.93 * math.sin(b), b + side * 0.55, 0.62, 0.3, 0.13, m['gold'], 0.12)
        d = a + tau / 8
        gem(3.24 * math.cos(d), 3.24 * math.sin(d), 0.25, m, 0.16, d - tau / 4)
        kite(3.95 * math.cos(d), 3.95 * math.sin(d), d, 0.42, 0.2, 0.15, m['pale'], 0.14)
    shoot('medal', 10, 10, 512)


def frame(m):
    plate([notched(5.4, 5.4, 0.75), notched(5.16, 5.16, 0.66)], m['gold'], 0.05, 0.12, 0.06)
    plate([notched(5.2, 5.2, 0.68), notched(4.86, 4.86, 0.54)], m['steel'], 0, 0.05, 0.02)
    plate([notched(4.9, 4.9, 0.55), notched(4.8, 4.8, 0.51)], m['pale'], 0.04, 0.05, 0.025)
    inner = notched(4.56, 4.56, 0.95, 0.42)
    outer = notched(4.61, 4.61, 0.97, 0.42)
    plate([outer, inner], m['gold'], 0, 0.02, 0.012, 1)
    for sx in (-1, 1):
        for sy in (-1, 1):
            diagonal = math.atan2(sy, sx)
            for lying in (0, 1):
                def at(u, v):
                    return (sx * u, sy * v) if lying else (sx * v, sy * u)
                sweep = curve(at(4.98, 4.98), at(4.2, 5.42), at(2.5, 5.27))
                blade(sweep, taper(sweep, 0.2, 0.3), m['gold'], 0.16)
                barb = curve(at(4.7, 5.0), at(4.25, 4.75), at(3.75, 4.86))
                blade(barb, taper(barb, 0.11, 0.3), m['pale'], 0.12)
            kite(sx * 4.93, sy * 4.93, diagonal, 0.88, 0.95, 0.38, m['gold'], 0.24)
            gem(sx * 4.86, sy * 4.86, 0.2, m, 0.52, diagonal - tau / 4)
    shoot('frame', 12, 12, 600)


def crest(m):
    for s in (-1, 1):
        def feather(a, b, c, width, mat, z, rise=0.42):
            path = curve((a[0] * s, a[1]), (b[0] * s, b[1]), (c[0] * s, c[1]), 30)
            blade(path, taper(path, width, 0.3), m[mat], z, rise)
        for i in range(5):
            # Each feather leaves the medal lower, ends shorter and lies under the one above.
            k = i / 4
            root = (1.5 + 0.12 * i, 0.32 - 0.34 * i)
            tip = (7.0 - 0.55 * i - 0.95 * k * k, 1.85 - 0.66 * i)
            bend = (4.3 - 0.35 * i, 0.62 - 0.42 * i)
            feather(root, bend, tip, 0.27 - 0.02 * i, 'gold', 0.4 - 0.08 * i)
            under = [(x + 0.12, y - 0.17) for x, y in (root, bend, tip)]
            feather(*under, 0.2, 'steel', 0.3 - 0.08 * i, 0.3)
        feather((1.6, 0.75), (3.1, 1.25), (4.3, 2.05), 0.13, 'pale', 0.42)
        feather((1.5, 1.0), (2.4, 1.45), (3.1, 2.1), 0.1, 'pale', 0.4)
        gem(s * 2.3, 0.22, 0.17, m, 0.62, -s * 1.3)
    shoot('crest', 14.4, 4.4, 880)


def divider(m):
    for s in (-1, 1):
        path = [(s * (0.5 + 5.3 * i / 20), 0) for i in range(21)]
        blade(path, taper(path, 0.1, 0.06), m['gold'], 0)
        kite(s * 0.72, 0, 0 if s > 0 else tau / 2, 0.75, 0.32, 0.2, m['pale'], 0.08)
        kite(s * 2.6, 0, 0, 0.22, 0.22, 0.1, m['pale'], 0.12)
    gem(0, 0, 0.24, m, 0.12)
    shoot('divider', 12, 1, 720)


def plaque(m):
    body = [(-4.6, 0.92), (3.3, 0.92), (4.35, 0), (3.3, -0.92), (-4.6, -0.92)]
    def shrink(k):
        return [(-4.6 + k, 0.92 - k), (3.3 - k * 0.45, 0.92 - k), (4.35 - k * 1.45, 0), (3.3 - k * 0.45, -0.92 + k), (-4.6 + k, -0.92 + k)]
    plate([shrink(0.1)], m['steel'], 0, 0.05, 0.03)
    plate([body, shrink(0.13)], m['gold'], 0.04, 0.09, 0.05)
    plate([shrink(0.23), shrink(0.27)], m['pale'], 0.06, 0.02, 0.01, 1)
    kite(4.2, 0, 0, 0.55, 0.62, 0.3, m['gold'], 0.18)
    gem(4.12, 0, 0.13, m, 0.4, tau / 4)
    shoot('plaque', 10, 2.2, 640)


def rim(m):
    plate([notched(2.85, 0.92, 0.3), notched(2.72, 0.79, 0.25)], m['gold'], 0.04, 0.1, 0.055)
    plate([notched(2.63, 0.7, 0.22), notched(2.59, 0.66, 0.2)], m['pale'], 0, 0.02, 0.01, 1)
    for s in (-1, 1):
        angle = 0 if s > 0 else tau / 2
        kite(s * 2.78, 0, angle, 0.32, 0.5, 0.26, m['gold'], 0.16)
        gem(s * 2.74, 0, 0.1, m, 0.34)
        for t in (-1, 1):
            path = curve((s * 2.72, t * 0.3), (s * 2.96, t * 0.75), (s * 2.35, t * 0.95))
            blade(path, taper(path, 0.09, 0.4), m['pale'], 0.14)
    shoot('rim', 6.4, 2.2, 480)


def runes(m):
    """A band of runes that thins out to the left. Mirrored on the page for the other side."""
    plate([[(-4.6, 0), (-3.4, 0.42), (3.7, 0.42), (4.2, 0), (3.7, -0.42), (-3.4, -0.42)]], m['steel'], 0, 0.04, 0.02)
    for t in (-1, 1):
        path = curve((4.15, t * 0.1), (3.6, t * 0.56), (0, t * 0.47), 14) + curve((0, t * 0.47), (-3.6, t * 0.44), (-5.6, 0), 14)[1:]
        blade(path, taper(path, 0.075, 0.3, 0.1), m['gold'], 0.08)
    for i in range(9):
        rune(2.95 - i * 0.78, 0, 0, 0.25, 90 + i * 7, m['rune'], 0.09)
    gem(4.05, 0, 0.17, m, 0.12)
    kite(4.45, 0, 0, 0.75, 0.3, 0.13, m['pale'], 0.05)
    shoot('runes', 11.4, 1.3, 520)


for piece in (medal, frame, crest, divider, plaque, rim, runes):
    if only and piece.__name__ not in only:
        continue
    reset()
    piece(materials())
