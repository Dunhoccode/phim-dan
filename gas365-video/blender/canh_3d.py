"""
Render các cảnh 3D cho video quy trình bình gas (Blender `bpy` + Cycles CPU).

Mỗi cảnh chỉ render ĐOẠN CÓ CHUYỂN ĐỘNG; Remotion tự canh đoạn đó theo giọng đọc và giữ khung cuối,
nên sửa lời thoại / làm lại lồng tiếng KHÔNG cần render 3D lại.
Chữ, số trên cân, nhãn THIẾU/ĐỦ... do Remotion vẽ đè, bám theo các "điểm neo" ghi trong <ten>.json.

Chạy:
  python3 blender/canh_3d.py                    -> render tất cả cảnh (lâu, ~1,5–2 giờ trên CPU 4 nhân)
  python3 blender/canh_3d.py hook can           -> chỉ các cảnh này
  python3 blender/canh_3d.py --xem              -> xem nhanh bố cục (ảnh nhỏ, ít mẫu) -> out/blender/xem/
  python3 blender/canh_3d.py --chi-neo          -> chỉ tính lại điểm neo (vài giây)
  python3 blender/canh_3d.py hook --lai         -> render lại cả các khung đã có
  python3 blender/canh_3d.py --ban khong_thuong_hieu   -> render cho bản khác (noi_dung.json -> cacBan)

Kết quả: public/3d/<ten>.mp4 (hoặc .jpg/.png với ảnh tĩnh) + public/3d/<ten>.json
         (bản khác: public/3d/<bản>/..., khung hình ở out/blender/<bản>/...)
Danh sách cảnh: hook, san_pham, mang_co, nhan_hang, can, ket
"""
import argparse
import json
import math
import os
import random
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import dung_binh as D  # noqa: E402

RA = os.path.join(D.GOC, 'public', '3d')
KHUNG_DIR = os.path.join(D.GOC, 'out', 'blender')


def lerp(a, b, t):
    if isinstance(a, (tuple, list)):
        return tuple(x + (y - x) * t for x, y in zip(a, b))
    return a + (b - a) * t


def nay(t):
    """bật lên quá đà rồi về 1 (0..1 -> 0..1)"""
    t = max(0.0, min(1.0, t))
    if t <= 0:
        return 0.0
    u = t - 1
    return 1 + 2.7 * u**3 + 1.7 * u**2


# ================================================================== các cảnh
def canh_hook(vl):
    """Cảnh 1: camera bắt đầu sát tấm số seri rồi lùi ra thấy cả bình."""
    D.dung_studio(vl)
    b = D.dung_binh('binh', vl)
    D.den_chi_chieu_vat()
    cam = D.tao_camera(lens=70, fstop=4)
    N = 40
    seri = (0, -0.151, 0.368)

    def dat(k):
        t = D.em(k / (N - 1))
        tam = lerp(seri, (0, 0, 0.352), t)
        d = math.exp(lerp(math.log(0.9), math.log(2.62), t))
        D.dat_camera(cam, D.quy_dao(tam, d, lerp(12, -4, t), lerp(3, 8.5, t)), tam, lay_net=seri)

    neo = {k: (lambda k=k: b.diem(k)) for k in ('seri_trai', 'seri_phai', 'seri_giua', 'seri_tt', 'seri_tp', 'seri_dt', 'seri_dp', 'van', 'tay_van', 'kd', 'dinh', 'day', 'trai', 'phai')}
    return dict(N=N, dat=dat, neo=neo, cam=cam)


def canh_san_pham(vl):
    """Cảnh 2: bình xoay ra mặt trước trên cân điện tử, đặt lệch trái chừa chỗ cho thẻ thông số."""
    D.dung_studio(vl, tam_den=(0, 0, 0.42))
    can = D.dung_can('can', vl)
    b = D.dung_binh('binh', vl, vi_tri=(0, 0, can.mat_can))
    cam = D.tao_camera(lens=60, fstop=4)
    N = 48

    def dat(k):
        t = D.cham_dan(k / (N - 1), 3)
        b.dat(xoay=math.radians(lerp(-62, 0, t)))
        tam = (0, 0, 0.45)
        D.dat_camera(cam, D.quy_dao(tam, lerp(2.85, 2.55, t), lerp(-16, -3, t), lerp(9, 7, t)), tam, lay_net=(0, -0.15, 0.45), dich=(0.152, 0))

    D.den_chi_chieu_vat()
    neo = {k: (lambda k=k: b.diem(k)) for k in ('seri_phai', 'seri_giua', 'kd', 'kd_phai', 'dai_giua', 'dai_phai', 'dinh', 'trai', 'phai', 'van')}
    neo.update({k: (lambda k=k: can.diem(k)) for k in ('lcd_tt', 'lcd_tp', 'lcd_dt', 'lcd_dp', 'lcd', 'can_day')})
    return dict(N=N, dat=dat, neo=neo, cam=cam)


