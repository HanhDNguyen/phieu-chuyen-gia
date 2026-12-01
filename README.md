# Phiếu xin ý kiến chuyên gia

Ứng dụng của Nhóm nghiên cứu số 163, Khoa Luật, Đại học Mở Hà Nội. Gồm 8 nhóm thang đo, 35 phát biểu và 2 tiêu chí đánh giá cho mỗi phát biểu.

- Website: https://hanhdnguyen.github.io/phieu-chuyen-gia/
- Bảng nhận phiếu riêng tư: https://docs.google.com/spreadsheets/d/12hqm5cVf5ecPEOZhJAHwbL2rD_tOf8qWi4ZkIwyKqQI/edit
- Chủ sở hữu bảng: tài khoản Google đã dùng để tạo bảng. Người tham gia không có quyền đọc bảng này.

## Kết nối nhận phiếu tự động

Website đã có mã gửi phiếu. Nút xác nhận gửi chỉ hoạt động sau khi cấu hình địa chỉ Apps Script; ứng dụng không báo gửi thành công nếu chưa nhận được xác nhận lưu dữ liệu.

1. Mở bảng nhận phiếu bằng tài khoản chủ sở hữu. Chọn **Tiện ích mở rộng → Apps Script** để tạo dự án gắn với chính bảng mới này.
2. Sao chép toàn bộ [google-apps-script/Code.gs](google-apps-script/Code.gs) vào tệp `Code.gs` của dự án mới, thay hàm mẫu `myFunction`, rồi lưu.
3. Chọn hàm **setupSurvey**, bấm **Chạy**, và cấp quyền cho mã do bạn vừa tạo. Hàm này kiểm tra cấu trúc bảng, lưu liên kết bảng vào Script Properties và thêm menu xuất JSON. Không dán mã vào một dự án Apps Script cũ.
4. Chọn **Triển khai → Lần triển khai mới → Ứng dụng web**. Chọn **Thực thi dưới quyền: Tôi** và **Ai có quyền truy cập: Bất kỳ ai**. Chỉ địa chỉ nhận phiếu được mở công khai; giữ nguyên quyền riêng tư của bảng Google Sheets.
5. Sao chép **URL ứng dụng web** kết thúc bằng `/exec` và gửi lại cho người cấu hình website, hoặc đặt biến repository `VITE_SUBMISSION_URL` bằng URL đó.
6. Trong repository GitHub, vào **Settings → Secrets and variables → Actions → Variables**. Đặt `VITE_RESPONSE_SHEET_URL` bằng liên kết bảng nhận phiếu, nếu chưa có. Chạy lại workflow **Deploy to GitHub Pages** từ tab Actions.

Tệp [appsscript.json](google-apps-script/appsscript.json) cung cấp manifest nếu cần cấu hình thủ công. Trình biên tập Apps Script cũng có thể tự suy ra quyền từ mã.

Kiểm tra sau khi kết nối: gửi một phiếu thử từ website, xác nhận có đúng một dòng trong `Phieu tra loi`, và kiểm tra tải JSON/CSV. Phiếu thử được đánh dấu `Du lieu thu = 1`, không tính vào thống kê mặc định. Không dùng chế độ `no-cors` để giả định việc gửi đã thành công.

## Sử dụng và tổng hợp

- Người điền nhập thông tin chuyên gia, đánh giá đủ hai tiêu chí cho mỗi phát biểu, xem lại và gửi phiếu. Bản nháp lưu riêng trên trình duyệt.
- Nếu mất mạng trong lúc gửi, phiếu giữ nguyên mã và nội dung để gửi lại an toàn, kể cả sau khi tải lại trang. Phía nhận từ chối lưu hai nội dung khác nhau dưới cùng một mã.
- **Điền mẫu nhanh** tạo điểm 4–5 và đánh dấu phiếu thử. Dùng **Bắt đầu phiếu thật** để tạo bản trống cho đánh giá nghiên cứu.
- **Khu vực Quản trị**, mật khẩu mặc định `admin123`, quản lý các bản sao trên trình duyệt hiện tại. Đây không phải cơ chế xác thực dữ liệu tập trung.
- Toàn bộ phiếu từ nhiều máy được lưu trong Google Sheets riêng tư. Tab `Thong ke` tự tính điểm trung bình và I-CVI cho 35 phát biểu, loại phiếu thử. Phạm vi công thức là 10.000 phiếu.
- Để tổng hợp các góp ý trong giao diện quản trị, mở Google Sheets, tải lại trang để hiện menu **Phiếu chuyên gia → Xuất toàn bộ phiếu JSON**, tải tệp rồi nhập vào quản trị. Các phiếu trùng hoàn toàn sẽ không bị cộng thêm; phiếu trùng mã nhưng khác nội dung bị từ chối.
- Xuất báo cáo Excel là tệp `.csv` có UTF-8 BOM. Điểm trung bình và I-CVI tính riêng từng tiêu chí. I-CVI (%) = số chuyên gia chấm ≥ 4 / số phiếu hợp lệ × 100.

## Chạy tại máy

```sh
npm ci
npm run dev
```

Tạo `.env.local` theo `.env.example` khi cần kiểm thử với endpoint thật. Không đưa tệp chứa khóa truy cập vào repository. Hai biến `VITE_` ở đây chỉ là các địa chỉ công khai, không phải mật khẩu.

```sh
npm test
npm run lint
npm run build
npm run test:e2e
```

Kiểm thử trình duyệt dùng Chrome đã cài trên Windows và endpoint giả lập. Trên CI, cài Chromium của Playwright trước khi chạy. Trong môi trường Windows hạn chế quyền dừng cây tiến trình, máy chủ kiểm thử có thể cần dừng riêng sau khi các kịch bản đã hoàn thành.

## Phạm vi triển khai

Repository này là một dự án mới, có workflow và đường dẫn GitHub Pages riêng. Các thay đổi được triển khai trên nhánh `main` của `HanhDNguyen/phieu-chuyen-gia`; không thay thế các website hoặc repository trước đó.

Tham khảo: [GitHub Pages với Vite](https://vite.dev/guide/static-deploy.html#github-pages), [Google Apps Script Web Apps](https://developers.google.com/apps-script/guides/web).
