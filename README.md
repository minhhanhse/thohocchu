# Thỏ học chữ – bản web

Bản web của app iOS "Thỏ học chữ". Chạy trên trình duyệt của iPad, iPhone, máy tính. Không cần cài gì, không có bước build.

## Có gì trong đợt 1
- **Màn hình chính:** chó con chào bé, chọn Tiếng Việt / English, 3 nút to. Học số và Trò chơi hiện "Sắp có" (đợt 2).
- **Bản đồ học chữ:** con đường uốn lượn. Chữ đã xong có ⭐, chữ đang học nhún nhảy cạnh chó con. Mọi chữ đều mở sẵn, bé chọn chữ nào học cũng được.
- **Bài học 5 bước**, giống app iPad:
  1. Gặp chữ
  2. Nhận chữ: 6 lượt, 3 lượt chữ thường rồi 3 lượt chữ hoa
  3. Tô chữ thường: màu cam chạy theo chiều viết, "tích" nhẹ sau mỗi nét, "ting ting" khi xong cả chữ
  4. Tô chữ hoa
  5. Xong: pháo hoa và hoa rơi
- **Góc phụ huynh:** giữ nút ⚙️ 3 giây, rồi trả lời một phép cộng. Trong đó có:
  - Tiến độ từng ngôn ngữ và nút xoá tiến độ
  - Chỉnh tốc độ và độ cao giọng đọc, thử giọng
  - Bật/tắt âm thanh
  - Nguồn ảnh minh hoạ
- Tiến độ lưu trong trình duyệt của từng máy (localStorage), không gửi đi đâu.
- Mở một lần là dùng được khi không có mạng (service worker).

## Đợt 2: Học số và Trò chơi
- **Học số:**
  - Bảng số 0–10: chữ số to và tháp khối đếm.
  - Trang từng số: chạm đồ vật để đếm "một, hai, ba…", chạm tháp khối để đếm cùng.
  - Ba nút: Tìm số, Tô số, Làm toán.
  - Số nào tô xong hoặc tìm đúng thì có ⭐.
- **Trò chơi:**
  - Lật thẻ và Bóng bay chữ: ôn chữ đã học, cần 3 chữ ⭐ mới mở.
  - Tìm chữ: đủ 10 sao thì chúc mừng.
  - Nối hình, 4 dạng bài: chữ ↔ hình, chữ hoa ↔ chữ thường, số ↔ nhóm đồ vật, con vật ↔ bóng.
  - Làm toán: cộng gộp nhóm, trừ có chó con lấy bớt; nút "Đếm cùng nhau".
  - Tô chữ tự do.
- **Góc phụ huynh:** thêm số đã học và phạm vi làm toán (trong 5 hoặc 10).

## Từ vựng (5 chữ đầu)
- Cuối bài, tô xong chữ hoa thì sang trang từ vựng (trước màn chúc mừng): 5 thẻ hình, chữ đang học tô màu trong từ.
  - Tiếng Việt (a, ă, â, b, c): từ có chứa chữ đó, ví dụ a: lá, con gà, con cá, ngôi nhà, bông hoa.
  - Tiếng Anh (a–e): từ bắt đầu bằng chữ đó, ví dụ d: dog, duck, drum, dinosaur, doughnut.
- Máy đọc lần lượt từng thẻ, sau đó bé chạm thẻ nào thì nghe từ đó; nghe hết thì nút "Tiếp" sáng lên, bấm để tới màn chúc mừng.
- Danh sách từ nằm trong `VOCAB` ở `js/data/letters.js`; thêm chữ khác chỉ cần thêm vào đó.

## Chạy thử trên máy Mac
Mở Terminal trong thư mục này và chạy:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Sau đó mở http://127.0.0.1:8765 trong Safari hoặc Chrome.

Muốn mở trên iPad/iPhone thì cần đưa web lên một địa chỉ https (GitHub Pages, Netlify…). Khi đó trong Safari bấm Chia sẻ → "Thêm vào MH chính", app sẽ mở toàn màn hình như app thật.

## Ghi chú
- **Giọng đọc:** mọi câu app đọc (1326 câu, khoảng 17 MB; làm toán phạm vi 10 dùng giọng máy) đã được thu sẵn trong `voice/`.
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

## Bản trên mạng (GitHub Pages)
- **Link:** https://minhhanhse.github.io/thohocchu/
- **Kho code:** https://github.com/minhhanhse/thohocchu (công khai).
- Bản này không có giọng thu sẵn (`voice/`): giọng của Apple chỉ dùng cho việc riêng. Trên mạng web dùng giọng có sẵn của máy.
- **Cập nhật sau khi sửa web:**
  ```bash
  python3 tools/build-pages.py
  ```
  ```bash
  cd ~/Claude/ThoHocChu-pages && git add -A && git commit -m "Cập nhật" && git push
  ```
  Nhớ tăng `VERSION` trong `sw.js` trước khi chạy để máy đã mở web lấy bản mới.