def _bokeh(seed, mau, n=16, vung=((-0.45, 0.45), (0.55, 1.35), (0.3, 1.05)), r=(0.012, 0.03), sang=(6, 16)):
    rnd = random.Random(seed)
    ds = []
    for _ in range(n):
        ds.append((rnd.uniform(*vung[0]), rnd.uniform(*vung[1]), rnd.uniform(*vung[2]), rnd.uniform(*r), rnd.choice(mau), round(rnd.uniform(*sang))))
    D.bokeh(ds)


def _can_canh(vl, bokeh_mau, seed):
    D.dung_studio(vl, tam_den=(0, 0, 0.5), cuong_do=0.6)
    D.den('can_canh', 'AREA', (-0.55, -0.95, 0.95), (0, 0, 0.55), (255, 244, 228), 12, co=0.8)
    D.den('vien_tren', 'AREA', (0.35, 0.45, 1.0), (0, 0, 0.56), (255, 236, 210), 7, co=0.6)
    _bokeh(seed, bokeh_mau)
    b = D.dung_binh('binh', vl, lo_tay=(0.13, 0.3, 0.078))
    D.den_chi_chieu_vat()
    return b


TEM = (0, -0.0459, 0.5505)


def canh_mang_co(vl):
    """Cảnh 3 (cận cổ bình): màng co thả xuống, co ôm van (0–40); tem chống giả bật lên (41–55)."""
    b = _can_canh(vl, [(255, 150, 60), (255, 190, 110), (150, 200, 255), (255, 120, 40)], 7)
    nhiet = D.den('nhiet', 'POINT', (0.0, -0.072, 0.552), None, (255, 110, 30), 0.0, co=0.01)
    cam = D.tao_camera(lens=95, fstop=2.8)
    N = 56

    def dat(k):
        b.mang_co(roi=0.17 * (1 - D.em(D.doan(k, 14, 28))), long=1 - D.cham_dan(D.doan(k, 26, 40), 2))
        nhiet.data.energy = 2.5 * math.sin(math.pi * D.doan(k, 26, 40))
        b.tem_chong_gia(nay(D.doan(k, 41, 51)))
        u = k / (N - 1)
        tam = (0, -0.03, 0.535)
        D.dat_camera(cam, D.quy_dao(tam, lerp(1.27, 1.19, u), lerp(-9, 7, u), 8.5), tam, lay_net=TEM)

    neo = {k: (lambda k=k: b.diem(k)) for k in ('tem', 'mang', 'mang_trai', 'mang_in', 'van', 'kd')}
    return dict(N=N, dat=dat, neo=neo, cam=cam)


def canh_nhan_hang(vl):
    """Cảnh 5 (ảnh tĩnh, phóng 2x để kính lúp soi): bình khách vừa nhận, ánh đèn ấm trong nhà."""
    b = _can_canh(vl, [(255, 205, 130), (255, 235, 200), (255, 180, 90)], 3)
    cam = D.tao_camera(lens=95, fstop=2.8)

    def dat(k):
        tam = (0, -0.03, 0.535)
        D.dat_camera(cam, D.quy_dao(tam, 1.2, 5, 8.5), tam, lay_net=TEM)

    neo = {k: (lambda k=k: b.diem(k)) for k in ('tem', 'mang', 'mang_trai', 'mang_in', 'van')}
    return dict(N=1, dat=dat, neo=neo, cam=cam, anh='jpg', ti_le_anh=200)


DON_VI = [(10, 0.74, -0.46, 7), (11, 0.86, 0.0, -5), (12, 1.0, 0.46, 2)]


