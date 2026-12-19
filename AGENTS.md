# Làm việc với CRM
Node 24, npm ci, npm run setup, npm run check, npm test, npm run build. Kiểm thử Chrome theo README.
- core.ts giữ quy tắc thời gian, phân suất, nhận diện và nhắc. actions.ts kiểm quyền và thay đổi. db.ts khóa dòng chi nhánh. app/api/route.ts quản lý phiên. scripts/worker.ts gọi pg-boss. app/page.tsx là giao diện.
- Giữ một chủ bán hàng trên khách. Chỉ tăng bộ đếm suất khi có khách mới. Dùng giờ Việt Nam, thời gian sự kiện, khóa PostgreSQL và khóa chống lặp. Luôn kiểm quyền phía máy chủ.
- Chỉ dùng mẫu. Không đưa dữ liệu thực, thông tin đăng nhập, ảnh nội bộ hoặc nhật ký lên Git. Không mở kết nối thật khi chưa có phê duyệt. Đọc docs/STATUS.md trước khi sửa.
- Cập nhật tài liệu và kiểm thử kèm thay đổi. Không tự triển khai giai đoạn sau.
