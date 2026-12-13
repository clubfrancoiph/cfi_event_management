# CLAUDE.md

Hướng dẫn cho Claude (và người mới) khi làm việc trong repo này. Đọc cùng `PROGRESS.md`.

## Dự án

Sổ tay CFI: web quản lý công việc cho Ban Chủ nhiệm CLB Tiếng Pháp Đại học Bách khoa Hà Nội.
Luồng deploy: code local → push GitHub → Vercel tự build. Backend: Supabase (Postgres + Realtime).
Hiện **không có đăng nhập/phân quyền** (theo yêu cầu, sẽ làm sau).

## Lệnh

```bash
npm run dev             # chạy local, cổng 5173
npm run build           # tsc -b + vite build (phải pass trước khi commit)
npm run lint            # eslint
npm run format          # prettier
npm run check:contrast  # kiểm tương phản các theme
```

Không có `.env.local` → chạy chế độ demo (localStorage). Có `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` → Supabase.

## Kiến trúc

- `src/lib/types.ts`: kiểu dữ liệu, phải khớp `supabase/migrations/*.sql`.
- `src/lib/backend/`: interface `Backend` (list/insert/update/remove/subscribe) với 2 bản cài đặt:
  `supabase.ts` và `local.ts` (demo). `defaults.ts` lặp lại giá trị DEFAULT của SQL cho bản demo.
- `src/state/DataProvider.tsx`: tải **toàn bộ** dữ liệu vào bộ nhớ (quy mô CLB nhỏ), nhận realtime,
  cung cấp `create/createMany/update/remove` qua `useData()`. Cập nhật lạc quan; xóa cascade ở client
  giống `ON DELETE CASCADE`.
- `src/state/selectors.ts`: sắp xếp và thống kê (tiến độ, theo ban, kinh phí). Logic tính toán đặt ở đây,
  không viết trong component.
- Hộp thoại sửa công việc là global: `useTaskEditor().openTask(task)` / `.newTask(defaults)`.
- Xác nhận xóa dùng `useConfirm()`, không dùng `window.confirm`.
- Ô sửa trực tiếp trong bảng dùng `CellInput` (chỉ lưu khi rời ô).
- Việc con: bảng `subtasks`. Đếm bằng `useSubtaskIndex()` (map task_id -> {done,total});
  `taskProgress()` trả `null` khi chưa có việc con (không đoán tiến độ). Sửa trong `SubtaskChecklist`.
- Kéo thả: `src/lib/dnd.ts` (`taskDragProps` cho thẻ, `useTaskDrop` cho cột), HTML5 thuần, không chạy
  trên cảm ứng nên luôn giữ cách đổi khác (ô trạng thái, form). Cột bảng dùng `BoardColumn`, thẻ dùng `TaskCard`.
- Bảng: `pages/tasks/StatusBoard.tsx`, `pages/tasks/DeptBoard.tsx` dùng chung cho trang Công việc và tab
  Công việc của sự kiện. Timeline công việc theo ban: `pages/event/TaskTimeline.tsx`.
- Nhân bản sự kiện: `state/duplicateEvent.ts` (`buildEventCopy`, sinh id sẵn ở client, chèn cha trước con).
  `NewRow` cho phép truyền `id`.
- Tùy chọn giao diện (theme, cỡ chữ, độ rộng menu) ở `PrefsProvider`, lưu localStorage, mỗi người một kiểu.
- Router: `/`, `/su-kien`, `/su-kien/:id/:tab?` (tab: `cong-viec`, `timeline`, `kinh-phi`),
  `/cong-viec?xem=tuan|thang|trang-thai|ban`, `/lich-nam?kieu=nam-hoc`, `/cac-ban`, `/giao-dien`.

## Quy ước dữ liệu

- Ngày lưu dạng chuỗi `YYYY-MM-DD` theo giờ địa phương; dùng hàm trong `src/lib/date.ts`,
  **không** dùng `toISOString()` cho ngày. Tuần bắt đầu thứ Hai.
- Một công việc giao nhiều ban qua cột `department_ids uuid[]`. Xóa ban → trigger SQL gỡ id khỏi mảng.
- `event_id = null` nghĩa là việc chung của CLB.
- Thành tiền kinh phí = `quantity * unit_price`, tính ở client (`itemAmount`), không lưu.
- Đổi schema: tạo file migration **mới** trong `supabase/migrations/` (không sửa file cũ đã chạy),
  cập nhật `types.ts`, `defaults.ts`, và README nếu cần.

## Quy ước giao diện

- Toàn bộ chữ tiếng Việt. **Viết hoa kiểu câu** (chỉ chữ đầu và tên riêng): "Dự trù kinh phí",
  không phải "Dự Trù Kinh Phí". Không dùng `text-transform: uppercase`. Tên ban là tên riêng: "Ban Truyền thông".
- Hạn chế emoji, dùng icon `lucide-react`.
- Mọi kích thước chữ/khoảng cách dùng `rem` để nút chỉnh cỡ chữ hoạt động.
- Màu chỉ lấy từ biến CSS trong `src/styles/themes.css` hoặc `SWATCHES` trong `src/lib/constants.ts`.
  Thêm/sửa theme hoặc màu phải chạy `npm run check:contrast` (ngưỡng 4.5:1).
- Nút bấm chỉ có icon phải có `aria-label`.

## Khi làm xong một việc

1. `npm run lint && npm run build` phải pass.
2. Cập nhật `PROGRESS.md` (mục đã xong / đang làm / ý tưởng).
3. Commit message ngắn gọn, tiếng Việt hoặc tiếng Anh đều được, mô tả "làm gì".
