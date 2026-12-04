# Video quảng cáo Gas 365 – Quy trình bình gas

Video dọc 1080×1920, 30fps, ~55,9 giây, H.264 + AAC (âm lượng chuẩn hoá −14 LUFS cho Facebook/Reels).

- Video: `out/gas365_quy_trinh_binh_gas.mp4`
- Nội dung đăng bài: `caption.txt` (bản sao trong `out/caption.txt`)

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
> - kiem_tra: “tem”, “niêm màng co”, “đầy đủ”, “kiểm tra trọng lượng”, “bình thiếu”, “10”, “11kg”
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

## Cảnh 3D bằng Blender (thử nghiệm)

`blender/binh_gas_3d.py` dựng bình gas 3D bằng code (vỏ, quai có lỗ tay cầm, van đồng, màng co in "GAS 365",
tem chống giả hologram, số seri, dải "ĐÃ KIỂM ĐỊNH", số kiểm định, nhãn LPG 12 KG) và render bằng Cycles.

```bash
pip install bpy pillow                                  # Blender dạng gói Python (~400 MB)
python3 blender/binh_gas_3d.py --thu 45 --ti-le 50      # xem nhanh 1 khung
python3 blender/binh_gas_3d.py --mau 24                 # cả clip 3 giây -> out/blender/binh_xoay.mp4
python3 blender/binh_gas_3d.py --luu-blend              # lưu thêm .blend để mở bằng Blender
```

Máy không có card đồ hoạ nên render bằng CPU: ~30 giây/khung ở 1080×1920 (3 giây video ≈ 45–50 phút).
Số seri lấy từ `soSeri` trong `noi_dung.json`.

## Sửa sâu hơn (hình ảnh)

| File | Nội dung |
|---|---|
| `src/theme.ts` | Bảng màu (cam #FF6B00, xanh #00A86B, nền #111) |
| `src/scenes/Scene1Hook.tsx` … `Scene7End.tsx` | 7 cảnh (hook, sản phẩm, nhà máy, phân phối, kiểm tra, phiếu giao nhận, kết) |
| `src/Video.tsx` | Ghép cảnh theo `loai`, mốc "ĐỘ AN TOÀN", chip "BƯỚC x/4" |
| `src/art/` | Bình gas (màng co, tem chống giả, số kiểm định `SO_KIEM_DINH` trong `Cylinder.tsx`), cân, nhân viên Mai, xe tải, bếp, nhà máy, đường |
| `src/ui/Overlay.tsx` | Phụ đề, thẻ "BƯỚC", chip GAS 365, đồng hồ "ĐỘ AN TOÀN" |
| `scripts/tao_hieu_ung.sh` | Tạo lại các hiệu ứng âm thanh (cần ffmpeg) |

Vùng an toàn: mọi chữ thông tin nằm trong khoảng y = 210 … 1700 (chừa ~200px trên/dưới cho giao diện Facebook).

Font: Be Vietnam Pro (Google Fonts, giấy phép OFL) nằm sẵn trong `public/fonts/`, không cần mạng khi xuất.

Lưu ý giấy phép Remotion: miễn phí cho cá nhân và công ty tối đa 3 người; đơn vị lớn hơn cần mua giấy phép công ty (remotion.dev/license).
