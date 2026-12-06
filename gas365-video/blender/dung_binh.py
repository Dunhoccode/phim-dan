"""
Thư viện dựng cảnh 3D cho video quy trình bình gas (Blender chạy dạng gói Python `bpy`).

  - tao_anh()            : vẽ các ảnh dán (nhãn, số seri, kiểm định, tem chống giả, màng co) bằng Pillow
  - tao_vat_lieu(anh)    : bộ vật liệu dùng chung
  - dung_binh(...)       : bình gas 12kg (thân, chân đế, quai có lỗ tay cầm, van, màng co, tem)
  - dung_can(...)        : cân bàn điện tử có màn hình phía trước (số do Remotion vẽ đè)
  - dung_studio(...)     : phông cong, sàn bóng, đèn, đốm sáng nhoè (bokeh)
  - tao_camera / dat_camera / quy_dao / chieu : camera và chiếu điểm 3D ra toạ độ màn hình 1080x1920

Đơn vị: mét. Bình đứng trên mặt phẳng z = 0, mặt trước (nhãn, số seri) quay về phía -y.
"""
import math
import os
import sys

import bpy
import bmesh  # noqa: E402  (chỉ có sau khi nạp bpy)
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont

GOC = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
FONT = lambda w: os.path.join(GOC, 'public', 'fonts', f'BeVietnamPro-{w}.ttf')
sys.path.insert(0, os.path.join(GOC, 'scripts'))
import ban as _ban  # noqa: E402

SO_KD = 'KĐ 08/2026'
BAN, TEX, SERI, TEN_HIEU = '', '', '', ''


def chon_ban(ban=''):
    """chọn bản video (noi_dung.json -> cacBan): đổi chữ thương hiệu, số seri và thư mục ảnh dán"""
    global BAN, TEX, SERI, TEN_HIEU
    nd = _ban.doc_noi_dung(ban)
    BAN = ban
    TEX = str(_ban.thu_muc_ban(os.path.join(GOC, 'blender', '_tex'), ban))
    SERI = next((c.get('soSeri') for c in nd['canh'] if c.get('soSeri')), '365-2408-1256')
    TEN_HIEU = (nd.get('thuongHieu') or {}).get('ten') or 'GAS'


chon_ban()

CAM = (255, 107, 0)
XANH = (0, 168, 107)
TRUOC = -math.pi / 2  # góc mặt trước bình (hướng -y, về phía camera)
CAO_BINH = 0.605


# ================================================================== ảnh dán (Pillow)
def font(w, size):
    return ImageFont.truetype(FONT(w), size)


def chu_giua(d, box, text, f, fill):
    x0, y0, x1, y1 = box
    l, t, r, b = d.textbbox((0, 0), text, font=f)
    d.text(((x0 + x1 - (r - l)) / 2 - l, (y0 + y1 - (b - t)) / 2 - t), text, font=f, fill=fill)


def _bezier(lenh):
    """đường SVG chỉ gồm M/C (toạ độ tuyệt đối) -> đa giác"""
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
    """ngọn lửa (logo), tâm (x, y), cao s"""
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
    # chữ thương hiệu: phần đầu trắng, từ cuối cam (vd GAS 365)
    dau, _, cuoi = TEN_HIEU.rpartition(' ')
    dau = dau + ' ' if dau else ''
    f = font(900, 150)
    l, t, r, b = d.textbbox((0, 0), TEN_HIEU, font=f)
    if r - l > 1200:
        f = font(900, int(150 * 1200 / (r - l)))
        l, t, r, b = d.textbbox((0, 0), TEN_HIEU, font=f)
    x0 = (W - (r - l)) / 2 + 60
    ngon_lua(d, x0 - 110, 118, 170)
    d.text((x0 - l, 115 - (b - t) / 2 - t), dau, font=f, fill=(255, 255, 255))
    lg = d.textlength(dau, font=f)
    d.text((x0 - l + lg, 115 - (b - t) / 2 - t), cuoi, font=f, fill=CAM)
    ngon_lua(d, 330, 600, 420)
    d.text((560, 330), 'LPG', font=font(900, 330), fill=(34, 34, 34))
    d.text((575, 700), '12 KG', font=font(800, 160), fill=(80, 80, 80))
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
    for i in range(8):
        chu_giua(d, (i * W / 8, 0, (i + 1) * W / 8, H), 'ĐÃ KIỂM ĐỊNH', f, (255, 255, 255))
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
        chu_giua(d, (i * W / 4, 0, (i + 1) * W / 4, H), TEN_HIEU, font(900, 80), (255, 255, 255))
    ra['mang'] = os.path.join(TEX, 'mang.png')
    im.save(ra['mang'])
    return ra


