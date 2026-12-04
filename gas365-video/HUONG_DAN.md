# Video quảng cáo Gas 365 – Quy trình bình gas

Video dọc 1080×1920, 30fps, ~55,6 giây, H.264 + AAC (âm lượng chuẩn hoá −14 LUFS cho Facebook/Reels).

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
3. **Tiêu đề mở đầu (3 giây đầu)**: `tieuDeMoDau`, `phuDeMoDau`; số seri trên bình: `soSeri`.
4. **Thông tin cửa hàng** (màn kết): `thuongHieu.hotline`, `diaChi`, `slogan`, `khauHieuCuoi`.
   - Đổi hotline thì nhớ đổi cả trong `loiThoai` của `canh_5`, trong `cachDoc` và trong `caption.txt`.
5. **Cách đọc**: `cachDoc` – chữ hiện trên phụ đề → cách giọng đọc phát âm.
   Ví dụ muốn đọc "Gas ba sáu lăm" thay vì "Gas ba trăm sáu mươi lăm": thêm `"365": "ba sáu lăm"`
   (chú ý: khoá này áp dụng cho mọi chữ "365" đứng riêng).
6. **Nhịp**: `truoc` / `sau` (giây trước/sau lời thoại trong cảnh), `nghiGiuaCau` (nghỉ giữa 2 câu),
   `thoiLuongVideo.toiThieu` (video ngắn hơn thì tự kéo dài đuôi các cảnh cho đủ).
7. **Giọng / tốc độ**: `giongDoc` (vd. `vi-VN-NamMinhNeural` là giọng nam), `tocDo` (vd. `+5%`).
8. **Âm thanh**: `amLuongNhacNen` (0.15 = 15%), `hieuUngAmThanh` (`false` để tắt tiếng hiệu ứng/môi trường).

> Các chuyển động được canh theo từ khoá trong lời thoại, ví dụ: cảnh 2 “nạp”, “kiểm định”, “mỗi bình”,
> “số seri”, “truy xuất”; cảnh 3 “biên bản”, “ghi rõ”, “đảm bảo”, “quy định”; cảnh 4 “lắp đặt”,
> “kiểm tra”, “không sủi”, “không rò rỉ”, “sau đó”, “ký nhận”, “yên tâm”; cảnh 5 “an toàn”, “gọi ngay”.
> Nếu bỏ từ khoá nào, hiệu ứng đó vẫn chạy nhưng theo thời điểm mặc định.

## Nhạc nền và video tự quay

- **Nhạc**: chép 1 file `.mp3/.wav/.m4a` vào `assets/music/` → tự dùng ở 15%, có fade đầu/cuối.
- **Video tự quay**: đặt tên `assets/clips/canh_1.mp4` … `canh_5.mp4` → dùng làm nền cho cảnh tương ứng
  (minh hoạ được thay bằng video; thẻ chữ, biên bản, dấu tích, phụ đề vẫn giữ). Nên quay dọc 9:16.

Không có thì video dùng minh hoạ động và hiệu ứng âm thanh nhẹ (tiếng máy, tiếng dế, tiếng đồng hồ – không phải nhạc).

## Sửa sâu hơn (hình ảnh)

| File | Nội dung |
|---|---|
| `src/theme.ts` | Bảng màu (cam #FF6B00, xanh #00A86B, nền #111) |
| `src/scenes/Scene1Hook.tsx` … `Scene5CTA.tsx` | 5 cảnh |
| `src/art/` | Bình gas, nhân viên Mai, xe tải, bếp |
| `src/ui/Overlay.tsx` | Phụ đề, thẻ "BƯỚC", chip GAS 365, đồng hồ "ĐỘ AN TOÀN" |
| `scripts/tao_hieu_ung.sh` | Tạo lại các hiệu ứng âm thanh (cần ffmpeg) |

Vùng an toàn: mọi chữ thông tin nằm trong khoảng y = 210 … 1700 (chừa ~200px trên/dưới cho giao diện Facebook).

Font: Be Vietnam Pro (Google Fonts, giấy phép OFL) nằm sẵn trong `public/fonts/`, không cần mạng khi xuất.

Lưu ý giấy phép Remotion: miễn phí cho cá nhân và công ty tối đa 3 người; đơn vị lớn hơn cần mua giấy phép công ty (remotion.dev/license).
