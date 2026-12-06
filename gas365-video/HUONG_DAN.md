# Video quảng cáo – Quy trình bình gas (bản Gas 365 + bản không thương hiệu)

Video dọc 1080×1920, 30fps, ~60 giây, H.264 + AAC (âm lượng chuẩn hoá −14 LUFS cho Facebook/Reels).

| Bản | Video | Nội dung đăng bài | Lệnh xuất |
|---|---|---|---|
| Gas 365 (bản chính) | `out/gas365_quy_trinh_binh_gas.mp4` | `caption.txt` | `npm run tat-ca` |
| Không thương hiệu | `out/quy_trinh_binh_gas_khong_thuong_hieu.mp4` | `caption_khong_thuong_hieu.txt` | `npm run tat-ca:khong-thuong-hieu` |

Bản không thương hiệu giống hệt bản chính, chỉ khác: chữ "GAS 365" (logo, thanh trên cùng, nhãn bình, màng co, xe tải,
áo nhân viên, biển đại lý, phiếu giao nhận) đổi thành "GAS LPG"; cảnh kết ghi "CỬA HÀNG GAS" và đọc
"Cửa hàng gas sắp có mặt tại xã Mậu A…"; số seri bình đổi thành 102-2408-1256. Xem mục **Hai bản video** bên dưới.

## Cài đặt lần đầu

```bash
cd gas365-video
npm install              # Remotion + React
pip install edge-tts     # giọng đọc (cần Internet khi tạo giọng)
```

## Các lệnh hay dùng

| Lệnh | Việc làm |
|---|---|
| `npm run tat-ca` | Tạo lại giọng đọc (chỉ cảnh có lời thoại đổi) **và** xuất MP4 cuối |
| `npm run long-tieng` | Chỉ tạo giọng đọc (thêm `-- --tat-ca` để tạo lại hết). Trên Windows nếu báo thiếu `python3`: chạy `python scripts/tao_long_tieng.py` |
| `npm run render` | Chỉ xuất MP4 (khi đã có giọng đọc) |
| `npm run studio` | Mở Remotion Studio trên trình duyệt để xem/tua từng khung |
| `npm run xem-truoc` | Ảnh chụp 24 thời điểm + video nhỏ 540×960 trong `out/xem_truoc/` |
| `npm run tat-ca:khong-thuong-hieu` | Như `tat-ca` nhưng cho bản không thương hiệu (cũng có `long-tieng:…`, `render:…`, `studio:…`) |

Mọi lệnh đều nhận thêm `-- --ban <tên bản>` để làm bản khác, vd. `npm run xem-truoc -- --ban khong_thuong_hieu`.

## Hai bản video

Nội dung cả hai bản nằm chung trong `noi_dung.json`. Phần chính ở trên là bản Gas 365; mục `cacBan` → `khong_thuong_hieu`
**chỉ ghi những gì khác** bản chính:

```json
"cacBan": {
  "khong_thuong_hieu": {
    "tepVideo": "quy_trinh_binh_gas_khong_thuong_hieu.mp4",
    "caption": "caption_khong_thuong_hieu.txt",
    "thuongHieu": {"ten": "GAS LPG", "tieuDeKet": "CỬA HÀNG GAS", "slogan": "Bình gas 12kg tiêu chuẩn"},
    "canh": {
      "canh_1": {"soSeri": "102-2408-1256"},
      "canh_7": {"loiThoai": "*Cửa hàng gas* sắp có mặt tại *xã Mậu A*. ~An toàn hơn~, ~chuyên nghiệp hơn~, ~giá tốt hơn~!"}
    }
  }
}
```

- Sửa lời thoại/chữ ở phần chính → **cả hai bản** cùng đổi (nhớ xuất lại cả hai: `npm run tat-ca` và `npm run tat-ca:khong-thuong-hieu`).
- Muốn bản không thương hiệu khác thêm chỗ nào: thêm vào `cacBan.khong_thuong_hieu` (vd. `"canh": {"canh_2": {"loiThoai": "..."}}`).
- `thuongHieu.ten`: chữ in trên logo, thanh trên cùng, nhãn bình, màng co, xe tải, áo, biển đại lý, phiếu giao nhận (từ cuối tô cam).
  `thuongHieu.tieuDeKet`: chữ to ở cảnh kết (bỏ trống = dùng `ten`).
- Giọng đọc bản khác nằm trong `public/long_tieng/<bản>/` (cảnh nào lời giống bản chính thì chép luôn giọng bản chính),
  cảnh 3D trong `public/3d/<bản>/`. Đổi `thuongHieu.ten` hoặc `soSeri` thì phải render 3D lại cho bản đó:
  `npm run 3d:khong-thuong-hieu` (~1,5–2 giờ).
- Có thể thêm bản thứ ba theo cùng cách (thêm một mục mới trong `cacBan`, rồi chạy các lệnh với `-- --ban <tên>`).