# ================================================================== vật liệu
def srgb(c):
    def f(v):
        v = v / 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4

    return (f(c[0]), f(c[1]), f(c[2]), 1.0)


def vat_lieu(ten, mau=(200, 200, 200), nham=0.4, kim_loai=0.0, phu=0.0, truyen=0.0, ior=1.45, anh=None, alpha_anh=False, phat=0.0):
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
    if phat:
        p.inputs['Emission Color'].default_value = srgb(mau)
        p.inputs['Emission Strength'].default_value = phat
    if anh:
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = bpy.data.images.load(anh, check_existing=True)
        tex.extension = 'CLIP'
        nt.links.new(tex.outputs['Color'], p.inputs['Base Color'])
        if alpha_anh:
            nt.links.new(tex.outputs['Alpha'], p.inputs['Alpha'])
    return m


def vat_lieu_phat_sang(ten, mau, cuong_do):
    m = bpy.data.materials.new(ten)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type != 'OUTPUT_MATERIAL':
            nt.nodes.remove(n)
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = srgb(mau)
    e.inputs['Strength'].default_value = cuong_do
    nt.links.new(e.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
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
        cr.elements.new(i / (len(mau) - 1)).color = srgb(c)
    nt.links.new(frac.outputs[0], ramp.inputs['Fac'])
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(anh_chu, check_existing=True)
    tex.extension = 'CLIP'
    mix = nt.nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    nt.links.new(tex.outputs['Alpha'], mix.inputs[0])
    nt.links.new(ramp.outputs['Color'], mix.inputs[6])
    nt.links.new(tex.outputs['Color'], mix.inputs[7])
    nt.links.new(mix.outputs[2], p.inputs['Base Color'])
    return m


def tao_vat_lieu(anh):
    return {
        'son_do': vat_lieu('son_do', (178, 26, 22), nham=0.5, phu=0.1),
        'son_do_toi': vat_lieu('son_do_toi', (120, 20, 16), nham=0.6, phu=0.05),
        'dong': vat_lieu('dong', (225, 170, 70), nham=0.22, kim_loai=1.0),
        'nhua_do': vat_lieu('nhua_do', (229, 57, 53), nham=0.35),
        'mang': vat_lieu('mang_co', (245, 250, 255), nham=0.08, truyen=1.0, ior=1.38),
        'nhan': vat_lieu('nhan', anh=anh['nhan'], alpha_anh=True, nham=0.5, phu=0.08),
        'seri': vat_lieu('seri', anh=anh['seri'], alpha_anh=True, nham=0.45, phu=0.08),
        'dai': vat_lieu('dai_kd', anh=anh['dai'], nham=0.45, phu=0.08),
        'kd': vat_lieu('kd', anh=anh['kd'], alpha_anh=True, nham=0.45, phu=0.08),
        'mang_in': vat_lieu('mang_in', anh=anh['mang'], alpha_anh=True, nham=0.15, phu=0.5),
        'tem': vat_lieu_hologram(anh['tem']),
        'san': vat_lieu('san', (20, 20, 22), nham=0.5),
        'tuong': vat_lieu('tuong', (19, 18, 18), nham=0.9),
        # cân điện tử
        'than_can': vat_lieu('than_can', (40, 45, 52), nham=0.45, phu=0.2),
        'inox': vat_lieu('inox', (205, 210, 215), nham=0.26, kim_loai=1.0),
        'cao_su': vat_lieu('cao_su', (14, 14, 14), nham=0.8),
        'vien_lcd': vat_lieu('vien_lcd', (22, 25, 29), nham=0.3),
        'lcd': vat_lieu('lcd', (6, 14, 10), nham=0.06, phu=1.0, phat=0.0),
        'cam_nhua': vat_lieu('cam_nhua', CAM, nham=0.4),
    }


# ================================================================== tiện ích đối tượng
def _the_gioi(ob):
    """ma trận thế giới tính từ cây cha-con (không cần cập nhật depsgraph)"""
    if ob.parent is None:
        return ob.matrix_basis.copy()
    return _the_gioi(ob.parent) @ ob.matrix_parent_inverse @ ob.matrix_basis


def gan_cha(ob, cha):
    """gắn ob vào cha mà vẫn giữ nguyên vị trí hiện tại (giống Ctrl+P > Keep Transform)"""
    if cha is not None:
        ob.parent = cha
        ob.matrix_parent_inverse = _the_gioi(cha).inverted()
    return ob


def lien_ket(ob, cha=None):
    bpy.context.scene.collection.objects.link(ob)
    return gan_cha(ob, cha)


def rong(ten, vi_tri=(0, 0, 0), cha=None):
    e = bpy.data.objects.new(ten, None)
    e.location = vi_tri
    return lien_ket(e, cha)


def tron(ob, muot=True):
    for poly in ob.data.polygons:
        poly.use_smooth = muot


def tien(ten, profile, seg=128, mat=None, cha=None):
    """khối tròn xoay từ biên dạng [(r, z), ...]"""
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


def mieng_dan(ten, r, goc_giua, rong_goc, z0, z1, mat, cha, nu=48, tam=False):
    """mảnh cong ôm thân trụ bán kính r, UV 0..1 (u từ trái sang phải khi nhìn từ ngoài).
    tam=True: gốc đối tượng đặt ở giữa mảnh (để phóng to/thu nhỏ tại chỗ)."""
    a0 = goc_giua - rong_goc / 2
    c = Vector((r * math.cos(goc_giua), r * math.sin(goc_giua), (z0 + z1) / 2)) if tam else Vector((0, 0, 0))
    verts, faces = [], []
    for i in range(nu + 1):
        a = a0 + rong_goc * i / nu
        for z in (z0, z1):
            verts.append(Vector((r * math.cos(a), r * math.sin(a), z)) - c)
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
    ob.location = c
    lien_ket(ob, cha)
    tron(ob)
    me.materials.append(mat)
    return ob


def tru(ten, r, z0, z1, mat, cha, seg=64, vi_tri=(0, 0), truc='Z'):
    me = bpy.data.meshes.new(ten)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=z1 - z0)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(ten, me)
    if truc == 'X':
        ob.rotation_euler = (0, math.radians(90), 0)
        ob.location = ((z0 + z1) / 2, vi_tri[0], vi_tri[1])
    else:
        ob.location = (vi_tri[0], vi_tri[1], (z0 + z1) / 2)
    me.materials.append(mat)
    lien_ket(ob, cha)
    if seg >= 24:
        tron(ob)
        for poly in me.polygons:  # mặt đáy/nắp phẳng
            if abs(poly.normal.z) > 0.9:
                poly.use_smooth = False
    return ob