def canh_can(vl):
    """Cảnh 5 (cân): đầu tiên chỉ bình 12kg; camera lùi + lia trái khi bình 10kg, 11kg trượt vào (0–24),
    rồi đẩy máy vào bình 12kg tiêu chuẩn (25–44)."""
    D.dung_studio(vl, tam_den=(0, 0, 0.3), cuong_do=1.15)
    don_vi = []
    for kg, s, x, xoay in DON_VI:
        c = D.dung_can(f'can{kg}', vl, (x, 0, 0))
        b = D.dung_binh(f'b{kg}', vl, (x, 0, c.mat_can), s, math.radians(xoay))
        don_vi.append((kg, x, c, b))
    cam = D.tao_camera(lens=50, fstop=5.6)
    D.den_chi_chieu_vat()
    N1, N = 25, 45

    def dat(k):
        u = min(k, N1 - 1) / (N1 - 1)
        t = D.em(u)
        for kg, x, c, b in don_vi:
            xx = x if kg == 12 else x - (1 - D.cham_dan(u, 2)) * 1.9
            c.goc.location = (xx, 0, 0)
            b.dat(vi_tri=(xx, 0, c.mat_can))
        tam = lerp((0.46, 0, 0.148), (0, 0, 0.139), t)
        d, az = lerp(3.05, 3.7, t), 0.0
        if k >= N1:  # đẩy máy vào bình 12kg
            t2 = D.em((k - (N1 - 1)) / (N - N1))
            tam = lerp(tam, (0.46, 0, 0.15), t2)
            d, az = lerp(d, 2.67, t2), lerp(0, 5, t2)
        D.dat_camera(cam, D.quy_dao(tam, d, az, 8), tam, lay_net=(tam[0], -0.19, 0.3))

    neo = {}
    for kg, x, c, b in don_vi:
        for k in ('lcd_tt', 'lcd_tp', 'lcd_dt', 'lcd_dp', 'lcd'):
            neo[f'{k}{kg}'] = lambda c=c, k=k: c.diem(k)
        neo[f'dinh{kg}'] = lambda b=b: b.diem('dinh')
        neo[f'trai{kg}'] = lambda b=b: b.diem('trai')
        neo[f'phai{kg}'] = lambda b=b: b.diem('phai')
    return dict(N=N, dat=dat, neo=neo, cam=cam)


def canh_ket(vl):
    """Cảnh 7: bình 3/4 nền trong suốt cho màn kết."""
    D.dung_studio(vl, nen=False, tam_den=(0, 0, 0.32), cuong_do=1.1)
    b = D.dung_binh('binh', vl, xoay=math.radians(-14))
    cam = D.tao_camera(lens=100, fstop=0)

    def dat(k):
        tam = (0, 0, 0.312)
        D.dat_camera(cam, D.quy_dao(tam, 2.0, -10, 11), tam)

    neo = {k: (lambda k=k: b.diem(k)) for k in ('dinh', 'day', 'tem')}
    return dict(N=1, dat=dat, neo=neo, cam=cam, anh='png', trong_suot=True, kich_thuoc=(600, 1160))


CANH = {
    'hook': canh_hook,
    'san_pham': canh_san_pham,
    'mang_co': canh_mang_co,
    'nhan_hang': canh_nhan_hang,
    'can': canh_can,
    'ket': canh_ket,
}


# ================================================================== chạy
def ffmpeg(*lenh):
    subprocess.run(['npx', 'remotion', 'ffmpeg', '-y', '-v', 'error', *lenh], cwd=D.GOC, check=True)