## Sửa nhanh chữ / lời thoại → chỉ cần sửa `noi_dung.json`

Sửa xong chạy **`npm run tat-ca`** là có video mới (khoảng 2–3 phút).

1. **Lời thoại = phụ đề**: `canh[...].loiThoai`.
   - Bọc chữ trong `*dấu sao*` để tô **cam**, trong `~dấu ngã~` để tô **xanh** trên phụ đề.
   - Độ dài từng cảnh tự co giãn theo giọng đọc mới.
2. **Chữ trên thẻ trắng**: `chuTrenManHinh`, dạng `"BƯỚC 1: NHÀ MÁY"` (phần trước dấu `:` là nhãn cam). Dấu `→` được vẽ thành mũi tên.
   Chip "BƯỚC x/4" trên góc trái tự đếm theo các thẻ bắt đầu bằng "BƯỚC".
3. **Tiêu đề mở đầu (3 giây đầu)**: `tieuDeMoDau`, `phuDeMoDau`; số seri trên bình: `soSeri`.
4. **Màn kết** (`thuongHieu`): `slogan`, `sapCoMatTai` (chữ lớn "XÃ MẬU A"), `tinh`, `camKet` (3 thẻ cam kết).
   Video không có hotline/nút gọi. Khi khai trương muốn thêm số điện thoại: thêm vào `loiThoai` của `canh_7` và `caption.txt`.
5. **Kiểu cảnh**: `loai` chọn hình minh hoạ – `hook`, `san_pham`, `nha_may`, `phan_phoi`, `kiem_tra`, `phieu_giao_nhan`, `ket`.
   Có thể bỏ/đổi thứ tự cảnh trong mảng `canh`; giữ nguyên `loai` để dùng lại hình.
6. **Cách đọc**: `cachDoc` – chữ hiện trên phụ đề → cách giọng đọc phát âm (vd. `"12kg": "mười hai ki lô gam"`).
   Muốn đọc "Gas ba sáu lăm" thay vì "Gas ba trăm sáu mươi lăm": thêm `"365": "ba sáu lăm"`.
7. **Nhịp**: `truoc` / `sau` (giây trước/sau lời thoại trong cảnh), `nghiGiuaCau` (nghỉ giữa 2 câu),
   `thoiLuongVideo.toiThieu` (video ngắn hơn thì tự kéo dài đuôi các cảnh cho đủ).
8. **Giọng / tốc độ**: `giongDoc` (vd. `vi-VN-NamMinhNeural` là giọng nam), `tocDo` (vd. `+5%`).
9. **Âm thanh**: `amLuongNhacNen` (0.15 = 15%), `hieuUngAmThanh` (`false` để tắt tiếng hiệu ứng/môi trường).

> Các chuyển động được canh theo từ khoá trong lời thoại:
> - hook: “nguồn gốc”, “từ đâu”, “an toàn”, “không”
> - san_pham: “tiêu chuẩn”, “số seri”, “truy xuất”, “số kiểm định”, “đảm bảo”, “trọng lượng”, “12kg”
> - nha_may: “chiết nạp”, “niêm màng co”, “tem chống”
> - phan_phoi: “đại lý”, “chuyển”, “quý khách”
> - kiem_tra: “tem”, “niêm màng co”, “đầy đủ”, “kiểm tra trọng lượng”, “loại bình”, “10kg”, “11kg”, “lưu ý”, “12kg”, “an toàn”
> - phieu_giao_nhan: “yêu cầu”, “phiếu giao nhận”, “số seri”, “bình gas”, “quyền lợi”
> - ket: “sắp có mặt”, “xã”, “an toàn”, “chuyên nghiệp”, “giá tốt”
>
> Nếu bỏ từ khoá nào, hiệu ứng đó vẫn chạy nhưng theo thời điểm mặc định.
>
> Cảnh kiểm tra trọng lượng vẽ bình 10kg/11kg nhỏ hơn bình 12kg để dễ hiểu (có ghi chú "*Hình minh hoạ").

## Nhạc nền và video tự quay

- **Nhạc**: chép 1 file `.mp3/.wav/.m4a` vào `assets/music/` → tự dùng ở 15%, có fade đầu/cuối.
- **Video tự quay**: đặt tên `assets/clips/canh_1.mp4` … `canh_7.mp4` → dùng làm nền cho cảnh tương ứng
  (minh hoạ được thay bằng video; thẻ chữ, biên bản, dấu tích, phụ đề vẫn giữ). Nên quay dọc 9:16.

Không có thì video dùng minh hoạ động và hiệu ứng âm thanh nhẹ (tiếng máy, tiếng dế, tiếng đồng hồ – không phải nhạc).

## Cảnh 3D bằng Blender

Các cảnh có bình gas dùng hình 3D render bằng Blender (Cycles), phần còn lại (nhà máy, xe tải, nhân vật) vẫn là hình vẽ.