def hop(ten, kt, tam, mat, cha, vat=0.004, an=False):
    """hộp kích thước kt=(x, y, z) có vát cạnh"""
    me = bpy.data.meshes.new(ten)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * kt[0], v.co.y * kt[1], v.co.z * kt[2]))
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(ten, me)
    ob.location = tam
    lien_ket(ob, cha)
    if mat:
        me.materials.append(mat)
    if vat > 0:
        b = ob.modifiers.new('vat', 'BEVEL')
        b.width = vat
        b.segments = 3
    if an:
        ob.hide_render = True
        ob.display_type = 'WIRE'
    return ob


def min_hoa(profile, n):
    """chia lại đường biên dạng thành n điểm đều nhau"""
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


def tren_than(r, goc, z):
    """điểm trên mặt trụ bán kính r, góc (tính từ mặt trước), độ cao z"""
    a = TRUOC + goc
    return Vector((r * math.cos(a), r * math.sin(a), z))


# ================================================================== bình gas
class Binh:
    """goc: gốc bình (đặt vị trí/xoay/tỉ lệ); mang: gốc màng co (thả + co); tem: tem chống giả (pop)"""

    def __init__(self, goc, mang, tem, neo):
        self.goc, self.mang, self.tem, self.neo = goc, mang, tem, neo

    def diem(self, ten):
        ob, p = self.neo[ten]
        return ob.matrix_world @ p

    def dat(self, vi_tri=None, xoay=None, ti_le=None):
        if vi_tri is not None:
            self.goc.location = vi_tri
        if xoay is not None:
            self.goc.rotation_euler = (0, 0, xoay)
        if ti_le is not None:
            self.goc.scale = (ti_le, ti_le, ti_le)

    def mang_co(self, roi=0.0, long=0.0):
        """roi: độ cao màng còn treo phía trên (m); long: 0 = đã co ôm sát, 1 = còn rộng"""
        self.mang.location = (0, 0, MANG_Z0 + roi)
        s = 1 + 0.38 * long
        self.mang.scale = (s, s, 1 + 0.1 * long)

    def tem_chong_gia(self, s):
        self.tem.scale = (s, s, s)
        self.tem.hide_render = s < 0.01


