# Yêu cầu: xây ứng dụng CRM và phân luồng chat cho đại lý Hyundai Nha Trang

Bạn là kỹ sư phần mềm phụ trách toàn bộ dự án này, làm trực tiếp trên máy Windows của công ty. Hãy tự tạo file, chạy lệnh, kiểm thử và sửa lỗi cho đến khi ứng dụng chạy được. Không chỉ đưa mã để tôi chép tay.

Tôi làm Marketing, không phải lập trình viên. Hãy trao đổi bằng tiếng Việt, dùng từ dễ hiểu. Khi cần tôi làm gì, ghi rõ từng bước bấm vào đâu.

Nếu bạn không có quyền đọc, ghi ổ đĩa hoặc chạy lệnh trên máy này, hãy dừng và nói ngay, đừng giả định là đã làm.

## 1. Kết quả cần có

Một ứng dụng web tiếng Việt, dùng tốt trên điện thoại, gộp hai việc đang tách rời:

- **Chat:** kết nối Meta API để tự lấy tin nhắn, bình luận, nguồn quảng cáo từ Fanpage, chia cho tư vấn bán hàng (TVBH), trả lời ngay trong ứng dụng.
- **Dữ liệu tự cập nhật:** khách để lại số điện thoại ở đâu trong chat thì hồ sơ CRM có ngay số đó, không ai phải nhập lại.
- **CRM:** hồ sơ khách, tiến trình mua xe, lịch hẹn, lái thử, hợp đồng, giao xe, chăm sóc sau giao.

Nguyên tắc cốt lõi: **một khách có một hồ sơ và một người phụ trách, giống nhau ở mọi màn hình.** Không tách người chăm sóc chat và người phụ trách CRM.

Làm cho chi nhánh Nha Trang trước. Dữ liệu có trường chi nhánh ngay từ đầu để sau này mở rộng.

## 2. Cách làm việc

Làm theo từng giai đoạn ở mục 12. Trong lượt này, làm trọn **giai đoạn 1**, kiểm thử đạt, đưa mã lên GitHub, rồi dừng để tôi dùng thử. Tôi sẽ nhắn "làm tiếp giai đoạn 2" khi sẵn sàng.

Tự quyết các chi tiết kỹ thuật và ghi lý do vào `docs/DECISIONS.md`. Chỉ hỏi tôi khi:

- Cần mật khẩu, đăng nhập, mã xác thực hoặc quyền quản trị máy.
- Sắp tốn tiền.
- Sắp xoá hoặc ghi đè dữ liệu có sẵn.
- Sắp công khai mã lên GitHub lần đầu.
- Quy tắc nghiệp vụ thật sự mâu thuẫn. Nếu chỉ thiếu thông tin, chọn mặc định hợp lý, cho chỉnh được trong Cài đặt và ghi lại.

Báo cáo đúng sự thật: phần nào đã chạy thử, phần nào mới viết, phần nào chưa làm. Không gọi một việc là xong nếu chưa kiểm thử.

## 3. Môi trường Windows, ổ I

Đặt toàn bộ dự án trong `I:\HyundaiCRM`:

```text
I:\HyundaiCRM\
  app\        mã nguồn, cũng là kho Git
  data\       dữ liệu PostgreSQL
  uploads\    ảnh, file đính kèm
  backups\    bản sao lưu
  logs\       nhật ký
  tools\      công cụ, bộ nhớ đệm của trình quản lý gói
```

Trước khi cài, hãy kiểm tra và báo tôi:

1. Phiên bản Windows, quyền quản trị, dung lượng trống của ổ I.
2. Ổ I là ổ cứng gắn trong, USB hay ổ mạng. **Nếu là USB hoặc ổ mạng, dừng lại hỏi**, vì không an toàn cho cơ sở dữ liệu.
3. `I:\HyundaiCRM` đã tồn tại chưa. Nếu có sẵn dữ liệu, không ghi đè.
4. Node.js, Git, PostgreSQL, GitHub CLI đã có chưa và cổng nào đang bị chiếm.

Yêu cầu:

