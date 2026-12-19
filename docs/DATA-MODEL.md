# Mô hình dữ liệu
Migration 001.sql chạy lại an toàn bằng npm run setup.
- accounts(id, hash) liên kết sessions(uid, token băm, expires). attempts ghi mã tài khoản và thời điểm để giới hạn thử sai.
- branches(id, state) chứa nhánh NT. users tham chiếu accounts bằng id, thuộc team. schedule ánh xạ ngày sang cặp, changes lưu mốc đổi, counts ghi số khách theo suất, swaps là các yêu cầu. forecast dành cho chỉ nghe.
- customers chứa mã kênh và alias, owner trỏ users, người thay có hạn, số chính ở đầu phones, pending là số phụ chưa xác nhận. Mỗi khách có messages, sources trỏ mã tin gốc, deals chứa bước, mức quan tâm và trường xe. Giao diện thao tác trên cơ hội mới nhất.
- seen chống lặp sự kiện. assign lưu lịch sử từ ai đến ai, ngày, suất, lý do và tác nhân. alerts lưu nhắc đã tạo, wait/warn/limit trên khách lưu hạn. Tệp nằm ngoài Git theo mã ngẫu nhiên. audit lưu tác nhân, thao tác, đối tượng và thời điểm. Schema pgboss do worker tạo.
