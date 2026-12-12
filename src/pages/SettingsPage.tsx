import { Check } from 'lucide-react';
import { PageHeader } from '@/components/ui';
import { resetDemoData } from '@/lib/backend';
import { useConfirm } from '@/state/confirmContext';
import { useData } from '@/state/dataContext';
import { FONT_SCALES, THEMES, usePrefs } from '@/state/prefsContext';

export function SettingsPage() {
  const prefs = usePrefs();
  const { mode } = useData();
  const confirm = useConfirm();

  const onResetDemo = async () => {
    const ok = await confirm({
      title: 'Tạo lại dữ liệu demo?',
      message: 'Mọi thứ bạn đã nhập ở chế độ demo trên trình duyệt này sẽ bị xóa.',
      confirmLabel: 'Tạo lại',
      danger: true,
    });
    if (ok) {
      resetDemoData();
      window.location.reload();
    }
  };

  return (
    <div className="page">
      <PageHeader
        title="Giao diện"
        subtitle="Các lựa chọn dưới đây chỉ áp dụng cho trình duyệt của bạn, không ảnh hưởng người khác."
      />

      <section className="card">
        <div className="card__header">
          <h2>Theme màu</h2>
        </div>
        <div className="theme-grid" role="radiogroup" aria-label="Theme màu">
          {THEMES.map((t) => (
            <button
              key={t.key}
              type="button"
              role="radio"
              aria-checked={prefs.theme === t.key}
              className="theme-card"
              onClick={() => prefs.setTheme(t.key)}
            >
              <span className="theme-card__preview" style={{ background: t.preview[0] }}>
                <span style={{ background: t.preview[1] }} />
                <span style={{ background: t.preview[2] }} />
              </span>
              <span className="theme-card__label">
                {t.label}
                {prefs.theme === t.key && <Check size={15} aria-hidden="true" />}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card__header">
          <h2>Cỡ chữ</h2>
          <span className="small">{Math.round(prefs.fontScale * 100)}%</span>
        </div>
        <input
          type="range"
          className="range"
          min={0}
          max={FONT_SCALES.length - 1}
          step={1}
          value={Math.max(0, FONT_SCALES.indexOf(prefs.fontScale))}
          onChange={(e) => prefs.setFontScale(FONT_SCALES[Number(e.target.value)])}
          aria-label="Cỡ chữ"
        />
        <div className="range-labels small muted">
          <span>Nhỏ</span>
          <span>Mặc định</span>
          <span>Rất lớn</span>
        </div>
        <p className="font-sample">
          Chữ mẫu: Ban Truyền thông đăng bài tuyển thành viên trước thứ Sáu.
        </p>
      </section>

      <section className="card">
        <div className="card__header">
          <h2>Menu bên trái</h2>
        </div>
        <p className="muted">
          Kéo mép phải của menu để đổi độ rộng, bấm đúp vào mép để về mặc định. Nút ở góc trên bên
          trái dùng để thu gọn hoặc mở menu.
        </p>
        <div className="button-row">
          <button type="button" className="btn btn--ghost" onClick={prefs.toggleSidebar}>
            {prefs.sidebarCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={prefs.reset}>
            Đặt lại toàn bộ giao diện
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card__header">
          <h2>Dữ liệu</h2>
        </div>
        {mode === 'supabase' ? (
          <p>Đang kết nối Supabase. Mọi thay đổi được lưu chung và đồng bộ tới các máy khác.</p>
        ) : (
          <>
            <p>
              Đang chạy <strong>chế độ demo</strong>: dữ liệu chỉ lưu trong trình duyệt này. Để dùng
              chung cho cả Ban Chủ nhiệm, cấu hình Supabase theo hướng dẫn trong README.
            </p>
            <div className="button-row">
              <button type="button" className="btn btn--danger-ghost" onClick={onResetDemo}>
                Tạo lại dữ liệu demo
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
