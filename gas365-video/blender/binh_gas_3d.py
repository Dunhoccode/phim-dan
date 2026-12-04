"""
Cảnh 3D bình gas Gas 365 dựng bằng Blender (gói Python `bpy`), render bằng Cycles (CPU).

Cài:   pip install bpy pillow
Chạy:  python3 blender/binh_gas_3d.py                 -> render cả clip (mặc định 90 khung = 3 giây)
       python3 blender/binh_gas_3d.py --thu 1,45      -> chỉ render vài khung để xem/đo thời gian
       python3 blender/binh_gas_3d.py --mau 32 --ti-le 50   -> nhanh hơn (ít mẫu, nửa độ phân giải)
       python3 blender/binh_gas_3d.py --luu-blend     -> lưu thêm file .blend để mở bằng Blender

Kết quả: out/blender/binh_xoay/khung_0001.png ... và out/blender/binh_xoay.mp4 (khi render cả clip)
"""
import argparse
import json
import math
import os
import subprocess
import sys
import time

import bpy
import bmesh  # noqa: E402  (chỉ có sau khi nạp bpy)
from PIL import Image, ImageDraw, ImageFont

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
FONT = lambda w: os.path.join(GOC, 'public', 'fonts', f'BeVietnamPro-{w}.ttf')
TEX = os.path.join(GOC, 'blender', '_tex')

ap = argparse.ArgumentParser()
ap.add_argument('--khung', type=int, default=90, help='số khung hình (30 khung = 1 giây)')
ap.add_argument('--thu', type=str, default='', help='chỉ render các khung này, vd 1,45,90')
ap.add_argument('--mau', type=int, default=64, help='số mẫu Cycles mỗi điểm ảnh')
ap.add_argument('--ti-le', type=int, default=100, help='phần trăm độ phân giải 1080x1920')
ap.add_argument('--ra', type=str, default=os.path.join(GOC, 'out', 'blender', 'binh_xoay'))
ap.add_argument('--luu-blend', action='store_true')
args = ap.parse_args(sys.argv[1:])

noi_dung = json.load(open(os.path.join(GOC, 'noi_dung.json'), encoding='utf-8'))
SERI = next((c.get('soSeri') for c in noi_dung['canh'] if c.get('soSeri')), '365-2408-1256')
SO_KD = 'KĐ 08/2026'

CAM = (255, 107, 0)
XANH = (0, 168, 107)


# ------------------------------------------------------------------ ảnh dán (PIL)
def font(w, size):
    return ImageFont.truetype(FONT(w), size)


def chu_giua(d, box, text, f, fill):
    x0, y0, x1, y1 = box
    l, t, r, b = d.textbbox((0, 0), text, font=f)
    d.text(((x0 + x1 - (r - l)) / 2 - l, (y0 + y1 - (b - t)) / 2 - t), text, font=f, fill=fill)


def _bezier(lenh):
    """đổi đường SVG chỉ gồm M/C (toạ độ tuyệt đối) thành đa giác"""
    so = [float(v) for v in lenh.replace('M', ' ').replace('C', ' ').replace('Z', ' ').split()]
    p0 = (so[0], so[1])
    pts = [p0]
    i = 2
    while i + 5 < len(so):
        c1, c2, p3 = (so[i], so[i + 1]), (so[i + 2], so[i + 3]), (so[i + 4], so[i + 5])
        for k in range(1, 13):
            t = k / 12
            u = 1 - t
            pts.append(tuple(u**3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t**3 * d for a, b, c, d in zip(p0, c1, c2, p3)))
        p0 = p3
        i += 6
    return pts


LUA_NGOAI = _bezier('M52 4 C60 30 88 44 88 76 C88 102 70 118 50 118 C28 118 12 102 12 78 C12 58 24 46 32 34 C34 48 40 56 48 58 C42 40 44 20 52 4 Z')
LUA_TRONG = _bezier('M50 64 C56 78 68 84 68 98 C68 110 60 116 50 116 C40 116 32 110 32 99 C32 88 42 82 50 64 Z')