MANG_Z0 = 0.484


def dung_binh(ten, vl, vi_tri=(0, 0, 0), ti_le=1.0, xoay=0.0, lo_tay=(0.13, 0.3, 0.07)):
    goc = rong(f'{ten}_goc')
    R = 0.15
    duoi = [(0.0, 0.045), (0.06, 0.047), (0.1, 0.053), (0.128, 0.062), (0.143, 0.075), (0.149, 0.09), (0.15, 0.105)]
    vai = cung_elip(0, 0.40, R, 0.09, 0.0, math.acos(0.042 / R), 24)
    co = [(0.042, 0.488), (0.041, 0.505), (0.03, 0.508), (0.0, 0.509)]
    tien(f'{ten}_than', duoi + [(R, 0.2), (R, 0.3)] + vai + co[1:], mat=vl['son_do'], cha=goc)

    # mối hàn giữa thân
    me = bpy.data.meshes.new(f'{ten}_han')
    bm = bmesh.new()
    seg, sub = 128, 12
    vs = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for j in range(sub):
            b = 2 * math.pi * j / sub
            rr = R + 0.0025 * math.cos(b)
            vs.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), 0.27 + 0.0025 * math.sin(b))))
    for i in range(seg):
        for j in range(sub):
            bm.faces.new((vs[i * sub + j], vs[((i + 1) % seg) * sub + j], vs[((i + 1) % seg) * sub + (j + 1) % sub], vs[i * sub + (j + 1) % sub]))
    bm.to_mesh(me)
    bm.free()
    han = bpy.data.objects.new(f'{ten}_han', me)
    me.materials.append(vl['son_do'])
    lien_ket(han, goc)
    tron(han)

    # chân đế có 3 lỗ thoáng
    chan = tien(f'{ten}_chan', [(0.126, 0.0), (0.13, 0.004), (0.13, 0.058), (0.126, 0.062), (0.122, 0.058), (0.122, 0.004), (0.126, 0.0)], mat=vl['son_do_toi'], cha=goc)
    for k in range(3):
        a = 2 * math.pi * k / 3 + math.pi / 6
        c = hop(f'{ten}_lo{k}', (0.06, 0.06, 0.022), (0.126 * math.cos(a), 0.126 * math.sin(a), 0.03), None, goc, vat=0, an=True)
        c.rotation_euler = (0, 0, a)
        mo = chan.modifiers.new(f'lo{k}', 'BOOLEAN')
        mo.operation = 'DIFFERENCE'
        mo.object = c

    # quai bảo vệ, 2 lỗ tay cầm trước/sau (nhìn xuyên vào van)
    quai = tien(
        f'{ten}_quai',
        [(0.098, 0.45), (0.105, 0.452), (0.105, 0.592), (0.108, 0.598), (0.105, 0.605), (0.099, 0.6), (0.099, 0.455), (0.098, 0.45)],
        mat=vl['son_do'],
        cha=goc,
    )
    cat = hop(f'{ten}_cat', lo_tay, (0, 0, 0.548), None, goc, vat=0, an=True)
    bv = cat.modifiers.new('bo', 'BEVEL')
    bv.width = 0.016
    bv.segments = 6
    mo = quai.modifiers.new('tay_cam', 'BOOLEAN')
    mo.operation = 'DIFFERENCE'
    mo.object = cat

    # van, đai ốc, cửa ra, tay vặn
    tru(f'{ten}_van', 0.016, 0.505, 0.572, vl['dong'], goc)
    tru(f'{ten}_dai_oc', 0.023, 0.514, 0.532, vl['dong'], goc, seg=6)
    tru(f'{ten}_cua_ra', 0.009, 0.016, 0.04, vl['dong'], goc, vi_tri=(0, 0.548), truc='X')
    tru(f'{ten}_tay_van', 0.034, 0.574, 0.586, vl['nhua_do'], goc, seg=48)

    # màng co (gốc ở chân màng để thả rơi / co lại)
    mang = rong(f'{ten}_mang', (0, 0, MANG_Z0), goc)
    film = tien(
        f'{ten}_mang_co',
        min_hoa([(0.049, 0.484), (0.046, 0.492), (0.0445, 0.505), (0.0445, 0.575), (0.042, 0.59), (0.034, 0.597), (0.015, 0.599), (0.0, 0.5995)], 44),
        seg=128,
        mat=vl['mang'],
        cha=mang,
    )
    so = film.modifiers.new('day', 'SOLIDIFY')
    so.thickness = 0.0007
    nheo = bpy.data.textures.get('nhan_nheo') or bpy.data.textures.new('nhan_nheo', 'CLOUDS')
    nheo.noise_scale = 0.006
    dp = film.modifiers.new('nheo', 'DISPLACE')
    dp.texture = nheo
    dp.strength = 0.0012
    film.modifiers.move(1, 0)
    sub = film.modifiers.new('min', 'SUBSURF')
    sub.levels = 1
    sub.render_levels = 1
    mieng_dan(f'{ten}_mang_in', 0.0453, TRUOC, 2 * math.pi * 0.999, 0.511, 0.524, vl['mang_in'], mang, nu=96)
    tem = mieng_dan(f'{ten}_tem', 0.0459, TRUOC, 1.02, 0.536, 0.565, vl['tem'], mang, tam=True)

    # ảnh dán trên vỏ
    mieng_dan(f'{ten}_tam_kd', 0.1056, TRUOC, 0.62, 0.49, 0.512, vl['kd'], goc)
    mieng_dan(f'{ten}_tam_seri', 0.1504, TRUOC, 0.9, 0.355, 0.381, vl['seri'], goc)
    mieng_dan(f'{ten}_dai_kd', 0.1503, TRUOC, 2 * math.pi * 0.9999, 0.3, 0.318, vl['dai'], goc, nu=128)
    mieng_dan(f'{ten}_nhan', 0.1506, TRUOC, 1.2, 0.125, 0.236, vl['nhan'], goc)

    neo = {
        'seri_trai': (goc, tren_than(0.151, -0.45, 0.368)),
        'seri_phai': (goc, tren_than(0.151, 0.45, 0.368)),
        'seri_giua': (goc, tren_than(0.151, 0, 0.368)),
        'seri_tt': (goc, tren_than(0.151, -0.45, 0.381)),
        'seri_tp': (goc, tren_than(0.151, 0.45, 0.381)),
        'seri_dt': (goc, tren_than(0.151, -0.45, 0.355)),
        'seri_dp': (goc, tren_than(0.151, 0.45, 0.355)),
        'kd': (goc, tren_than(0.106, 0, 0.501)),
        'kd_phai': (goc, tren_than(0.106, 0.3, 0.501)),
        'dai_giua': (goc, tren_than(0.151, 0, 0.309)),
        'dai_phai': (goc, tren_than(0.151, 0.62, 0.309)),
        'nhan': (goc, tren_than(0.151, 0, 0.18)),
        'van': (goc, Vector((0, -0.02, 0.6))),
        'tay_van': (goc, Vector((0, -0.034, 0.58))),
        'tem': (tem, Vector((0, 0, 0))),
        'mang': (film, Vector((-0.026, -0.03, 0.593))),
        'mang_trai': (film, Vector((-0.0445, 0, 0.53))),
        'mang_in': (film, tren_than(0.0455, 0, 0.5175)),
        'dinh': (goc, Vector((0, 0, CAO_BINH))),
        'day': (goc, Vector((0, -0.13, 0))),
        'trai': (goc, Vector((-R, 0, 0.3))),
        'phai': (goc, Vector((R, 0, 0.3))),
    }
    b = Binh(goc, mang, tem, neo)
    b.dat(vi_tri, xoay, ti_le)
    return b


