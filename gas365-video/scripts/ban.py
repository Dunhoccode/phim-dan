"""Chọn BẢN video (Python). Bản chính = noi_dung.json; bản khác = "cacBan" -> <tên> trong noi_dung.json,
chỉ ghi những gì khác bản chính (thuongHieu, lời thoại cảnh nào đó, ...).

Chọn bản: tham số `--ban <tên>` hoặc biến môi trường BAN=<tên>. Bỏ trống = bản chính.
Giống hệt scripts/ban.mjs (bản Node) – sửa một bên thì sửa cả bên kia.
"""
import copy
import json
import os
import sys
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent


def ten_ban(argv=None):
    argv = sys.argv if argv is None else argv
    for i, a in enumerate(argv):
        if a == '--ban' and i + 1 < len(argv):
            return argv[i + 1].strip()
        if a.startswith('--ban='):
            return a.split('=', 1)[1].strip()
    return os.environ.get('BAN', '').strip()


def tron(nd, ban=''):
    """nội dung bản chính + phần khác của bản `ban` (không sửa `nd`)"""
    nd = copy.deepcopy(nd)
    cac_ban = nd.pop('cacBan', {}) or {}
    if not ban:
        return nd
    if ban not in cac_ban:
        sys.exit(f'Không có bản "{ban}" trong noi_dung.json -> "cacBan". Có: {", ".join(cac_ban) or "(trống)"}')
    for k, v in cac_ban[ban].items():
        if k.startswith('_'):
            continue
        if k == 'canh':
            for c in nd['canh']:
                c.update(v.get(c['id'], {}))
        elif isinstance(v, dict) and isinstance(nd.get(k), dict):
            nd[k] = {**nd[k], **v}
        else:
            nd[k] = v
    return nd


def doc_noi_dung(ban=''):
    return tron(json.loads((GOC / 'noi_dung.json').read_text(encoding='utf-8')), ban)


def thu_muc_ban(goc, ban=''):
    """thư mục con riêng của bản (bản chính dùng thẳng thư mục gốc)"""
    return Path(goc) / ban if ban else Path(goc)