def ngon_lua(d, x, y, s):
    """ngọn lửa logo Gas 365, tâm (x, y), cao s"""
    k = s / 120
    for pts, mau in ((LUA_NGOAI, CAM), (LUA_TRONG, (255, 210, 74))):
        d.polygon([(x + (px - 50) * k, y + (py - 60) * k) for px, py in pts], fill=mau)


def tao_anh():
    os.makedirs(TEX, exist_ok=True)
    ra = {}

    # nhãn LPG 12 KG
    W, H = 1600, 1020
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, W - 1, H - 1], 70, fill=(247, 244, 237, 255))
    d.rounded_rectangle([0, 0, W - 1, 230], 70, fill=(21, 21, 21, 255))
    d.rectangle([0, 160, W - 1, 230], fill=(21, 21, 21, 255))
    f = font(900, 150)
    l, t, r, b = d.textbbox((0, 0), 'GAS 365', font=f)
    x0 = (W - (r - l)) / 2 + 60
    ngon_lua(d, x0 - 110, 118, 170)
    d.text((x0 - l, 115 - (b - t) / 2 - t), 'GAS ', font=f, fill=(255, 255, 255))
    lg = d.textlength('GAS ', font=f)
    d.text((x0 - l + lg, 115 - (b - t) / 2 - t), '365', font=f, fill=CAM)
    ngon_lua(d, 330, 600, 420)
    d.text((560, 330), 'LPG', font=font(900, 330), fill=(34, 34, 34))
    d.text((575, 700), '12 KG', font=font(800, 160), fill=(80, 80, 80))
    d.rectangle([0, H - 70, W - 1, H - 1], fill=XANH)
    d.rounded_rectangle([0, H - 140, W - 1, H - 1], 70, fill=XANH)
    d.rectangle([0, H - 140, W - 1, H - 80], fill=XANH)
    chu_giua(d, (0, H - 140, W, H - 10), 'BÌNH GAS ĐẠT TIÊU CHUẨN VIỆT NAM', font(800, 70), (255, 255, 255))
    ra['nhan'] = os.path.join(TEX, 'nhan.png')
    im.save(ra['nhan'])

    # tấm số seri
    W, H = 1040, 200
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, W - 1, H - 1], 36, fill=(42, 21, 18, 255), outline=(255, 138, 51, 255), width=8)
    chu_giua(d, (0, 0, W, H), SERI, font(800, 100), (255, 226, 200))
    ra['seri'] = os.path.join(TEX, 'seri.png')
    im.save(ra['seri'])

    # dải kiểm định quanh thân
    W, H = 6400, 124
    im = Image.new('RGBA', (W, H), XANH + (255,))
    d = ImageDraw.Draw(im)
    f = font(800, 74)
    n = 8
    for i in range(n):
        chu_giua(d, (i * W / n, 0, (i + 1) * W / n, H), 'ĐÃ KIỂM ĐỊNH', f, (255, 255, 255))
    ra['dai'] = os.path.join(TEX, 'dai_kd.png')
    im.save(ra['dai'])

    # tấm số kiểm định trên quai
    W, H = 600, 200
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, W - 1, H - 1], 30, fill=(0, 122, 78, 255), outline=(190, 255, 228, 255), width=8)
    chu_giua(d, (0, 0, W, H), SO_KD, font(800, 78), (255, 255, 255))
    ra['kd'] = os.path.join(TEX, 'kd.png')
    im.save(ra['kd'])

    # chữ trên tem chống giả (nền cầu vồng do shader tạo)
    W, H = 700, 400
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([40, 110, 220, 290], fill=(255, 255, 255, 210))
    d.line([(85, 205), (120, 240), (180, 160)], fill=(0, 122, 78, 255), width=26, joint='curve')
    chu_giua(d, (230, 70, 680, 200), 'CHỐNG', font(900, 110), (42, 35, 80, 255))
    chu_giua(d, (230, 200, 680, 330), 'GIẢ', font(900, 110), (42, 35, 80, 255))
    ra['tem'] = os.path.join(TEX, 'tem.png')
    im.save(ra['tem'])

    # dải in trên màng co
    W, H = 2400, 120
    im = Image.new('RGBA', (W, H), CAM + (235,))
    d = ImageDraw.Draw(im)
    for i in range(4):
        chu_giua(d, (i * W / 4, 0, (i + 1) * W / 4, H), 'GAS 365', font(900, 80), (255, 255, 255))
    ra['mang'] = os.path.join(TEX, 'mang.png')
    im.save(ra['mang'])
    return ra