# ================================================================== cân điện tử
class Can:
    def __init__(self, goc, neo, mat_can):
        self.goc, self.neo, self.mat_can = goc, neo, mat_can

    def diem(self, ten):
        ob, p = self.neo[ten]
        return ob.matrix_world @ p


def dung_can(ten, vl, vi_tri=(0, 0, 0), rong_can=0.38):
    """cân bàn: chân cao su, thân tối có màn hình phía trước, mặt inox. Mặt cân ở z = 0.103"""
    goc = rong(f'{ten}_goc')
    h = rong_can / 2
    for i, (sx, sy) in enumerate(((-1, -1), (1, -1), (1, 1), (-1, 1))):
        tru(f'{ten}_chan{i}', 0.016, 0.0, 0.009, vl['cao_su'], goc, seg=24, vi_tri=(sx * (h - 0.035), sy * (h - 0.035)))
    hop(f'{ten}_than', (rong_can, rong_can, 0.085), (0, 0, 0.0085 + 0.0425), vl['than_can'], goc, vat=0.012)
    hop(f'{ten}_vien', (rong_can - 0.004, rong_can - 0.004, 0.006), (0, 0, 0.096), vl['vien_lcd'], goc, vat=0.002)
    hop(f'{ten}_mat', (rong_can - 0.016, rong_can - 0.016, 0.008), (0, 0, 0.099), vl['inox'], goc, vat=0.003)
    # màn hình + viền + dải cam
    lw, lh, lz = 0.22, 0.056, 0.053
    hop(f'{ten}_khung_lcd', (lw + 0.02, 0.006, lh + 0.018), (0, -h - 0.002, lz), vl['vien_lcd'], goc, vat=0.003)
    hop(f'{ten}_lcd', (lw, 0.004, lh), (0, -h - 0.0045, lz), vl['lcd'], goc, vat=0.0015)
    hop(f'{ten}_soc', (rong_can - 0.05, 0.004, 0.006), (0, -h - 0.001, 0.012), vl['cam_nhua'], goc, vat=0.0015)
    y = -h - 0.0068
    neo = {
        'lcd_tt': (goc, Vector((-lw / 2, y, lz + lh / 2))),
        'lcd_tp': (goc, Vector((lw / 2, y, lz + lh / 2))),
        'lcd_dt': (goc, Vector((-lw / 2, y, lz - lh / 2))),
        'lcd_dp': (goc, Vector((lw / 2, y, lz - lh / 2))),
        'lcd': (goc, Vector((0, y, lz))),
        'can_day': (goc, Vector((0, -h, 0))),
    }
    goc.location = vi_tri
    return Can(goc, neo, 0.103)


