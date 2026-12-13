# Sổ tay CFI

Web quản lý công việc cho Ban Chủ nhiệm CLB Tiếng Pháp Đại học Bách khoa Hà Nội.

- Nhiều sự kiện chạy song song, mỗi sự kiện có công việc, timeline và dự trù kinh phí
- Một công việc giao được cho nhiều ban; các ban thêm, sửa, xóa tùy ý
- Công việc có việc con (checklist); kéo thả thẻ giữa các cột trạng thái, ban, ngày
- Timeline công việc chia theo ban trong từng sự kiện; nhân bản sự kiện cũ (dời ngày, đặt lại trạng thái)
- Theo dõi công việc theo tuần, theo tháng, theo trạng thái, theo ban; dữ liệu đồng bộ giữa các máy (Supabase Realtime)
- Trang tiến độ cho từng sự kiện và lịch cả năm (năm dương lịch hoặc năm học)
- Giao diện có 7 theme pastel, chỉnh cỡ chữ, menu thu gọn và kéo đổi độ rộng

Công nghệ: React 19, TypeScript, Vite, React Router, Supabase. Deploy trên Vercel.

---

## 1. Chạy thử trên máy (không cần Supabase)

Yêu cầu: Node.js 20.19 trở lên (khuyên dùng 22, xem `.nvmrc`) và Git.

```bash
git clone https://github.com/<tai-khoan>/<ten-repo>.git
cd <ten-repo>
npm install
npm run dev
```

Mở http://localhost:5173. Khi chưa cấu hình Supabase, ứng dụng chạy **chế độ demo**: có sẵn dữ liệu mẫu,
mọi thay đổi lưu trong trình duyệt (localStorage) và đồng bộ giữa các tab trên cùng máy. Muốn tạo lại dữ
liệu mẫu: trang **Giao diện** > **Tạo lại dữ liệu demo**.

## 2. Tạo database trên Supabase

1. Vào https://supabase.com, tạo project mới (region gần nhất: Singapore).
2. Mở **SQL Editor** > **New query**, dán toàn bộ nội dung file
   [`supabase/migrations/20261213000000_init.sql`](supabase/migrations/20261213000000_init.sql) rồi bấm **Run**.
   File này tạo các bảng, trigger, chính sách truy cập và bật Realtime.
3. Tiếp tục chạy **lần lượt** các file còn lại trong `supabase/migrations/` theo thứ tự tên file
   (hiện có thêm `20261213120000_subtasks.sql` cho việc con). Database đã tạo từ bản cũ thì chỉ cần
   chạy các file mới.
4. (Không bắt buộc) Chạy tiếp [`supabase/seed.sql`](supabase/seed.sql) để có sẵn 6 ban mặc định.
5. Vào **Project Settings** > **API**, lấy **Project URL** và khóa **anon public**.

> Nếu dùng Supabase CLI: `supabase link --project-ref <ref>` rồi `supabase db push`.

## 3. Kết nối ứng dụng với Supabase

```bash
cp .env.example .env.local
```

Điền vào `.env.local`:

```env
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

Chạy lại `npm run dev`. Góc dưới menu trái sẽ hiện "Đang đồng bộ với Supabase". Mở hai trình duyệt để
thử: sửa ở bên này, bên kia tự cập nhật.

`.env.local` đã nằm trong `.gitignore`, không bị đẩy lên GitHub.

## 4. Đẩy code lên GitHub

> **Lần đầu:** nếu trong thư mục có folder `_github`, đổi tên nó thành `.github` trước khi commit
> (đây là cấu hình CI và mẫu issue/PR của GitHub):
>
> - PowerShell: `Rename-Item _github .github`
> - Command Prompt: `ren _github .github`
> - Git Bash / macOS / Linux: `mv _github .github`

```bash
git init
git add .
git commit -m "Khởi tạo Sổ tay CFI"
git branch -M main
git remote add origin https://github.com/<tai-khoan>/<ten-repo>.git
git push -u origin main
```

Mỗi lần push hoặc mở pull request, GitHub Actions (`.github/workflows/ci.yml`) sẽ chạy lint, kiểm tra
format, kiểm tra tương phản màu và build.

## 5. Deploy lên Vercel

1. Vào https://vercel.com > **Add New** > **Project**, chọn repo vừa đẩy.
2. Vercel tự nhận Vite (cấu hình trong `vercel.json`). Giữ nguyên Build Command `npm run build`,
   Output Directory `dist`.
3. Mục **Environment Variables**: thêm `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` (giống `.env.local`).
4. Bấm **Deploy**. Từ đó mỗi lần push lên `main` sẽ tự deploy lại; mỗi pull request có link xem trước.

Đổi biến môi trường trên Vercel thì phải **Redeploy** mới có hiệu lực (Vite gắn biến lúc build).

## Lệnh thường dùng

| Lệnh                     | Tác dụng                                     |
| ------------------------ | -------------------------------------------- |
| `npm run dev`            | Chạy bản phát triển tại cổng 5173            |
| `npm run build`          | Kiểm tra kiểu TypeScript và build ra `dist/` |
| `npm run preview`        | Chạy thử bản build                           |
| `npm run lint`           | ESLint                                       |
| `npm run format`         | Định dạng code bằng Prettier                 |
| `npm run check:contrast` | Kiểm tra mọi theme đạt tương phản WCAG 4.5:1 |

## Cấu trúc thư mục

```
src/
  components/      Thành phần dùng chung (layout, modal, form, dòng công việc)
  lib/             Kiểu dữ liệu, ngày tháng, định dạng số, CSV
    backend/       Lớp lưu dữ liệu: Supabase hoặc chế độ demo
  pages/           Các trang; event/ và tasks/ là các phần con
  state/           Context: dữ liệu, tùy chọn giao diện, thông báo, hộp thoại
  styles/          CSS thuần, theme nằm trong themes.css
supabase/
  migrations/      Schema SQL (mỗi thay đổi schema là một file mới)
  seed.sql         Dữ liệu khởi đầu
scripts/           Script kiểm tra (tương phản màu)
```

## Lưu ý bảo mật

Giai đoạn này **chưa có đăng nhập**: ai có link web đều xem và sửa được dữ liệu (khóa anon nằm trong code
phía trình duyệt). Chỉ chia sẻ link trong nội bộ Ban Chủ nhiệm. Khi cần phân quyền, bật Supabase Auth và
thay các policy `public full access` trong migration bằng policy theo người dùng.

## Giấy phép

MIT, xem [LICENSE](LICENSE).
