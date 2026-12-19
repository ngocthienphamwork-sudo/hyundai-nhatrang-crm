# CRM Hyundai Nha Trang

Bản thử giai đoạn 1: CRM và hội thoại dùng chung hồ sơ khách; chạy nội bộ với dữ liệu mẫu. Chưa nối Meta, Bizfly hay HTV thật.

## Mở bản có sẵn trên máy Windows

1. Chạy `I:\HyundaiCRM\Mo-CRM-Mau.cmd` và mở http://127.0.0.1:3000.
2. Dùng tài khoản mẫu trong `I:\HyundaiCRM\Tai-khoan.txt` trên máy. Không gửi mật khẩu hoặc file đó qua chat.
3. Dùng `I:\HyundaiCRM\Dung-CRM.cmd` khi muốn dừng. Không dùng các file này trên máy khác nếu đường dẫn hoặc bộ cài khác.

## Cài bản mẫu trên Windows hoặc macOS

Cần Node.js 24, npm và PostgreSQL 18. Tạo riêng một cơ sở dữ liệu thử. Sao chép `.env.example` sang `.env` và điền `DATABASE_URL` trỏ vào cơ sở dữ liệu **thử**. Đặt `CRM_HOME` nếu muốn lưu file tài khoản mẫu ở thư mục riêng; mặc định file nằm ở thư mục cha của repo.

Từ thư mục mã nguồn, bật kiểm tra bằng `git config core.hooksPath .hooks`, chạy `npm ci`, `npm run setup`, rồi mở hai cửa sổ dòng lệnh chạy `npm run dev` và `npm run worker`. Mở http://127.0.0.1:3000. Lệnh setup tạo dữ liệu mẫu nếu chưa có chi nhánh; nó không ghi đè file tài khoản có sẵn.

## Thử chia khách và đổi ca trong 5 phút

1. Đăng nhập quản trị mẫu, kiểm tra ngày có hai người trực trong màn hình lịch trực.
2. Tại Tổng quan, mở **Thử kênh chat**. Dùng hai mã khách mẫu khác nhau gửi hai bình luận; so người phụ trách với hai suất trong lịch.
3. Đổi người ở một suất theo luồng yêu cầu và duyệt đổi ca. Khách đã gán phải giữ chủ cũ.
4. Gửi sự kiện từ một mã khách mới: khi đến lượt suất được đổi, người thay nhận khách. Gửi lại từ mã cũ và kiểm tra khách vẫn về chủ cũ.
5. Gửi số mẫu bắt đầu bằng `0000` từ mã khách cũ; hồ sơ cập nhật và tạo một việc gọi, không phân lại.

## Kiểm thử

- `npm run check`: kiểm tra kiểu TypeScript.
- `npm test`: 16 bài nghiệm thu; dùng nhánh dữ liệu tạm trong PostgreSQL thử.
- `npm run build`: kiểm tra build.
- Có Chrome và máy chủ dev chạy, dùng `npx playwright test scripts/browser.spec.ts --workers=1`. Bài này tạo khách mẫu và chụp ảnh trong thư mục riêng; không chạy trên dữ liệu thật.

Xem `docs/STATUS.md` và `docs/BUSINESS-RULES.md`. Không đưa dữ liệu thật, thông tin đăng nhập hoặc ảnh nội bộ vào Git.