# ================================================================== phông, đèn
def den(ten, loai, vi_tri, nhin, mau, cong_suat, co=0.6, spot=None, toa=None):
    """toa: góc toả (độ) của đèn vùng; nhỏ lại để đèn không phản chiếu thành vệt sáng trên sàn bóng"""
    d = bpy.data.lights.new(ten, loai)
    d.energy = cong_suat
    d.color = srgb(mau)[:3]
    if loai == 'AREA':
        d.size = co
        if toa:
            d.spread = math.radians(toa)
    if loai == 'SPOT':
        d.spot_size = math.radians(spot or 40)
        d.spot_blend = 1.0
        d.shadow_soft_size = 0.3
    if loai == 'POINT':
        d.shadow_soft_size = co
    o = bpy.data.objects.new(ten, d)
    lien_ket(o)
    o.location = vi_tri
    if nhin is not None:
        dx, dy, dz = (nhin[0] - vi_tri[0], nhin[1] - vi_tri[1], nhin[2] - vi_tri[2])
        o.rotation_euler = (math.atan2(math.hypot(dx, dy), -dz), 0, math.atan2(dy, dx) - math.pi / 2)
    return o


def bokeh(ds, ten='bokeh'):
    """đốm sáng phía sau (sẽ nhoè thành vòng tròn nhờ độ sâu trường ảnh)"""
    mats = {}
    for i, (x, y, z, r, mau, sang) in enumerate(ds):
        key = (mau, sang)
        if key not in mats:
            mats[key] = vat_lieu_phat_sang(f'{ten}_{len(mats)}', mau, sang)
        me = bpy.data.meshes.new(f'{ten}{i}')
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=8, radius=r)
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(f'{ten}{i}', me)
        ob.location = (x, y, z)
        me.materials.append(mats[key])
        lien_ket(ob)
        ob.visible_diffuse = False
        ob.visible_shadow = False
        ob.visible_transmission = False


