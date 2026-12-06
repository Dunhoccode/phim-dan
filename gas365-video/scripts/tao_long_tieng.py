#!/usr/bin/env python3
"""Tạo lồng tiếng cho từng cảnh bằng edge-tts và ghi mốc thời gian từng chữ.

Đọc  : noi_dung.json
Ghi  : public/long_tieng/canh_N.mp3  (mỗi cảnh một file)
       public/long_tieng/thoi_gian.json (độ dài + mốc từng chữ cho phụ đề)

Chạy : python3 scripts/tao_long_tieng.py          (chỉ tạo lại cảnh có lời thoại đổi)
       python3 scripts/tao_long_tieng.py --tat-ca  (tạo lại toàn bộ)
       python3 scripts/tao_long_tieng.py --ban khong_thuong_hieu
             (bản khác trong noi_dung.json -> cacBan; ghi vào public/long_tieng/<bản>/,
              cảnh nào lời thoại giống bản chính thì chép luôn giọng của bản chính)
"""
import asyncio
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

try:
    import edge_tts
except ImportError:
    sys.exit("Thiếu edge-tts. Cài bằng: pip install edge-tts")

GOC = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(GOC / "scripts"))
import ban as _ban  # noqa: E402

BAN = _ban.ten_ban()
THU_MUC_CHINH = GOC / "public" / "long_tieng"
THU_MUC_RA = _ban.thu_muc_ban(THU_MUC_CHINH, BAN)
FILE_THOI_GIAN = THU_MUC_RA / "thoi_gian.json"

DAU_CAU = ".,!?;:…\"'“”()"


def tach_danh_dau(van_ban: str):
    """'Gọi *ngay* ~an toàn~' -> [(từ, kiểu)] với kiểu = 'cam' | 'xanh' | None."""
    ket_qua, kieu, tu, kieu_tu = [], None, "", None
    for ky_tu in van_ban:
        if ky_tu in "*~":
            moi = "cam" if ky_tu == "*" else "xanh"
            kieu = None if kieu == moi else moi
            if tu and kieu_tu is None:
                kieu_tu = kieu
            continue
        if ky_tu.isspace():
            if tu:
                ket_qua.append((tu, kieu_tu))
            tu, kieu_tu = "", None
            continue
        if not tu:
            kieu_tu = kieu
        elif kieu and not kieu_tu:
            kieu_tu = kieu
        tu += ky_tu
    if tu:
        ket_qua.append((tu, kieu_tu))
    return ket_qua


def chuan_hoa(s: str) -> str:
    s = unicodedata.normalize("NFC", s).lower()
    return "".join(c for c in s if c.isalnum())


def tach_loi(tu: str):
    """Tách dấu câu đầu/cuối: '"0926.555.365!"' -> ('"', '0926.555.365', '!"')."""
    dau = len(tu) - len(tu.lstrip(DAU_CAU))
    cuoi = len(tu.rstrip(DAU_CAU))
    return tu[:dau], tu[dau:cuoi], tu[cuoi:]


def thoi_luong_mp3(duong_dan: Path) -> float:
    if shutil.which("ffprobe"):
        try:
            ra = subprocess.run(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration",
                 "-of", "csv=p=0", str(duong_dan)],
                capture_output=True, text=True, check=True,
            ).stdout.strip()
            return float(ra)
        except Exception:
            pass
    # edge-tts xuất MP3 48 kbps CBR
    return duong_dan.stat().st_size * 8 / 48000


async def doc(van_ban: str, giong: str, toc_do: str, file_ra: Path):
    proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy") or None
    lan_thu = 0
    while True:
        try:
            giao_tiep = edge_tts.Communicate(
                van_ban, giong, rate=toc_do, boundary="WordBoundary", proxy=proxy
            )
            moc = []
            with open(file_ra, "wb") as f:
                async for goi in giao_tiep.stream():
                    if goi["type"] == "audio":
                        f.write(goi["data"])
                    elif goi["type"] == "WordBoundary":
                        bat_dau = goi["offset"] / 1e7
                        moc.append({"text": goi["text"], "start": bat_dau,
                                    "end": bat_dau + goi["duration"] / 1e7})
            return moc
        except Exception as loi:  # mạng chập chờn -> thử lại
            lan_thu += 1
            if lan_thu >= 4:
                raise
            print(f"   ! lỗi ({loi}); thử lại lần {lan_thu}...")
            await asyncio.sleep(2 * lan_thu)


