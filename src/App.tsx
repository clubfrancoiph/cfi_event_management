import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { EventsPage } from './pages/EventsPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SettingsPage } from './pages/SettingsPage';
import { TasksPage } from './pages/TasksPage';
import { YearPage } from './pages/YearPage';
import { useData } from './state/dataContext';

export function App() {
  const { loading, error, reload } = useData();

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route
          path="*"
          element={
            loading ? (
              <div className="loading">Đang tải dữ liệu...</div>
            ) : error ? (
              <div className="load-error">
                <h2>Không tải được dữ liệu</h2>
                <p className="muted">{error}</p>
                <p className="muted small">
                  Kiểm tra biến VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY và đã chạy file migration
                  chưa (xem README).
                </p>
                <button type="button" className="btn btn--primary" onClick={() => void reload()}>
                  Thử lại
                </button>
              </div>
            ) : (
              <AppRoutes />
            )
          }
        />
      </Route>
    </Routes>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route index element={<DashboardPage />} />
      <Route path="su-kien" element={<EventsPage />} />
      <Route path="su-kien/:eventId" element={<EventDetailPage />} />
      <Route path="su-kien/:eventId/:tab" element={<EventDetailPage />} />
      <Route path="cong-viec" element={<TasksPage />} />
      <Route path="lich-nam" element={<YearPage />} />
      <Route path="cac-ban" element={<DepartmentsPage />} />
      <Route path="giao-dien" element={<SettingsPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