def dung_studio(vl, nen=True, cuong_do=1.0, tam_den=(0, 0, 0.32)):
    """phông cong + sàn bóng + bộ đèn sản phẩm (đèn chính ấm, viền cam / xanh thương hiệu)"""
    if nen:
        pts = [(-9.0, 0.0), (0.6, 0.0)] + [(0.6 + 0.9 * math.sin(t), 0.9 - 0.9 * math.cos(t)) for t in [i * math.pi / 2 / 12 for i in range(1, 13)]] + [(1.5, 3.5)]
        verts, faces = [], []
        for x in (-6, 6):
            for y, z in pts:
                verts.append((x, y, z))
        n = len(pts)
        for i in range(n - 1):
            faces.append((i, n + i, n + i + 1, i + 1))
        me = bpy.data.meshes.new('phong')
        me.from_pydata(verts, [], faces)
        ob = bpy.data.objects.new('phong', me)
        lien_ket(ob)
        tron(ob)
        me.materials.append(vl['san'])
        me.materials.append(vl['tuong'])
        for poly in me.polygons:
            poly.material_index = 0 if max(me.vertices[v].co.z for v in poly.vertices) < 0.01 else 1

    k = cuong_do
    tx, ty, tz = tam_den
    ds = {
        'chinh': den('chinh', 'AREA', (tx - 1.1, ty - 1.3, 1.25), (tx, ty, tz), (255, 244, 228), 70 * k, co=2.2, toa=90),
        'phu': den('phu', 'AREA', (tx + 1.3, ty - 1.1, 0.55), (tx, ty, tz - 0.02), (220, 232, 255), 30 * k, co=1.6, toa=90),
        'vien_cam': den('vien_cam', 'AREA', (tx + 0.85, ty + 0.75, 0.75), (tx, ty, tz), CAM, 80 * k, co=0.6, toa=50),
        'vien_xanh': den('vien_xanh', 'AREA', (tx - 0.85, ty + 0.8, 0.65), (tx, ty, tz - 0.02), XANH, 50 * k, co=0.6, toa=50),
        'dinh': den('dinh', 'AREA', (tx, ty - 0.2, 1.4), (tx, ty, tz + 0.08), (255, 250, 240), 12 * k, co=1.2, toa=80),
    }
    if nen:
        ds['quang_nen'] = den('quang_nen', 'SPOT', (tx, -0.6, 1.6), (tx, 1.5, 0.8), CAM, 700, spot=34)
    w = bpy.data.worlds.new('the_gioi')
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.014, 0.013, 0.013, 1)  # ánh sáng nền dịu, bớt tương phản
    bpy.context.scene.world = w
    return ds