# ------------------------------------------------------------------ vật liệu
def srgb(c):
    def f(v):
        v = v / 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

    return (f(c[0]), f(c[1]), f(c[2]), 1.0)


def vat_lieu(ten, mau=(200, 200, 200), nham=0.4, kim_loai=0.0, phu=0.0, truyen=0.0, ior=1.45, anh=None, alpha_anh=False):
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = srgb(mau)
    p.inputs['Roughness'].default_value = nham
    p.inputs['Metallic'].default_value = kim_loai
    p.inputs['Coat Weight'].default_value = phu
    p.inputs['Coat Roughness'].default_value = 0.06
    p.inputs['Transmission Weight'].default_value = truyen
    p.inputs['IOR'].default_value = ior
    if anh:
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(anh)
        tex.extension = 'CLIP'
        nt.links.new(tex.outputs['Color'], p.inputs['Base Color'])
        if alpha_anh:
            nt.links.new(tex.outputs['Alpha'], p.inputs['Alpha'])
    return m


def vat_lieu_hologram(anh_chu):
    """tem chống giả: màu cầu vồng đổi theo góc nhìn + chữ in đè"""
    m = bpy.data.materials.new('hologram')
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes['Principled BSDF']
    p.inputs['Metallic'].default_value = 0.85
    p.inputs['Roughness'].default_value = 0.18
    lw = nt.nodes.new('ShaderNodeLayerWeight')
    lw.inputs['Blend'].default_value = 0.6
    tc = nt.nodes.new('ShaderNodeTexCoord')
    noise = nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 9.0
    nt.links.new(tc.outputs['UV'], noise.inputs['Vector'])
    add = nt.nodes.new('ShaderNodeMath')
    add.operation = 'ADD'
    nt.links.new(lw.outputs['Facing'], add.inputs[0])
    nt.links.new(noise.outputs['Fac'], add.inputs[1])
    mul = nt.nodes.new('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = 1.6
    nt.links.new(add.outputs[0], mul.inputs[0])
    frac = nt.nodes.new('ShaderNodeMath')
    frac.operation = 'FRACT'
    nt.links.new(mul.outputs[0], frac.inputs[0])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    cr = ramp.color_ramp
    mau = [(255, 154, 213), (142, 243, 255), (255, 245, 154), (185, 162, 255), (141, 255, 193), (255, 154, 213)]
    cr.elements[0].position = 0
    cr.elements[0].color = srgb(mau[0])
    cr.elements[1].position = 1
    cr.elements[1].color = srgb(mau[-1])
    for i, c in enumerate(mau[1:-1], 1):
        e = cr.elements.new(i / (len(mau) - 1))
        e.color = srgb(c)
    nt.links.new(frac.outputs[0], ramp.inputs['Fac'])
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(anh_chu)
    tex.extension = 'CLIP'
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    nt.links.new(tex.outputs['Alpha'], mix.inputs[0])
    nt.links.new(ramp.outputs['Color'], mix.inputs[6])
    nt.links.new(tex.outputs['Color'], mix.inputs[7])
    nt.links.new(mix.outputs[2], p.inputs['Base Color'])
    return m


# ------------------------------------------------------------------ hình khối
def lien_ket(ob, cha):
    bpy.context.scene.collection.objects.link(ob)
    if cha:
        ob.parent = cha
    return ob


def tron(ob):
    for poly in ob.data.polygons:
        poly.use_smooth = True


def tien(ten, profile, seg=128, mat=None, cha=None):
    """khối tròn xoay từ biên dạng [(r, z), ...] (z tăng dần)"""
    n = len(profile)
    verts = []
    for j in range(seg):
        a = 2 * math.pi * j / seg
        for r, z in profile:
            verts.append((r * math.cos(a), r * math.sin(a), z))
    faces = []
    for j in range(seg):
        j2 = (j + 1) % seg
        for i in range(n - 1):
            faces.append((j * n + i, j2 * n + i, j2 * n + i + 1, j * n + i + 1))
    me = bpy.data.meshes.new(ten)
    me.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bm.to_mesh(me)
    bm.free()
    me.validate()
    ob = bpy.data.objects.new(ten, me)
    lien_ket(ob, cha)
    tron(ob)
    if mat:
        me.materials.append(mat)
    return ob


def mieng_dan(ten, r, goc_giua, rong_goc, z0, z1, mat, cha, nu=48):
    """mảnh cong ôm thân trụ bán kính r, có UV 0..1 (u từ trái sang phải khi nhìn từ ngoài)"""
    a0 = goc_giua - rong_goc / 2
    verts, faces, uvs = [], [], []
    for i in range(nu + 1):
        a = a0 + rong_goc * i / nu
        for z in (z0, z1):
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for i in range(nu):
        faces.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    me = bpy.data.meshes.new(ten)
    me.from_pydata(verts, [], faces)
    uv = me.uv_layers.new(name='UVMap')
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            uv.data[li].uv = ((vi // 2) / nu, vi % 2)
    ob = bpy.data.objects.new(ten, me)
    lien_ket(ob, cha)
    tron(ob)
    me.materials.append(mat)
    return ob


def tru(ten, r, z0, z1, mat, cha, seg=64, vi_tri=(0, 0), truc='Z'):
    bpy.ops.mesh.primitive_cylinder_add(vertices=seg, radius=r, depth=z1 - z0)
    ob = bpy.context.active_object
    ob.name = ten
    if truc == 'X':
        ob.rotation_euler = (0, math.radians(90), 0)
        ob.location = ((z0 + z1) / 2, vi_tri[0], vi_tri[1])
    else:
        ob.location = (vi_tri[0], vi_tri[1], (z0 + z1) / 2)
    ob.data.materials.append(mat)
    if cha:
        ob.parent = cha
    return ob


def min_hoa(profile, n):
    """chia lại đường biên dạng thành n điểm đều nhau (cho màng co nhăn mịn)"""
    dai = [0.0]
    for a, b in zip(profile, profile[1:]):
        dai.append(dai[-1] + math.dist(a, b))
    ra = []
    for k in range(n):
        d = dai[-1] * k / (n - 1)
        i = max(0, min(len(dai) - 2, next((j for j in range(len(dai) - 1) if dai[j + 1] >= d), len(dai) - 2)))
        t = (d - dai[i]) / max(1e-9, dai[i + 1] - dai[i])
        ra.append((profile[i][0] + (profile[i + 1][0] - profile[i][0]) * t, profile[i][1] + (profile[i + 1][1] - profile[i][1]) * t))
    return ra


def cung_elip(cx, cz, a, b, t0, t1, n):
    return [(cx + a * math.cos(t0 + (t1 - t0) * i / n), cz + b * math.sin(t0 + (t1 - t0) * i / n)) for i in range(n + 1)]


# ------------------------------------------------------------------ dựng cảnh
def dung_canh(anh):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene

    son_do = vat_lieu('son_do', (178, 26, 22), nham=0.32, phu=0.6)
    son_do_toi = vat_lieu('son_do_toi', (120, 20, 16), nham=0.45, phu=0.3)
    dong = vat_lieu('dong', (225, 170, 70), nham=0.22, kim_loai=1.0)
    nhua_do = vat_lieu('nhua_do', (229, 57, 53), nham=0.35)
    mang = vat_lieu('mang_co', (245, 250, 255), nham=0.08, truyen=1.0, ior=1.38)
    m_nhan = vat_lieu('nhan', anh=anh['nhan'], alpha_anh=True, nham=0.35, phu=0.6)
    m_seri = vat_lieu('seri', anh=anh['seri'], alpha_anh=True, nham=0.3, phu=0.4)
    m_dai = vat_lieu('dai_kd', anh=anh['dai'], nham=0.3, phu=0.6)
    m_kd = vat_lieu('kd', anh=anh['kd'], alpha_anh=True, nham=0.3, phu=0.4)
    m_mang_in = vat_lieu('mang_in', anh=anh['mang'], alpha_anh=True, nham=0.15, phu=0.5)
    m_tem = vat_lieu_hologram(anh['tem'])
    san = vat_lieu('san', (20, 20, 22), nham=0.22)
    tuong = vat_lieu('tuong', (30, 28, 27), nham=0.9)

    # bàn xoay (mọi chi tiết bình gắn vào đây)
    xoay = bpy.data.objects.new('ban_xoay', None)
    lien_ket(xoay, None)

    # thân bình
    R = 0.15
    duoi = [(0.0, 0.045), (0.06, 0.047), (0.1, 0.053), (0.128, 0.062), (0.143, 0.075), (0.149, 0.09), (0.15, 0.105)]
    vai = cung_elip(0, 0.40, R, 0.09, 0.0, math.acos(0.042 / R), 24)
    co = [(0.042, 0.488), (0.041, 0.505), (0.03, 0.508), (0.0, 0.509)]
    profile = duoi + [(R, 0.2), (R, 0.3)] + vai + co[1:]
    tien('than', profile, mat=son_do, cha=xoay)
    # mối hàn giữa thân
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=0.0025, major_segments=128, minor_segments=12, location=(0, 0, 0.27))
    t = bpy.context.active_object
    t.data.materials.append(son_do)
    t.parent = xoay
    tron(t)

    # chân đế (vành có 3 lỗ thoáng)
    chan = tien('chan', [(0.126, 0.0), (0.13, 0.004), (0.13, 0.058), (0.126, 0.062), (0.122, 0.058), (0.122, 0.004), (0.126, 0.0)], mat=son_do_toi, cha=xoay)
    for k in range(3):
        a = 2 * math.pi * k / 3 + math.pi / 6
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0.126 * math.cos(a), 0.126 * math.sin(a), 0.03))
        c = bpy.context.active_object
        c.scale = (0.06, 0.06, 0.022)
        c.rotation_euler = (0, 0, a)
        c.hide_render = True
        c.display_type = 'WIRE'
        c.parent = xoay
        mo = chan.modifiers.new(f'lo{k}', 'BOOLEAN')
        mo.operation = 'DIFFERENCE'
        mo.object = c

    # quai bảo vệ (có 2 lỗ tay cầm hai bên)
    quai = tien(
        'quai',
        [(0.098, 0.45), (0.105, 0.452), (0.105, 0.592), (0.108, 0.598), (0.105, 0.605), (0.099, 0.6), (0.099, 0.455), (0.098, 0.45)],
        mat=son_do,
        cha=xoay,
    )
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.548))
    cat = bpy.context.active_object
    cat.scale = (0.11, 0.3, 0.054)
    cat.hide_render = True
    cat.display_type = 'WIRE'
    cat.parent = xoay
    bv = cat.modifiers.new('bo', 'BEVEL')
    bv.width = 0.014
    bv.segments = 6
    mo = quai.modifiers.new('tay_cam', 'BOOLEAN')
    mo.operation = 'DIFFERENCE'
    mo.object = cat
    # hộp cắt nằm dọc trục y -> lỗ tay cầm ở mặt trước/sau, nhìn xuyên vào van

    # van + tay vặn + màng co + tem
    tru('van', 0.016, 0.505, 0.572, dong, xoay)
    tru('dai_oc', 0.023, 0.514, 0.532, dong, xoay, seg=6)
    tru('cua_ra', 0.009, 0.016, 0.04, dong, xoay, vi_tri=(0, 0.548), truc='X')
    tru('tay_van', 0.034, 0.574, 0.586, nhua_do, xoay, seg=48)
    mang_co = tien(
        'mang_co',
        min_hoa([(0.049, 0.484), (0.046, 0.492), (0.0445, 0.505), (0.0445, 0.575), (0.042, 0.59), (0.034, 0.597), (0.015, 0.599), (0.0, 0.5995)], 44),
        seg=128,
        mat=mang,
        cha=xoay,
    )
    so = mang_co.modifiers.new('day', 'SOLIDIFY')
    so.thickness = 0.0007
    nhan_ = bpy.data.textures.new('nhan_nheo', 'CLOUDS')
    nhan_.noise_scale = 0.006
    dp = mang_co.modifiers.new('nheo', 'DISPLACE')
    dp.texture = nhan_
    dp.strength = 0.0012
    mang_co.modifiers.move(1, 0)
    sub = mang_co.modifiers.new('min', 'SUBSURF')
    sub.levels = 1
    sub.render_levels = 1

    TRUOC = -math.pi / 2  # mặt hướng về camera (-y)
    mieng_dan('mang_in', 0.0453, TRUOC, 2 * math.pi * 0.999, 0.511, 0.524, m_mang_in, xoay, nu=96)
    mieng_dan('tem_chong_gia', 0.0459, TRUOC, 1.02, 0.536, 0.565, m_tem, xoay)
    mieng_dan('tam_kd', 0.1056, TRUOC, 0.62, 0.49, 0.512, m_kd, xoay)
    mieng_dan('tam_seri', 0.1504, TRUOC, 0.9, 0.355, 0.381, m_seri, xoay)
    mieng_dan('dai_kd', 0.1503, TRUOC, 2 * math.pi * 0.9999, 0.3, 0.318, m_dai, xoay, nu=128)
    mieng_dan('nhan', 0.1506, TRUOC, 1.2, 0.125, 0.236, m_nhan, xoay)

    # phông nền cong + sàn bóng
    pts = [(-3.0, 0.0), (0.6, 0.0)] + [(0.6 + 0.9 * math.sin(t), 0.9 - 0.9 * math.cos(t)) for t in [i * math.pi / 2 / 12 for i in range(1, 13)]] + [(1.5, 3.5)]
    verts, faces = [], []
    for x in (-5, 5):
        for y, z in pts:
            verts.append((x, y, z))
    n = len(pts)
    for i in range(n - 1):
        faces.append((i, n + i, n + i + 1, i + 1))
    me = bpy.data.meshes.new('phong')
    me.from_pydata(verts, [], faces)
    nen = bpy.data.objects.new('phong', me)
    lien_ket(nen, None)
    tron(nen)
    me.materials.append(san)
    me.materials.append(tuong)
    for poly in me.polygons:
        poly.material_index = 0 if max(me.vertices[v].co.z for v in poly.vertices) < 0.01 else 1

    # đèn
    def den(ten, loai, vi_tri, nhin, mau, cong_suat, co=0.6, spot=None):
        d = bpy.data.lights.new(ten, loai)
        d.energy = cong_suat
        d.color = srgb(mau)[:3]
        if loai == 'AREA':
            d.size = co
        if loai == 'SPOT':
            d.spot_size = math.radians(spot or 40)
            d.spot_blend = 1.0
            d.shadow_soft_size = 0.3
        o = bpy.data.objects.new(ten, d)
        lien_ket(o, None)
        o.location = vi_tri
        dx, dy, dz = (nhin[0] - vi_tri[0], nhin[1] - vi_tri[1], nhin[2] - vi_tri[2])
        o.rotation_euler = (math.atan2(math.hypot(dx, dy), -dz), 0, math.atan2(dy, dx) - math.pi / 2)
        return o

    den('chinh', 'AREA', (-1.1, -1.3, 1.25), (0, 0, 0.32), (255, 244, 228), 120, co=1.4)
    den('phu', 'AREA', (1.3, -1.1, 0.55), (0, 0, 0.3), (220, 232, 255), 30, co=1.0)
    den('vien_cam', 'AREA', (0.85, 0.75, 0.75), (0, 0, 0.32), CAM, 170, co=0.45)
    den('vien_xanh', 'AREA', (-0.85, 0.8, 0.65), (0, 0, 0.3), XANH, 110, co=0.45)
    den('quang_nen', 'SPOT', (0, -0.6, 1.6), (0, 1.4, 0.75), CAM, 300, spot=42)
    den('dinh', 'AREA', (0, -0.2, 1.4), (0, 0, 0.4), (255, 250, 240), 35, co=0.8)

    w = bpy.data.worlds.new('the_gioi')
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.004, 0.004, 0.005, 1)
    sc.world = w

    # camera
    dich = bpy.data.objects.new('dich', None)
    lien_ket(dich, None)
    dich.location = (0, 0, 0.3)
    cd = bpy.data.cameras.new('camera')
    cd.lens = 70
    cd.sensor_fit = 'VERTICAL'
    cd.sensor_height = 36
    cd.dof.use_dof = True
    cd.dof.focus_object = dich
    cd.dof.aperture_fstop = 2.2
    cam = bpy.data.objects.new('camera', cd)
    lien_ket(cam, None)
    tt = cam.constraints.new('TRACK_TO')
    tt.target = dich
    tt.track_axis = 'TRACK_NEGATIVE_Z'
    tt.up_axis = 'UP_Y'
    sc.camera = cam
    return sc, xoay, cam, dich


