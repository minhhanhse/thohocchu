# Thỏ học chữ – bản web (đợt 1)

Bản web của app iOS "Thỏ học chữ". Chạy trên trình duyệt của iPad, iPhone, máy tính. Không cần cài gì, không có bước build.

## Có gì trong đợt 1
- **Màn hình chính:** chó con chào bé, chọn Tiếng Việt / English, 3 nút to. Học số và Trò chơi hiện "Sắp có" (đợt 2).
- **Bản đồ học chữ:** con đường uốn lượn. Chữ đã xong có ⭐, chữ đang học nhún nhảy cạnh chó con, chữ chưa mở có khoá.
- **Bài học 5 bước**, giống app iPad:
  1. Gặp chữ
  2. Nhận chữ: 6 lượt, 3 lượt chữ thường rồi 3 lượt chữ hoa
  3. Tô chữ thường: màu cam chạy theo chiều viết, "tích" nhẹ sau mỗi nét, "ting ting" khi xong cả chữ
  4. Tô chữ hoa
  5. Xong: pháo hoa và hoa rơi
- **Góc phụ huynh:** giữ nút ⚙️ 3 giây, rồi trả lời một phép cộng. Trong đó có:
  - Tiến độ từng ngôn ngữ và nút xoá tiến độ
  - Công tắc "Mở tất cả chữ"
  - Chỉnh tốc độ và độ cao giọng đọc, thử giọng
  - Bật/tắt âm thanh
  - Nguồn ảnh minh hoạ
- Tiến độ lưu trong trình duyệt của từng máy (localStorage), không gửi đi đâu.
- Mở một lần là dùng được khi không có mạng (service worker).

## Chạy thử trên máy Mac
Mở Terminal trong thư mục này và chạy:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Sau đó mở http://127.0.0.1:8765 trong Safari hoặc Chrome.

Muốn mở trên iPad/iPhone thì cần đưa web lên một địa chỉ https (GitHub Pages, Netlify…). Khi đó trong Safari bấm Chia sẻ → "Thêm vào MH chính", app sẽ mở toàn màn hình như app thật.

## Ghi chú
- **Giọng đọc:** mọi câu app đọc (576 câu, khoảng 6 MB) đã được thu sẵn trong `voice/`.
  - Thu trên máy Mac theo đúng cách của app iPad: giọng Linh (tiếng Việt) / Samantha (tiếng Anh), nâng cao độ thành giọng em bé.
  - Mỗi câu được cắt lặng, làm mềm đầu cuối và đệm khoảng lặng, nên đọc tròn chữ, không bị cắt.
  - Câu nào chưa có file, hoặc phụ huynh tắt "Giọng em bé thu sẵn", thì dùng giọng có sẵn của máy (Web Speech). Trên iPad/iPhone, nếu chưa có giọng tiếng Việt thì vào Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói để tải.
  - **Thu lại giọng** (khi thêm hoặc sửa câu):
    ```bash
    node tools/voice/phrases.mjs > /tmp/phrases.json
    swiftc -O tools/voice/render.swift -o /tmp/render
    /tmp/render /tmp/phrases.json voice
    ```
    Sau đó cập nhật danh sách `FILES` và `VERSION` trong `sw.js`. Không đưa `tools/`, `screenshots/` vào danh sách.
- **Âm thanh:** trình duyệt chỉ cho phát tiếng sau lần chạm đầu tiên, nên có màn "Chạm để bắt đầu".
- **Sửa file:** nếu sửa file, tăng `VERSION` trong `sw.js` để máy đã mở web lấy bản mới.
- **Nét viết** lấy từ `StrokeData.swift` của app iOS (`js/data/strokes.js`).
- **Ảnh minh hoạ:** ảnh thật CC0/public domain, nguồn ở `photos/credits.json`.
- **Ảnh chụp màn hình** cỡ iPad và iPhone nằm trong `screenshots/`.