def den_chi_chieu_vat(ten_den=('vien_cam', 'vien_xanh')):
    """đèn viền chỉ chiếu lên bình/cân, không chiếu lên phông -> sàn bóng không còn vệt đèn chói"""
    nhom = bpy.data.collections.new('nhan_den_vien')
    for ob in bpy.context.scene.objects:
        if ob.type == 'MESH' and ob.name != 'phong' and not ob.name.startswith('bokeh'):
            nhom.objects.link(ob)
    for t in ten_den:
        o = bpy.data.objects.get(t)
        if o is not None:
            o.light_linking.receiver_collection = nhom


# ================================================================== camera
def tao_camera(lens=70, fstop=2.8):
    cd = bpy.data.cameras.new('camera')
    cd.lens = lens
    cd.sensor_fit = 'VERTICAL'
    cd.sensor_height = 36
    cd.dof.use_dof = fstop > 0
    cd.dof.aperture_fstop = max(fstop, 0.5)
    cam = bpy.data.objects.new('camera', cd)
    lien_ket(cam)
    bpy.context.scene.camera = cam
    return cam


def dat_camera(cam, vi_tri, nhin, lay_net=None, lens=None, dich=(0.0, 0.0)):
    """đặt camera ở vi_tri nhìn về điểm nhin; lay_net: điểm lấy nét (mặc định = nhin)"""
    vi_tri, nhin = Vector(vi_tri), Vector(nhin)
    cam.location = vi_tri
    cam.rotation_euler = (nhin - vi_tri).to_track_quat('-Z', 'Y').to_euler()
    if lens:
        cam.data.lens = lens
    cam.data.shift_x, cam.data.shift_y = dich
    cam.data.dof.focus_distance = ((Vector(lay_net) if lay_net is not None else nhin) - vi_tri).length


def quy_dao(tam, khoang_cach, phuong_vi, nghieng):
    """vị trí camera quanh điểm tam: phuong_vi (độ, 0 = chính diện -y, dương = lệch sang phải), nghieng (độ, nhìn từ trên xuống)"""
    a, e = math.radians(phuong_vi), math.radians(nghieng)
    return Vector(tam) + khoang_cach * Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))


def chieu(cam, p, rong_anh=1080, cao_anh=1920):
    """điểm 3D -> toạ độ màn hình (px)"""
    v = world_to_camera_view(bpy.context.scene, cam, Vector(p))
    return [round(v.x * rong_anh, 1), round((1 - v.y) * cao_anh, 1)]


# ================================================================== render
def cai_dat_render(mau=24, ti_le=100, rong_anh=1080, cao_anh=1920, trong_suot=False):
    sc = bpy.context.scene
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
    sc.render.resolution_x = rong_anh
    sc.render.resolution_y = cao_anh
    sc.render.resolution_percentage = ti_le
    sc.render.film_transparent = trong_suot
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA' if trong_suot else 'RGB'
    sc.view_settings.view_transform = 'Standard'  # giữ đúng màu thương hiệu
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0.0
    sc.render.use_persistent_data = True
    sc.render.fps = 30
    return sc


def em(t):
    """nhanh dần rồi chậm dần (0..1)"""
    t = max(0.0, min(1.0, t))
    return t * t * (3 - 2 * t)


def cham_dan(t, mu=3):
    t = max(0.0, min(1.0, t))
    return 1 - (1 - t) ** mu


def doan(k, a, b):
    """0..1 khi k đi từ a tới b"""
    return max(0.0, min(1.0, (k - a) / max(1e-9, b - a)))


def tron_tron(a, b, t):
    return a + (b - a) * t