def ghep_moc(tu_hien_thi, moc, thoi_luong):
    """Gán thời gian cho từng chữ phụ đề dựa trên mốc chữ của giọng đọc."""
    ket_qua, j, lech = [], 0, False
    for muc in tu_hien_thi:
        dich = chuan_hoa(muc["noiDoc"])
        if not dich:
            ket_qua.append(None)
            continue
        gop, bd, kt, j0 = "", None, None, j
        while j < len(moc) and len(gop) < len(dich):
            gop += chuan_hoa(moc[j]["text"])
            bd = moc[j]["start"] if bd is None else bd
            kt = moc[j]["end"]
            j += 1
        if gop != dich:
            lech = True
            j = j0
            ket_qua.append(None)
        else:
            ket_qua.append((bd, kt))
    # Chữ nào không ghép được -> nội suy theo độ dài ký tự
    if any(r is None for r in ket_qua):
        if lech:
            print("   ! Lời thoại và giọng đọc không khớp hoàn toàn, phụ đề dùng thời gian ước lượng cho vài chữ.")
        for i, r in enumerate(ket_qua):
            if r is not None:
                continue
            truoc = next((ket_qua[k][1] for k in range(i - 1, -1, -1) if ket_qua[k]), 0.05)
            sau = next((ket_qua[k][0] for k in range(i + 1, len(ket_qua)) if ket_qua[k]), thoi_luong - 0.1)
            nhom = [k for k in range(i, len(ket_qua)) if ket_qua[k] is None]
            nhom = nhom[: next((n for n, k in enumerate(nhom) if k != i + n), len(nhom))]
            tong = sum(max(1, len(tu_hien_thi[k]["text"])) for k in nhom)
            t = truoc
            for k in nhom:
                d = (sau - truoc) * max(1, len(tu_hien_thi[k]["text"])) / tong
                ket_qua[k] = (t, t + d)
                t += d
    return ket_qua


async def main():
    tao_lai_het = "--tat-ca" in sys.argv
    cau_hinh = _ban.doc_noi_dung(BAN)
    if BAN:
        print(f"Bản: {BAN} -> {THU_MUC_RA.relative_to(GOC)}")
    giong = cau_hinh.get("giongDoc", "vi-VN-HoaiMyNeural")
    toc_do = cau_hinh.get("tocDo", "+5%")
    cach_doc = cau_hinh.get("cachDoc", {})
    THU_MUC_RA.mkdir(parents=True, exist_ok=True)
    cu = json.loads(FILE_THOI_GIAN.read_text(encoding="utf-8")) if FILE_THOI_GIAN.exists() else {}
    file_chinh = THU_MUC_CHINH / "thoi_gian.json"
    chinh = json.loads(file_chinh.read_text(encoding="utf-8")) if BAN and file_chinh.exists() else {}
    moi = {}

    for canh in cau_hinh["canh"]:
        ma = canh["id"]
        tu_hien_thi = []
        for tu, kieu in tach_danh_dau(canh["loiThoai"]):
            dau, loi, cuoi = tach_loi(tu)
            noi_doc = cach_doc.get(loi, loi)
            tu_hien_thi.append({"text": tu, "style": kieu, "noiDoc": noi_doc, "doc": dau + noi_doc + cuoi})
        cau_doc = " ".join(m["doc"] for m in tu_hien_thi)
        dau_van = hashlib.sha1(f"{giong}|{toc_do}|{cau_doc}".encode("utf-8")).hexdigest()
        file_mp3 = THU_MUC_RA / f"{ma}.mp3"

        mp3_chinh = THU_MUC_CHINH / f"{ma}.mp3"
        if not tao_lai_het and cu.get(ma, {}).get("hash") == dau_van and file_mp3.exists():
            print(f"= {ma}: giữ nguyên (lời thoại không đổi)")
            moc = cu[ma]["mocGoc"]
        elif not tao_lai_het and chinh.get(ma, {}).get("hash") == dau_van and mp3_chinh.exists():
            print(f"= {ma}: giống bản chính -> dùng lại giọng đọc của bản chính")
            shutil.copyfile(mp3_chinh, file_mp3)
            moc = chinh[ma]["mocGoc"]
        else:
            print(f"> {ma}: đang tạo giọng đọc...\n   \"{cau_doc}\"")
            moc = await doc(cau_doc, giong, toc_do, file_mp3)

        thoi_luong = thoi_luong_mp3(file_mp3)
        thoi_gian = ghep_moc(tu_hien_thi, moc, thoi_luong)
        moi[ma] = {
            "hash": dau_van,
            "loiThoai": canh["loiThoai"],
            "file": file_mp3.relative_to(GOC / "public").as_posix(),
            "thoiLuong": round(thoi_luong, 3),
            "tu": [
                {"text": m["text"], "style": m["style"],
                 "start": round(t[0], 3), "end": round(t[1], 3)}
                for m, t in zip(tu_hien_thi, thoi_gian)
            ],
            "mocGoc": moc,
        }
        print(f"   {ma}: {thoi_luong:.2f} giây")

    FILE_THOI_GIAN.write_text(json.dumps(moi, ensure_ascii=False, indent=1), encoding="utf-8")
    tong = sum(v["thoiLuong"] for v in moi.values())
    print(f"Xong. Tổng thời lượng lời thoại: {tong:.1f} giây -> {FILE_THOI_GIAN.relative_to(GOC)}")


if __name__ == "__main__":
    asyncio.run(main())
