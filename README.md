# Website ôn tập Pháp luật thương mại điện tử

## Chạy trên máy tính
1. Giải nén thư mục.
2. Mở thư mục bằng Visual Studio Code (hoặc Visual Studio).
3. Mở `index.html` bằng trình duyệt. Khuyến nghị dùng tiện ích Live Server trong VS Code để chạy ổn định.

## Đưa website lên GitHub Pages
1. Tạo một repository GitHub mới, ví dụ `onthi-pluat-tmdt`.
2. Tải toàn bộ 4 tệp `index.html`, `style.css`, `app.js`, `questions.js` lên thư mục gốc của repository.
3. Vào **Settings → Pages**.
4. Ở mục Build and deployment, chọn **Deploy from a branch**.
5. Chọn branch `main`, folder `/ (root)`, nhấn **Save**.
6. Đợi GitHub Pages triển khai, sau đó mở URL GitHub Pages được cung cấp.
7. Trên điện thoại, mở cùng URL; giao diện tự co giãn theo màn hình.

## Cấu trúc
- `index.html`: trang chọn bài và giao diện luyện tập.
- `style.css`: giao diện responsive cho máy tính và điện thoại.
- `app.js`: logic chọn đáp án, kiểm tra, kéo-thả/ghép cặp, đúng-sai, điền chỗ trống và trộn câu.
- `questions.js`: ngân hàng câu hỏi được trích từ file Word.

## Phạm vi dữ liệu và lưu ý kiểm tra
- Đã trích xuất 94 câu có đủ cấu trúc để luyện tập: Bài 1 có 41 câu, Bài 2 có 28 câu, Bài 3 có 25 câu.
- Tài liệu Word có 95 câu đánh số. Câu Bài 1 – Câu 41 bị tạm loại vì phương án D để trống và không thấy đáp án được đánh dấu đỏ; không tự suy đoán hoặc tự thêm đáp án.
- Đáp án trắc nghiệm được lấy theo chữ màu đỏ trong file Word. Câu đúng/sai, điền chỗ trống và ghép đôi lấy theo nội dung đáp án thể hiện trực tiếp trong file.
- Một số câu có cách diễn đạt/lỗi đánh máy sẵn trong file Word được giữ nguyên, không tự ý sửa nội dung học liệu.
- Website hiện là bản tĩnh, không cần cơ sở dữ liệu hoặc máy chủ riêng. Dữ liệu câu hỏi nằm trong `questions.js`; khi cập nhật ngân hàng câu hỏi, cần sửa file này rồi đẩy lại lên GitHub.