def chay(ten, anh, args, moc_ma):
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    vl = D.tao_vat_lieu(anh)
    cfg = CANH[ten](vl)
    N, cam = cfg['N'], cfg['cam']
    rw, rh = cfg.get('kich_thuoc', (1080, 1920))
    la_anh = 'anh' in cfg
    if args.xem:
        mau, ti_le = args.mau or 6, args.ti_le or 25
    else:
        mau, ti_le = args.mau or (48 if la_anh else 24), args.ti_le or cfg.get('ti_le_anh', 100)
    D.cai_dat_render(mau, ti_le, rw, rh, cfg.get('trong_suot', False))
    sc = bpy.context.scene
    if args.luu_blend:
        cfg['dat'](0)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(KHUNG_DIR, f'{ten}.blend'))

    if args.khung:
        ve = [int(x) for x in args.khung.split(',')]
    elif args.xem:
        ve = sorted({0, N // 2, N - 1})
    elif args.chi_neo:
        ve = []
    else:
        ve = list(range(N))

    os.makedirs(RA, exist_ok=True)
    thu_muc = os.path.join(KHUNG_DIR, 'xem' if args.xem else ten)
    os.makedirs(thu_muc, exist_ok=True)
    neo = {k: [] for k in cfg['neo']}
    print(f'[{ten}] {N} khung, render {len(ve)} khung ({mau} mẫu, {ti_le}%)', flush=True)
    for k in range(N):
        cfg['dat'](k)
        bpy.context.view_layer.update()
        for ten_neo, ham in cfg['neo'].items():
            neo[ten_neo].append(D.chieu(cam, ham(), rw, rh))
        if k not in ve:
            continue
        if args.xem:
            tep = os.path.join(thu_muc, f'{ten}_{k:04d}.png')
        elif la_anh:
            tep = os.path.join(thu_muc, f'anh.png')
        else:
            tep = os.path.join(thu_muc, f'khung_{k:04d}.png')
        if not args.xem and not args.lai and os.path.exists(tep) and (args.tiep or os.path.getmtime(tep) > moc_ma):
            continue
        t = time.time()
        sc.render.filepath = tep
        bpy.ops.render.render(write_still=True)
        print(f'  [{ten}] khung {k}: {time.time() - t:.1f}s', flush=True)

    goc_tep = f'3d/{D.BAN}/{ten}' if D.BAN else f'3d/{ten}'
    du = {
        'ten': ten,
        'loai': 'anh' if la_anh else 'video',
        'tep': f'{goc_tep}.{cfg["anh"]}' if la_anh else f'{goc_tep}.mp4',
        'soKhung': N,
        'rong': rw,
        'cao': rh,
        'neo': neo,
    }
    with open(os.path.join(RA, f'{ten}.json'), 'w', encoding='utf-8') as fp:
        json.dump(du, fp, ensure_ascii=False, separators=(',', ':'))

    if not args.xem and not args.chi_neo and not args.khung:
        if la_anh:
            dich = os.path.join(D.GOC, 'public', du['tep'])
            if cfg['anh'] == 'jpg':
                ffmpeg('-i', os.path.join(thu_muc, 'anh.png'), '-q:v', '3', dich)
            else:
                import shutil

                shutil.copyfile(os.path.join(thu_muc, 'anh.png'), dich)
        else:
            ffmpeg('-framerate', '30', '-start_number', '0', '-i', os.path.join(thu_muc, 'khung_%04d.png'),
                   '-c:v', 'libx264', '-crf', '15', '-preset', 'slow', '-g', '10', '-pix_fmt', 'yuv420p',
                   '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
                   '-movflags', '+faststart', os.path.join(D.GOC, 'public', du['tep']))
        print(f'[{ten}] -> public/{du["tep"]}', flush=True)
    print(f'[{ten}] xong sau {time.time() - t0:.0f}s', flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('canh', nargs='*', help=f'tên cảnh: {", ".join(CANH)} (bỏ trống = tất cả)')
    ap.add_argument('--xem', action='store_true', help='xem nhanh bố cục: khung đầu/giữa/cuối, ảnh 25%%, ít mẫu')
    ap.add_argument('--chi-neo', action='store_true', help='chỉ tính điểm neo, không render')
    ap.add_argument('--khung', type=str, default='', help='chỉ render các khung này, vd 0,20,39')
    ap.add_argument('--mau', type=int, default=0, help='số mẫu Cycles')
    ap.add_argument('--ti-le', type=int, default=0, help='phần trăm độ phân giải')
    ap.add_argument('--lai', action='store_true', help='render lại cả khung đã có')
    ap.add_argument('--tiep', action='store_true', help='giữ mọi khung đã render (kể cả khi đã sửa mã), chỉ render khung còn thiếu')
    ap.add_argument('--luu-blend', action='store_true', help='lưu file .blend để mở bằng Blender')
    ap.add_argument('--ban', type=str, default=os.environ.get('BAN', ''), help='bản video trong noi_dung.json -> cacBan (bỏ trống = bản chính)')
    args = ap.parse_args(sys.argv[1:])
    global RA, KHUNG_DIR
    D.chon_ban(args.ban.strip())
    RA = os.path.join(D.GOC, 'public', '3d', D.BAN) if D.BAN else os.path.join(D.GOC, 'public', '3d')
    KHUNG_DIR = os.path.join(D.GOC, 'out', 'blender', D.BAN) if D.BAN else os.path.join(D.GOC, 'out', 'blender')
    if D.BAN:
        print(f'Bản: {D.BAN} (thương hiệu "{D.TEN_HIEU}", seri {D.SERI})', flush=True)
    ds = args.canh or list(CANH)
    sai = [c for c in ds if c not in CANH]
    if sai:
        sys.exit(f'Không có cảnh: {", ".join(sai)}. Chọn trong: {", ".join(CANH)}')
    moc_ma = max(os.path.getmtime(__file__), os.path.getmtime(D.__file__))
    anh = D.tao_anh()
    for ten in ds:
        chay(ten, anh, args, moc_ma)


main()