- Hạn chế ghi vào ổ C. Thứ gì bắt buộc nằm ở ổ C thì liệt kê cho tôi.
- Không bắt buộc Docker hay WSL. Nếu không có quyền quản trị, dùng PostgreSQL bản zip đặt trong `tools\`.
- PostgreSQL chỉ nghe trên máy này, không mở ra mạng.
- Không tắt tường lửa, phần mềm diệt virus hay chính sách bảo mật của công ty.
- Có một file bấm đúp để khởi động và một file để dừng ứng dụng.
- Lệnh phát triển phải chạy được trên cả Windows và macOS, vì sau này Claude sẽ sửa trên máy Mac. Không ghi cứng `I:\` trong mã, dùng biến môi trường. Thêm `.gitattributes` để thống nhất xuống dòng.

## 4. Công nghệ

Mặc định:

- Next.js và TypeScript chế độ strict, một kho mã duy nhất.
- PostgreSQL, có migration.
- pg-boss cho việc hẹn giờ và hàng đợi, chạy ở tiến trình worker riêng.
- Kiểm tra dữ liệu đầu vào ở máy chủ.
- Kiểm thử tự động cho nghiệp vụ, và kiểm thử trình duyệt cho luồng chính.

Dùng phiên bản ổn định hiện hành, khoá phiên bản bằng lockfile. Nếu thấy nên đổi thành phần nào, được phép đổi nhưng phải ghi lý do. Không thêm dịch vụ trả phí.

Múi giờ nghiệp vụ là `Asia/Ho_Chi_Minh`, lưu thời gian dạng UTC. Không phụ thuộc múi giờ của máy.

## 5. GitHub công khai và bàn giao cho Claude

Mã nguồn phải nằm trên **kho GitHub công khai** để sau này đưa đường dẫn cho Claude đọc và sửa.

- Tên kho đề xuất: `hyundai-nhatrang-crm`. Tôi tự đăng nhập GitHub, bạn không hỏi mật khẩu hay token trong khung chat.
- Trước lần công khai đầu tiên, cho tôi xem tên tài khoản, tên kho, danh sách file sẽ đẩy lên và kết quả quét bí mật. Chờ tôi đồng ý.
- Commit nhỏ, tiêu đề rõ. Nhánh `main` luôn chạy được.
- Có GitHub Actions chạy kiểm tra kiểu, kiểm thử và build.

**Kho công khai nên tuyệt đối không được chứa:**

- Dữ liệu khách thật: tên, số điện thoại, nội dung chat, ảnh chụp màn hình có khách.
- Tên, số điện thoại, email của nhân viên thật.
- Mật khẩu, token, khoá API, file `.env`, bản sao lưu, nhật ký, thư mục `data`, `uploads`.
- Bảng giá nội bộ, ưu đãi chưa công bố, số VIN, lợi nhuận đại lý, số lượng xe tồn thật.

Cách bảo đảm: `.gitignore` đầy đủ, `.env.example` chỉ có tên biến, công cụ quét bí mật chạy trước mỗi commit và trong GitHub Actions. Nếu lỡ đẩy lên bí mật, báo tôi ngay để thu hồi khoá đó, vì xoá file không làm mất lịch sử.

Tài liệu bàn giao, cập nhật sau mỗi giai đoạn:

| File | Nội dung |
|---|---|
| `README.md` | Cài đặt và chạy trên Windows và macOS bằng dữ liệu mẫu |
| `AGENTS.md` và `CLAUDE.md` | Hướng dẫn cho AI: cấu trúc, lệnh, quy tắc không được phá. `CLAUDE.md` trỏ sang `AGENTS.md`, không chép hai lần |
| `docs/SPEC.md` | Nguyên văn yêu cầu này |
| `docs/BUSINESS-RULES.md` | Quy tắc chia khách, lịch trực, thời hạn, kèm tên bài kiểm thử tương ứng |
| `docs/DATA-MODEL.md` | Các bảng và quan hệ |
| `docs/DECISIONS.md` | Quyết định và lý do |
| `docs/STATUS.md` | Đã xong, đang dở, lỗi đã biết, việc tiếp theo |

Tiêu chuẩn bàn giao: một người chưa biết dự án, tải kho về máy khác, làm theo README là chạy được bằng dữ liệu mẫu.

## 6. Vai trò và quyền

| Vai trò | Xem | Làm được |
|---|---|---|
| TVBH | Khách mình phụ trách, lịch trực của nhóm | Trả lời, gọi, ghi chú, đặt lịch, báo giá, chuyển bước. Không xoá, không xuất |
| Trưởng nhóm | Khách của nhóm | Nhập lịch trực, duyệt đổi ca, chuyển khách, nhận cảnh báo, báo cáo nhóm |
| Marketing | Mọi hội thoại chi nhánh | Gắn chiến dịch, sửa phân loại, báo cáo nguồn khách. Không nằm trong vòng chia khách |
| BO (back office) | Danh sách xe, hợp đồng, lịch giao | Cập nhật tình trạng xe, hồ sơ giao xe |
| Cố vấn dịch vụ | Hội thoại và lịch hẹn dịch vụ | Trả lời, đặt lịch bảo dưỡng |
| Ban Giám đốc | Toàn chi nhánh, chỉ đọc | Báo cáo, xuất dữ liệu |
| Quản trị | Toàn hệ thống | Tài khoản, kênh, quy tắc, danh mục |

Kiểm tra quyền ở máy chủ cho mọi yêu cầu, kể cả khi người dùng gõ thẳng đường dẫn hoặc gọi API. Che số điện thoại với người không phụ trách, trừ trưởng nhóm và quản trị. Ghi nhật ký khi xem số bị che, xuất dữ liệu, chuyển khách, sửa lịch trực và sửa quyền.

## 7. Chia khách Fanpage: quy tắc quan trọng nhất

Mỗi ngày có 2 TVBH trực showroom, đồng thời trực Fanpage.

1. **Khách đã có người phụ trách luôn về người đó**, bất kể hôm nay ai trực, khách nhắn lại sau bao lâu, hay chuyển từ bình luận sang tin nhắn.
2. **Khách mới được chia đều cho 2 người trực của ngày**, ngay từ tin nhắn hoặc bình luận đầu tiên, không chờ có số điện thoại. Suất trực nào đang nhận ít hơn thì nhận khách tiếp theo. Bằng nhau thì suất 1 nhận trước.
3. **Đếm theo khách, không đếm theo tin nhắn.** Khách cũ nhắn lại không tính vào số chia của ngày.
4. **Đếm theo suất trực, không theo người.** Người thay ca giữa ngày kế thừa số đếm của suất đó, để không bị dồn khách bù. Trưởng nhóm chuyển khách bằng tay không làm đổi số đếm.
5. **Không tự thu hồi hay tự chuyển khách khi quá hạn trả lời.** Chỉ nhắc TVBH và báo trưởng nhóm. Có công tắc tự thu hồi trong Cài đặt, mặc định tắt.
6. Mỗi lần gán lưu: khách, người nhận, suất, ngày trực, thời điểm, lý do bằng tiếng Việt, người thực hiện hoặc "hệ thống". Không ghi đè lịch sử.
7. Hai khách đến cùng lúc vẫn phải chia đúng. Dùng giao dịch và khoá trong cơ sở dữ liệu, không dựa vào bộ nhớ của ứng dụng.

Ví dụ phải chạy đúng:

| Ngày | Người trực | Sự kiện | Kết quả |
|---|---|---|---|
| Thứ Hai | A, B | Khách 1 nhắn | A |
| Thứ Hai | A, B | Khách 2 bình luận | B |
| Thứ Hai | A, B | Khách 3 nhắn | A |
| Thứ Ba | C, D | Khách 1 nhắn lại | A, số đếm của C và D vẫn là 0 |
| Thứ Ba | C, D | Khách 4 nhắn | C |

Trường hợp đặc biệt:

| Tình huống | Xử lý |
|---|---|
| Một suất trống vì nghỉ đột xuất | Khách mới về suất còn lại cho đến khi trưởng nhóm chọn người thay |
| Ngày chưa có lịch trực | Khách vào hàng chờ của trưởng nhóm, kèm cảnh báo. Có lịch rồi thì chia hàng chờ theo thứ tự đến |
| TVBH phụ trách nghỉ phép | Vẫn là người phụ trách. Trưởng nhóm chọn người trả lời thay có thời hạn |
| TVBH nghỉ việc | Khoá tài khoản và chuyển toàn bộ khách trong một thao tác. Khách chưa chuyển mà nhắn lại thì chia như khách mới |
| TVBH tự nhập khách | Người nhập là người phụ trách. Nếu trùng số với khách đang có người chăm, báo trùng và trưởng nhóm quyết |
| Khách hỏi dịch vụ | TVBH bấm chuyển cố vấn dịch vụ. Người phụ trách bán hàng không mất |

## 8. Lịch trực và tự động đổi người

- **Nhập lịch** bằng ba cách: tải file Excel, dán từ bảng, chọn trên lịch tháng. Luôn cho xem trước, báo tên không khớp, ngày trùng, ngày thiếu người, rồi mới lưu.
- Tôi sẽ gửi file lịch trực mẫu sau. Trước mắt làm mẫu gồm các cột Ngày, Trực 1, Trực 2, và cho ghép cột khi nhập.
- **Tự đổi người** lúc 00:00 mỗi ngày: khách mới chia theo cặp trực của ngày mới, không cần ai thao tác. Giờ đổi ca chỉnh được. Xác định ngày trực theo thời điểm khách nhắn, không theo thời điểm hệ thống xử lý.
- Tạo lịch cả tháng từ danh sách cặp trực xoay vòng, sau đó sửa từng ngày.
- **Đổi ca:** TVBH gửi yêu cầu, người kia đồng ý, trưởng nhóm duyệt. Đổi giữa ngày chỉ áp dụng cho khách mới từ lúc đó.
- Nhắc người trực lúc 17:00 hôm trước và đầu ca. Ngày mai thiếu người thì báo trưởng nhóm lúc 17:00.

Thời hạn phản hồi mặc định, chỉnh được:

| Sự kiện | Nhắc TVBH | Báo trưởng nhóm |
|---|---:|---:|
| Tin nhắn chưa trả lời | 3 phút | 10 phút |
| Bình luận chưa trả lời | 10 phút | 30 phút |
| Khách cũ nhắn vào ngày TVBH không trực | 3 phút | 15 phút |
| Ngoài khung 06:30–21:00 | Tự trả lời giờ làm việc | Bắt đầu đếm từ 06:30 hôm sau |

Chỉ tính là đã phản hồi khi TVBH đã gửi tin, hoặc đã gọi và ghi kết quả. Mở xem hồ sơ và tin tự động không được tính.

## 9. Khách hàng và tiến trình bán xe

**Nhận diện khách** theo thứ tự: mã tài khoản của kênh, số điện thoại đã chuẩn hoá +84, rồi tạo mới. Cách tự lấy số điện thoại từ chat nằm ở mục 13.3. Trùng số thì gợi ý gộp để người dùng xác nhận, không tự gộp. Khi gộp phải giữ đủ lịch sử.

**Một khách có thể có nhiều cơ hội mua xe.** Mỗi cơ hội lưu dòng xe, phiên bản, màu, hình thức mua, khu vực, nguồn đầu tiên, nguồn gần nhất, chiến dịch, mức quan tâm.

| Bước | Cần có để chuyển sang |
|---|---|
| 1. Bắt đầu | Có kênh liên hệ |
| 2. Báo giá chi tiết | Dòng xe, phiên bản, giá đã báo |
| 3. Tới showroom | Lịch hẹn được đánh dấu đã đến |
| 4. Lái thử | Xe, giờ, người đi cùng |
| 5. Hồ sơ vay, thông tin hợp đồng | Hình thức mua, ngân hàng |
| 6. Ký hợp đồng | Số hợp đồng, ngày ký, tiền cọc |
| 7. Giao xe | Ngày giao |
| Đóng: không mua | Lý do bắt buộc |

Cho bỏ qua bước không phát sinh, kèm lý do. Mức quan tâm Hot, Warm, Cold là trường riêng: hệ thống gợi ý, TVBH sửa được.

**Danh mục xe** là dữ liệu chuẩn, quản trị sửa được: Grand i10, Accent, Venue, Creta, Tucson, Santa Fe, Palisade, Stargazer, có trường phiên bản và loại động cơ. Không dùng tag tự do thay cho dòng xe. Không tự bịa phiên bản, giá hay thông số.

**Không lưu** số CCCD, ảnh giấy tờ, kết quả CIC, sao kê.

## 10. Tình trạng xe và dữ liệu công ty

BO sẽ cập nhật tình trạng xe, và về sau liên kết với dữ liệu công ty trên GitHub. Hiện chưa có cấu trúc dữ liệu đó, vì vậy:

- Làm màn hình **Tình trạng xe** để BO nhập tay hoặc nhập Excel: dòng xe, phiên bản, màu, trạng thái (có sẵn, đang về, hết), số lượng, ngày dự kiến về, ghi chú.
- TVBH chỉ xem. Luôn hiện "Cập nhật lúc... bởi...". Quá 24 giờ chưa cập nhật thì hiện cảnh báo dữ liệu cũ.
- Tách phần lấy dữ liệu thành một giao diện chung `VehicleStockSource`. Bây giờ có nguồn nhập tay. Nguồn GitHub chỉ để khung, ở trạng thái tắt, ghi rõ chưa triển khai.
- **Không đoán cấu trúc dữ liệu GitHub.** Khi tôi gửi đường dẫn và file mẫu mới làm phần này.
- Khi nối: kho dữ liệu công ty phải là kho riêng tư, tách khỏi kho mã công khai. Máy chủ đọc bằng token chỉ có quyền đọc đúng kho đó. Lỗi đồng bộ thì giữ dữ liệu gần nhất và báo BO, không xoá trắng.
- Không hiển thị số VIN hay giá vốn cho TVBH.

## 11. Màn hình và giao diện

| Màn hình | Nội dung |
|---|---|
| Việc hôm nay | Trang đầu của TVBH: tin chưa trả lời, khách cần gọi, lịch hẹn, khách sắp nguội |
| Hội thoại | Danh sách, nội dung, hồ sơ khách. Trên điện thoại mỗi phần là một màn. Lọc: của tôi, chưa trả lời, sắp quá hạn, chưa có số, bình luận. Mẫu tin, ghi chú nội bộ |
| Khách hàng | Tìm kiếm, lọc, lưu bộ lọc, nhập Excel, cảnh báo trùng |
| Hồ sơ khách | Dòng thời gian gộp chat, gọi, ghi chú, lịch hẹn, đổi người phụ trách |
| Tiến trình | Kéo thả theo bước. Trên điện thoại dùng nút chuyển bước |
| Lịch trực | Lịch tháng, cặp trực, nhập lịch, đổi ca, số khách mỗi suất đã nhận hôm nay |
| Lịch lái thử | Theo xe và giờ, chặn trùng xe |
| Tình trạng xe | Theo mục 10 |
| Báo cáo | Nguồn khách, tỷ lệ chuyển bước, thời gian phản hồi, chia khách, lý do mất khách. Mỗi chỉ số có giải thích cách tính |
| Cài đặt | Nhân sự, quy tắc, thời hạn, danh mục, mẫu tin, kênh |

Yêu cầu giao diện:

- Thiết kế cho điện thoại rộng 375 px trước, sau đó máy tính. Nút bấm dễ chạm, không cuộn ngang cả trang.
- Cập nhật thường ngày của TVBH không quá 3 thao tác.
- Gọn, sáng, dễ đọc, màu chính xanh navy. Phông chữ hiển thị đúng tiếng Việt. Không sao chép logo hay giao diện Bizfly.
- Ghi chú nội bộ và tin gửi khách phải khác màu rõ ràng, tránh gửi nhầm.
- Có đủ trạng thái đang tải, trống, lỗi, mất mạng. Lỗi viết bằng tiếng Việt và nói cách xử lý.

## 12. Các giai đoạn

**Giai đoạn 1, làm ngay:** đăng nhập và phân quyền, khách hàng, hội thoại với **kênh giả lập**, lịch trực, tự đổi người, chia khách, **tự lấy số điện thoại từ tin nhắn và cập nhật hồ sơ**, thời hạn và nhắc trong ứng dụng, tiến trình, Việc hôm nay, dữ liệu mẫu. Kênh giả lập có màn hình để tôi đóng vai khách nhắn tin và bình luận, kèm chức năng đổi "ngày giờ hiện tại" để thử ca trực. Cả hai chỉ có ở chế độ phát triển.

**Giai đoạn 2:** kết nối Meta API theo mục 13. Bắt đầu bằng chế độ chỉ nghe để tích luỹ dữ liệu và chạy song song với Bizfly, sau đó mới bật trả lời. Chuẩn bị hồ sơ App Review trong giai đoạn này.

**Giai đoạn 3:** Tình trạng xe nhập tay, lịch lái thử, báo cáo, nhập khách từ Excel xuất ra từ Bizfly, gộp trùng, sao lưu và khôi phục. Sao lưu tự động phải có trước khi lưu dữ liệu khách thật, nên nếu giai đoạn 2 nhận khách thật trước thì làm sao lưu ngay lúc đó.

**Giai đoạn 4:** báo giá lăn bánh và chăm sóc sau giao. Các khoản phí, thuế, ưu đãi do người có quyền nhập, có ngày hiệu lực, ngày hết hạn và người duyệt. Ưu đãi hết hạn không được dùng. Báo giá đã gửi giữ nguyên số tại thời điểm gửi. Sau giao xe: ngày giao, số km, nhắc bảo dưỡng, đăng kiểm, bảo hiểm.

**Giai đoạn 5, chỉ khi tôi yêu cầu:** Zalo OA, nối dữ liệu xe từ GitHub, tổng đài, chi nhánh khác, AI gợi ý câu trả lời.

Không làm: kế toán, lương, kho phụ tùng, gửi tin hàng loạt, AI tự trả lời khách.

## 13. Kết nối Meta API và tự thu thập dữ liệu

Thiết kế kênh chat qua một giao diện chung để kênh giả lập và Facebook thay nhau được. Mọi quy tắc ở mục này chạy được với kênh giả lập ngay từ giai đoạn 1, trừ phần gọi Meta.

Trước khi viết phần Meta, đọc tài liệu chính thức hiện hành. Các giới hạn nêu dưới đây tra ngày 19/12/2026. Nếu tài liệu đã đổi, làm theo tài liệu mới và ghi vào `docs/DECISIONS.md`.

### 13.1. Dữ liệu tự lấy về

| Dữ liệu | Cách lấy | Lưu vào |
|---|---|---|
| Tin nhắn đến, ảnh, file | Webhook `messages` | Hội thoại. Tải file đính kèm về `uploads` vì đường dẫn có thể hết hạn |
| Tin do Fanpage gửi từ nơi khác (hộp thư Meta, Bizfly) | Webhook `message_echoes` | Hội thoại, ghi rõ ứng dụng gửi |
| Bình luận, kể cả bình luận trên bài quảng cáo, sửa và xoá | Webhook `feed` | Hội thoại, kèm bài viết gốc |
| Khách đến từ quảng cáo nào | Dữ liệu `referral`: mã quảng cáo, tiêu đề, bài viết | Nguồn và chiến dịch của khách |
| Form quảng cáo | Webhook `leadgen`, sau đó gọi API lấy câu trả lời | Hồ sơ khách, gồm tên và số điện thoại đã điền |
| Tên, ảnh đại diện | User Profile API, khi khách đã nhắn tin | Hồ sơ khách |
| Hội thoại cũ | Conversations API, chạy một lần khi nối và chạy bù khi mất kết nối | Hội thoại, đánh dấu "nhập từ lịch sử" |

### 13.2. Giới hạn phải tính trước

- Nhận dữ liệu của khách thật cần App Review, Advanced Access và xác minh doanh nghiệp. Trước đó chỉ thử được với tài khoản có vai trò trong ứng dụng.
- **Meta không cung cấp số điện thoại trong hồ sơ người dùng.** Chỉ có số khi khách tự nhắn, bấm nút gửi số, hoặc điền form.
- **Hội thoại cũ chỉ đọc được nội dung 20 tin gần nhất.** Hội thoại trong mục Tin nhắn chờ không hoạt động 30 ngày thì API không trả về. Vì vậy phải bật chế độ chỉ nghe càng sớm càng tốt để lưu đầy đủ từ đó về sau.
- Khách chỉ bình luận thì có thể không lấy được ảnh hoặc hồ sơ. Giao diện phải chạy tốt khi thiếu tên và ảnh.
- Khung trả lời chuẩn là 24 giờ. Nhân viên thật có thể trả lời trong 7 ngày bằng thẻ Human Agent nếu được cấp quyền. Không dùng thẻ này cho tin tự động.
- Mỗi bình luận chỉ được nhắn riêng một tin, trong 7 ngày.
- Không giả định mã người bình luận và mã người nhắn tin luôn giống nhau. Phải kiểm chứng, và có cách liên kết khi khác nhau.
- Không cào dữ liệu từ giao diện Facebook và không dùng công cụ lách. Chỉ dùng API chính thức.

### 13.3. Tự cập nhật khi khách cho số điện thoại

Chạy ngay khi nhận tin, màn hình đang mở tự cập nhật, không cần tải lại:

1. Chỉ quét nội dung **khách gửi**: tin nhắn, bình luận, nút gửi số, form quảng cáo. Không lấy số từ tin của TVBH hay tin tự động.
2. Nhận các cách viết thường gặp: `0xxx xxx xxx`, có dấu chấm hoặc gạch, `+84`, `84`, số chia trong hai tin liền nhau. Chuẩn hoá về +84.
3. Không nhầm với giá tiền, biển số, năm, số hợp đồng. Bỏ qua hotline khai báo trong Cài đặt. Không chắc chắn thì hiện gợi ý cho TVBH xác nhận, không tự lưu.
4. Xử lý theo tình huống:

| Tình huống | Xử lý |
|---|---|
| Hồ sơ chưa có số | Lưu làm số chính |
| Trùng số đang có | Không tạo thêm, ghi nhận lần nhắc lại |
| Hồ sơ đã có số khác | Thêm làm số phụ, giữ nguyên số chính, báo TVBH xác nhận vì có thể là số người thân |
| Số thuộc một khách khác | Không tự gộp. Báo hai TVBH liên quan và trưởng nhóm, kèm gợi ý gộp |

5. Sau khi lưu số: báo TVBH phụ trách, tạo việc "Gọi khách" trong Việc hôm nay, ngừng hỏi xin số tự động, ghi tin nhắn gốc và thời điểm làm căn cứ. **Không chia lại khách.**
6. TVBH sửa số bằng tay thì số đó được ưu tiên, hệ thống không ghi đè.
7. Bình luận công khai có số điện thoại: gợi ý ẩn bình luận để tránh lộ số khách. Có công tắc tự ẩn, mặc định tắt.

Dùng cùng cách cho **dòng xe, khu vực, hình thức mua**: nhận diện bằng từ khoá trong danh mục, điền khi ô đang trống và nội dung rõ ràng, có nhãn "tự nhận diện" kèm tin gốc. Không gửi nội dung chat của khách sang dịch vụ AI bên ngoài.

### 13.4. Độ tin cậy

- Kiểm tra chữ ký webhook, lưu sự kiện gốc rồi trả lời Meta ngay, xử lý sau bằng hàng đợi.
- Sự kiện gửi lặp hoặc sai thứ tự không được tạo tin trùng, chia khách lần nữa hay tạo hai việc "Gọi khách".
- Sau khi mất kết nối, chạy bù qua API và báo rõ khoảng thời gian có thể thiếu tin. Không báo "đã đủ" khi chưa chắc.
- Màn hình **Tình trạng kết nối** cho quản trị: lần nhận tin cuối, token còn hiệu lực không, số sự kiện lỗi, nút chạy lại. Quá lâu không nhận tin thì cảnh báo.
- Tin nhập từ lịch sử không kích hoạt nhắc việc và không chia cho người trực hôm nay. Trưởng nhóm gán người phụ trách hàng loạt.
- Chế độ chỉ nghe phải chặn gửi ở máy chủ, không chỉ ẩn nút. Ở chế độ này, việc chia khách chỉ ghi kết quả dự kiến để đối chiếu với Bizfly.
- Webhook cần địa chỉ HTTPS công khai. Chỉ mở đúng đường dẫn webhook, và hỏi tôi trước khi mở.

## 14. Bảo mật và vận hành

- Mật khẩu băm bằng thuật toán hiện hành, giới hạn số lần đăng nhập sai, xác thực hai lớp cho quản trị, trưởng nhóm và Ban Giám đốc trước khi dùng dữ liệu thật.
- Token của kênh được mã hoá khi lưu. Không ghi nội dung chat, số điện thoại hay token vào nhật ký kỹ thuật.
- Lưu mục đích, thời điểm và nguồn đồng ý khi thu số điện thoại. Khách yêu cầu ngừng liên hệ thì khoá gửi ở mọi kênh. Có chức năng xoá hoặc ẩn danh hồ sơ.
- Giai đoạn 1 chỉ chạy trong máy này hoặc mạng nội bộ, dùng dữ liệu mẫu. **Không mở ứng dụng ra Internet khi tôi chưa đồng ý.** "Công khai" trong yêu cầu này chỉ nói về mã nguồn trên GitHub.
- Trước khi dùng thật, hãy nêu rõ điều kiện vận hành: HTTPS, máy chạy 24/7 hay chuyển sang máy chủ đặt tại Việt Nam, sao lưu ra nơi thứ hai, người nhận cảnh báo lỗi.

## 15. Dữ liệu mẫu

Tạo 10 TVBH, 2 trưởng nhóm, đủ các vai trò còn lại, 60 khách, lịch trực 30 ngày và các hội thoại ở nhiều tình trạng. Tên đặt kiểu "TVBH Mẫu 01", "Khách Mẫu 01". Số điện thoại rõ ràng là số giả và không gọi được. Mật khẩu mẫu sinh ngẫu nhiên khi cài, in ra trên máy, không đưa vào kho mã.

## 16. Nghiệm thu giai đoạn 1

Viết kiểm thử tự động và chạy đạt tất cả:

1. Ví dụ Thứ Hai, Thứ Ba ở mục 7 cho kết quả đúng từng dòng.
2. 50 khách mới đến đồng thời: mỗi suất nhận 25, không khách nào bị gán hai lần.
3. Cùng một sự kiện gửi 5 lần chỉ tạo một tin và một lần gán.
4. Khách nhắn lúc 23:59:59 và 00:00:00 rơi đúng hai ngày trực khác nhau, kể cả khi hệ thống xử lý trễ.
5. Khách cũ nhắn lại vào ngày người khác trực vẫn về người cũ, không làm đổi số đếm.
6. Đổi người trực giữa ngày: khách đã gán giữ nguyên, người thay kế thừa số đếm của suất.
7. Ngày không có lịch: khách vào hàng chờ, có lịch thì được chia đúng thứ tự.
8. Khách cho số điện thoại sau khi đã gán không bị chia lại.
9. TVBH gọi thẳng API hoặc đường dẫn khách của người khác thì bị từ chối.
10. Khởi động lại ứng dụng không làm mất và không lặp lời nhắc đã hẹn.
11. Chỉ mở xem hội thoại không làm dừng đồng hồ phản hồi.
12. Nhập lịch trực có tên sai hoặc thiếu người thì báo rõ, không lưu nửa chừng.
13. Khách gửi số theo từng cách viết ở mục 13.3: hồ sơ tự cập nhật, tạo đúng một việc "Gọi khách", màn hình đang mở tự đổi.
14. Giá tiền, năm, biển số, hotline và số do TVBH gửi không bị lưu thành số của khách.
15. Khách gửi số thứ hai: số chính giữ nguyên, số mới thành số phụ chờ xác nhận.
16. Khách gửi số của hồ sơ khác: không tự gộp, không đổi người phụ trách, có cảnh báo.

Ngoài ra, tự mở ứng dụng ở khổ 375 px và khổ máy tính, đi hết luồng: khách bình luận, được chia, TVBH trả lời, xin số, đặt lịch, chuyển bước đến giao xe. Chụp màn hình bằng dữ liệu mẫu và sửa mọi lỗi thấy được.

Cuối cùng, tải kho GitHub vào một thư mục tạm, cài lại từ đầu theo README và xác nhận chạy được. Chỉ xoá thư mục tạm do chính bạn tạo.

## 17. Báo cáo khi xong

Trả lời ngắn gọn:

1. Đường dẫn kho GitHub và cách mở ứng dụng.
2. Cách thử quy tắc chia khách và đổi ca trong 5 phút, từng bước.
3. Kết quả 16 bài nghiệm thu, đúng số đạt và không đạt.
4. Những gì chưa làm, giả định đã chọn, lỗi còn lại.
5. Việc tôi cần chuẩn bị cho giai đoạn 2.

Bắt đầu bằng việc kiểm tra máy theo mục 3, nêu kế hoạch giai đoạn 1 trong tối đa 10 dòng, rồi làm luôn nếu không có vấn đề nào thuộc nhóm phải hỏi.