| Cảnh 3D | Dùng ở | Nội dung |
|---|---|---|
| `hook` | Cảnh 1 | máy quay lùi ra từ tấm số seri thấy cả bình |
| `san_pham` | Cảnh 2 | bình xoay ra mặt trước trên cân điện tử |
| `mang_co` | Cảnh 3 (cận cổ bình) | màng co thả xuống, co ôm van; tem chống giả bật lên |
| `nhan_hang` | Cảnh 5 (kính lúp) | ảnh tĩnh phóng 2x để kính lúp soi tem + màng co |
| `can` | Cảnh 5 (cân) | bình 12kg trên cân, bình 10kg / 11kg (nhỏ hơn) trượt vào |
| `ket` | Cảnh 7 | bình nền trong suốt cho màn kết |

```bash
pip install bpy pillow                          # Blender dạng gói Python (~400 MB)
python3 blender/canh_3d.py --xem                # xem nhanh bố cục mọi cảnh -> out/blender/xem/ (~30 giây)
python3 blender/canh_3d.py                      # render tất cả -> public/3d/ (~1,5–2 giờ trên CPU 4 nhân)
python3 blender/canh_3d.py can --lai            # render lại riêng 1 cảnh
python3 blender/canh_3d.py --chi-neo            # chỉ tính lại điểm neo (vài giây)
python3 blender/canh_3d.py --ban khong_thuong_hieu   # render cho bản không thương hiệu -> public/3d/khong_thuong_hieu/
npm run render                                  # xuất video, tự dùng các cảnh 3D có trong public/3d/
```

- **Không cần render 3D lại khi sửa lời thoại.** Clip 3D chỉ chứa đoạn có chuyển động; Remotion tự kéo/giữ đoạn đó
  theo mốc giọng đọc (vd. màng co rơi đúng lúc đọc "niêm màng co", tem bật lên khi đọc "tem chống") rồi giữ khung cuối.
- Chữ, số trên màn hình cân, nhãn THIẾU/ĐỦ, đường chỉ dẫn do Remotion vẽ đè, bám theo các điểm neo trong `public/3d/<ten>.json`.
- Tắt 3D, quay về toàn bộ hình vẽ: đặt `"dung3D": false` trong `noi_dung.json`. Cảnh nào thiếu file 3D cũng tự dùng hình vẽ.
- Số seri lấy từ `soSeri`, chữ trên nhãn bình và màng co lấy từ `thuongHieu.ten` trong `noi_dung.json`
  (sửa thì render lại cả 6 cảnh: `npm run 3d`, bản không thương hiệu: `npm run 3d:khong-thuong-hieu`).
- Mã nguồn: `blender/dung_binh.py` (dựng bình, cân, phông, đèn, camera), `blender/canh_3d.py` (từng cảnh, góc máy, chuyển động).
  Thêm `--luu-blend` để lưu file `.blend` mở bằng phần mềm Blender.

## Sửa sâu hơn (hình ảnh)

| File | Nội dung |
|---|---|
| `src/theme.ts` | Bảng màu (cam #FF6B00, xanh #00A86B, nền #111) |
| `src/scenes/Scene1Hook.tsx` … `Scene7End.tsx` | 7 cảnh (hook, sản phẩm, nhà máy, phân phối, kiểm tra, phiếu giao nhận, kết) |
| `src/Video.tsx` | Ghép cảnh theo `loai`, mốc "ĐỘ AN TOÀN", chip "BƯỚC x/4" |
| `src/ba_d.tsx` | Ghép clip 3D: đổi khung theo giọng đọc, điểm neo, số trên cân 3D |
| `src/art/` | Bình gas (màng co, tem chống giả, số kiểm định `SO_KIEM_DINH` trong `Cylinder.tsx`), cân, nhân viên Mai, xe tải, bếp, nhà máy, đường |
| `src/ui/Overlay.tsx` | Phụ đề, thẻ "BƯỚC", chip thương hiệu, đồng hồ "ĐỘ AN TOÀN" |
| `scripts/ban.mjs`, `scripts/ban.py` | Chọn bản video (trộn `cacBan` vào nội dung chính) |
| `scripts/xuat_video.mjs` | Xuất một bản: chuẩn bị dữ liệu → render → chuẩn hoá âm lượng |
| `scripts/tao_hieu_ung.sh` | Tạo lại các hiệu ứng âm thanh (cần ffmpeg) |

Vùng an toàn: mọi chữ thông tin nằm trong khoảng y = 210 … 1700 (chừa ~200px trên/dưới cho giao diện Facebook).

Font: Be Vietnam Pro (Google Fonts, giấy phép OFL) nằm sẵn trong `public/fonts/`, không cần mạng khi xuất.

Lưu ý giấy phép Remotion: miễn phí cho cá nhân và công ty tối đa 3 người; đơn vị lớn hơn cần mua giấy phép công ty (remotion.dev/license).
