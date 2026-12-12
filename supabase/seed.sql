-- Dữ liệu khởi đầu: các ban thường có trong CLB. Sửa tên cho đúng với CLB trước khi chạy,
-- hoặc chạy nguyên rồi chỉnh trong trang "Các ban" của ứng dụng.

insert into public.departments (name, description, color, sort_order) values
  ('Ban Chủ nhiệm', 'Điều phối chung, duyệt kế hoạch', 'rose', 1),
  ('Ban Nội dung', 'Kịch bản, chương trình, học thuật', 'blue', 2),
  ('Ban Truyền thông', 'Bài đăng, thiết kế, chụp ảnh', 'violet', 3),
  ('Ban Hậu cần', 'Địa điểm, đồ dùng, âm thanh ánh sáng', 'amber', 4),
  ('Ban Đối ngoại', 'Liên hệ đối tác, nhà tài trợ, khách mời', 'green', 5),
  ('Ban Tài chính', 'Thu chi, dự trù, giải ngân', 'teal', 6);