def hoat_canh(sc, xoay, cam, dich, so_khung):
    sc.frame_start = 1
    sc.frame_end = so_khung
    sc.render.fps = 30
    xoay.rotation_euler = (0, 0, math.radians(-75))
    xoay.keyframe_insert('rotation_euler', frame=1)
    xoay.rotation_euler = (0, 0, math.radians(22))
    xoay.keyframe_insert('rotation_euler', frame=so_khung)
    cam.location = (0.22, -2.35, 0.86)
    cam.keyframe_insert('location', frame=1)
    cam.location = (-0.04, -2.0, 0.78)
    cam.keyframe_insert('location', frame=so_khung)
    dich.location = (0, 0, 0.33)


def cai_dat_render(sc, mau, ti_le, ra):
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = mau
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.03
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 8
    sc.cycles.transmission_bounces = 8
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 1.0
    sc.render.resolution_x = 1080
    sc.render.resolution_y = 1920
    sc.render.resolution_percentage = ti_le
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGB'
    sc.render.filepath = os.path.join(ra, 'khung_')
    sc.view_settings.view_transform = 'Standard'  # giữ đúng màu thương hiệu
    sc.view_settings.look = 'None'
    sc.render.use_persistent_data = True
    sc.view_settings.exposure = 0.0


def main():
    t0 = time.time()
    anh = tao_anh()
    sc, xoay, cam, dich = dung_canh(anh)
    hoat_canh(sc, xoay, cam, dich, args.khung)
    os.makedirs(args.ra, exist_ok=True)
    cai_dat_render(sc, args.mau, args.ti_le, args.ra)
    if args.luu_blend:
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(args.ra, 'binh_gas_3d.blend'))
    print(f'Dựng cảnh xong ({time.time() - t0:.1f}s). Render {args.mau} mẫu, {args.ti_le}% độ phân giải.', flush=True)
    khung = [int(x) for x in args.thu.split(',')] if args.thu else list(range(1, args.khung + 1))
    for k in khung:
        t = time.time()
        sc.frame_set(k)
        sc.render.filepath = os.path.join(args.ra, f'khung_{k:04d}')
        bpy.ops.render.render(write_still=True)
        print(f'  khung {k}: {time.time() - t:.1f}s', flush=True)
    print(f'Xong sau {time.time() - t0:.0f}s -> {args.ra}', flush=True)
    if not args.thu:
        mp4 = args.ra.rstrip('/') + '.mp4'
        subprocess.run(
            ['npx', 'remotion', 'ffmpeg', '-y', '-v', 'error', '-framerate', '30', '-i', os.path.join(args.ra, 'khung_%04d.png'),
             '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4],
            cwd=GOC,
            check=True,
        )
        print('Video:', mp4, flush=True)


main()
