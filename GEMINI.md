# Quy tắc dự án (`bangbang-guide`)

## 1. Không hardcode cấu hình & bí mật trong code
- **Tuyệt đối không hardcode** URL (domain, API endpoint, link dịch vụ ngoài có thể thay đổi theo môi trường), biến môi trường hay API key trực tiếp trong mã nguồn.
- Tất cả các giá trị này phải được khai báo trong file `.env` và đọc thông qua biến môi trường (`process.env.*`).
- Nếu cần helper đọc env, phải đặt tập trung (ví dụ trong `data/` hoặc `lib/`), tránh rải rác `process.env.*` khắp các component.

## 2. Đồng bộ `.env` và `.env.example`
- File `.env.example` **luôn phải đồng bộ tên biến** với file `.env` mỗi khi thêm, đổi tên hoặc xóa biến môi trường.
- `.env.example` **chỉ được chứa giá trị mẫu (fake/placeholder)** hoặc để trống, kèm ghi chú ngắn gọn mục đích từng biến.
- File `.env` chứa giá trị/key thật và **không bao giờ** được commit lên Git.

## 3. Xin phép trước khi đọc `.env` (BẮT BUỘC)
- **Bắt buộc phải hỏi và chờ người dùng đồng ý rõ ràng** trước khi đọc, mở, `cat`, `grep` nội dung hoặc kiểm tra bất kỳ thông tin nào từ file `.env`.
- Không tự ý in, log hoặc đưa giá trị thật từ `.env` vào phản hồi, artifact hay code.
- Khi chỉ cần tham khảo tên biến môi trường, ưu tiên đọc `.env.example` trước.
