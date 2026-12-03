# Lịch đăng AiO Studio

Trang xem lịch đăng Instagram @aio.studio7: bài đã lên, bài đã hẹn giờ, lưới trang xem trước. Chỉ xem.

- Dữ liệu: `data.json` (mỗi bài: mã, loại, giờ ISO, trạng thái `da-len` / `da-hen`, caption, ảnh trong `img/`).
- Bài đã tới giờ mà chưa có link thì trang tự hiện "Tới giờ đăng".
- Đồng bộ với trang thật: `node tools/dong-bo.mjs` (xem trước), `node tools/dong-bo.mjs --ghi` (ghi), rồi commit + push.
- Thêm bài mới: thêm một mục vào `data.json` + ảnh 720 px rộng vào `img/`.
