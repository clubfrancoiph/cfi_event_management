# Tiến độ dự án

Cập nhật lần cuối: 13/12/2026

## Đã xong (v0.2.0)

- [x] Việc con (checklist) cho từng công việc: bảng `subtasks` (migration `20261213120000_subtasks.sql`),
      thêm/tick/sửa/xóa trong form công việc, hiện "3/5" ở danh sách, thẻ và timeline
- [x] Tab Công việc của sự kiện: timeline công việc chia theo ban (thanh có tên việc, số việc con xong,
      vạch tiến độ, vạch hôm nay, vùng ngày diễn ra sự kiện); tự xếp làn khi các việc chồng ngày
- [x] Bảng cột dọc theo trạng thái (Chưa làm / Đang làm / Xong) thay cho danh sách nhóm ngang cũ;
      vẫn có bảng theo ban
- [x] Kéo thả công việc: giữa cột trạng thái (đổi trạng thái), giữa cột ban (gỡ ban cũ, thêm ban mới),
      giữa các ngày trong xem tuần (dời hạn chót, giữ nguyên số ngày làm)
- [x] Trang Công việc có thêm kiểu xem "Theo trạng thái" cho mọi sự kiện
- [x] Nhân bản sự kiện: chọn tên và ngày bắt đầu mới, chọn sao chép công việc + việc con, timeline,
      dự trù kinh phí; mọi ngày dời theo; trạng thái đặt lại từ đầu
- [x] Dữ liệu demo đổi khóa sang `cfi.demo.v2` (có việc con và ngày bắt đầu)

## Đã xong (v0.1.0)

### Nền tảng

- [x] Khung Vite + React 19 + TypeScript strict + React Router 7
- [x] ESLint, Prettier, EditorConfig, GitHub Actions CI (lint, format, tương phản, build)
- [x] `vercel.json` cho SPA (mọi đường dẫn trả về `index.html`)
- [x] Schema Supabase: departments, events, tasks, timeline_items, budget_categories, budget_items
- [x] Trigger `updated_at`, trigger gỡ ban khỏi công việc khi xóa ban, RLS mở (chưa phân quyền), bật Realtime
- [x] Lớp `Backend` dùng chung cho Supabase và chế độ demo (localStorage + đồng bộ giữa các tab)
- [x] Dữ liệu mẫu tự sinh theo ngày hiện tại

### Tính năng

- [x] Sự kiện: thêm một hoặc nhiều sự kiện một lúc, sửa, xóa (xóa cả dữ liệu con), cảnh báo trùng lịch
- [x] Công việc: giao nhiều ban, người phụ trách, ngày bắt đầu, hạn chót, trạng thái, mức độ gấp, ghi chú
- [x] Thêm nhanh công việc trong sự kiện (giữ lựa chọn ban cho việc tiếp theo)
- [x] Theo dõi công việc theo tuần, tháng, theo ban; lọc theo sự kiện, ban, ẩn việc đã xong; trạng thái lọc nằm trên URL
- [x] Timeline sự kiện: ngày, giờ bắt đầu/kết thúc, nội dung, ghi chú; sửa trực tiếp; in; xuất CSV
- [x] Dự trù kinh phí: mục lớn, từng món, số lượng, đơn vị, đơn giá, thành tiền, người mua, ngày mua dự kiến,
      tình trạng mua, tình trạng giải ngân, ghi chú; tổng theo mục và toàn sự kiện; xuất CSV (mở được bằng Excel)
- [x] Tiến độ sự kiện: % hoàn thành, số việc theo trạng thái, còn bao nhiêu việc mỗi ban, việc sắp đến hạn, tóm tắt kinh phí
- [x] Tổng quan: việc 7 ngày tới, việc trễ hạn, sự kiện sắp tới, bảng việc theo ban
- [x] Lịch năm dạng Gantt (năm dương lịch hoặc năm học T9–T8) và danh sách theo tháng
- [x] Quản lý ban: thêm, sửa, xóa, đổi màu, sắp xếp thứ tự, trưởng ban

### Giao diện

- [x] Menu trái: nút thu gọn/mở, kéo mép để đổi độ rộng (200–380px), bàn phím dùng mũi tên; dạng ngăn kéo trên điện thoại
- [x] Chỉnh cỡ chữ 87,5%–137,5% ở thanh trên và trang Giao diện
- [x] 7 theme: Giấy kem, Hồng phấn, Bạc hà, Oải hương, Bầu trời, Đào, Đêm dịu (tối); tất cả đạt tương phản 4.5:1
- [x] Font Be Vietnam Pro (nội dung) và Lora (tiêu đề), hỗ trợ đầy đủ tiếng Việt

## Đang chờ quyết định

- [ ] Đổi tên folder `_github` thành `.github` (repo hiện vẫn có `_github`, CI chưa chạy; xem README mục 4)
- [ ] Chạy migration `20261213120000_subtasks.sql` trên Supabase (nếu đã tạo database từ bản v0.1.0)
- [ ] Kéo thả trên điện thoại: hiện chưa hỗ trợ (HTML5 drag and drop), có cần thêm thư viện hỗ trợ cảm ứng không
- [ ] Tên chính thức của web và tên các ban thật của CLB (đang dùng 6 ban mẫu)
- [ ] Mặc định lịch năm theo năm dương lịch hay năm học

## Ý tưởng cho các bản sau

- [ ] Đăng nhập bằng Supabase Auth, phân quyền theo ban (yêu cầu sau)
- [ ] Danh sách thành viên để chọn người phụ trách/người mua thay vì gõ tên
- [ ] Mẫu công việc lặp lại cho các sự kiện thường niên
- [ ] Bình luận/nhật ký thay đổi trong từng công việc
- [ ] Đính kèm link hóa đơn/ảnh chứng từ cho khoản giải ngân
- [ ] Xuất báo cáo tổng kết sự kiện (PDF)
- [ ] Kéo thanh trên timeline công việc để đổi ngày bắt đầu/hạn chót
- [ ] Sắp xếp thứ tự thẻ trong cùng một cột bằng kéo thả
- [ ] Nhắc việc sắp đến hạn qua email hoặc Messenger/Zalo
