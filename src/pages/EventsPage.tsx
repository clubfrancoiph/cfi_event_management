import { CalendarPlus, MapPin, Plus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BulkEventModal } from '@/components/BulkEventModal';
import { EventFormModal } from '@/components/EventFormModal';
import { EmptyState, PageHeader, ProgressBar } from '@/components/ui';
import { EVENT_STATUS_LABEL, swatch } from '@/lib/constants';
import { formatRange, rangesOverlap, today } from '@/lib/date';
import { formatMoney, percent } from '@/lib/format';
import { useData } from '@/state/dataContext';
import { budgetSummary, sortEvents, taskStats } from '@/state/selectors';

type Filter = 'upcoming' | 'past' | 'all';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'upcoming', label: 'Sắp tới và đang diễn ra' },
  { key: 'past', label: 'Đã qua' },
  { key: 'all', label: 'Tất cả' },
];

export function EventsPage() {
  const { events, tasks, budget_items } = useData();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('upcoming');
  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const t = today();

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    let l = sortEvents(events);
    if (filter === 'upcoming') l = l.filter((e) => e.end_date >= t);
    if (filter === 'past') l = l.filter((e) => e.end_date < t).reverse();
    if (q) l = l.filter((e) => `${e.name} ${e.location}`.toLowerCase().includes(q));
    return l;
  }, [events, filter, query, t]);

  return (
    <div className="page">
      <PageHeader
        title="Sự kiện"
        subtitle="Các sự kiện có thể chạy song song. Bấm vào một sự kiện để xem công việc, timeline và kinh phí."
        actions={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setShowBulk(true)}>
              <CalendarPlus size={16} /> Thêm nhiều
            </button>
            <button type="button" className="btn btn--primary" onClick={() => setShowForm(true)}>
              <Plus size={16} /> Thêm sự kiện
            </button>
          </>
        }
      />

      <div className="toolbar">
        <div className="segmented" role="tablist" aria-label="Lọc sự kiện">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              role="tab"
              aria-selected={filter === f.key}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          className="input input--search"
          type="search"
          placeholder="Tìm theo tên hoặc địa điểm"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Tìm sự kiện"
        />
      </div>

      {list.length === 0 ? (
        <EmptyState title="Không có sự kiện nào ở đây.">
          {filter === 'upcoming' ? 'Thêm một sự kiện mới để bắt đầu lên kế hoạch.' : null}
        </EmptyState>
      ) : (
        <div className="event-grid">
          {list.map((e) => {
            const st = taskStats(tasks.filter((x) => x.event_id === e.id));
            const budget = budgetSummary(budget_items.filter((b) => b.event_id === e.id));
            const overlaps = events.filter(
              (o) =>
                o.id !== e.id &&
                o.status !== 'cancelled' &&
                rangesOverlap(e.start_date, e.end_date, o.start_date, o.end_date),
            );
            const s = swatch(e.color);
            return (
              <Link key={e.id} to={`/su-kien/${e.id}`} className="event-card">
                <span className="event-card__stripe" style={{ background: s.solid }} />
                <span className="event-card__head">
                  <span className="event-card__date">{formatRange(e.start_date, e.end_date)}</span>
                  <span className={`badge badge--${e.status}`}>{EVENT_STATUS_LABEL[e.status]}</span>
                </span>
                <h3 className="event-card__name">{e.name}</h3>
                {e.location && (
                  <span className="event-card__loc muted small">
                    <MapPin size={14} aria-hidden="true" /> {e.location}
                  </span>
                )}
                <span className="event-card__progress">
                  <ProgressBar value={percent(st.done, st.total)} label="Tiến độ công việc" />
                  <span className="small">
                    {st.done}/{st.total} việc xong
                    {st.overdue > 0 && <span className="text-danger"> · {st.overdue} trễ</span>}
                  </span>
                </span>
                <span className="event-card__foot small muted">
                  <span>Dự trù {formatMoney(budget.total)}</span>
                  {overlaps.length > 0 && (
                    <span title={overlaps.map((o) => o.name).join(', ')}>
                      Trùng lịch với {overlaps.length} sự kiện
                    </span>
                  )}
                </span>
              </Link>
            );
          })}
        </div>
      )}

      {showForm && (
        <EventFormModal
          onClose={() => setShowForm(false)}
          onCreated={(e) => navigate(`/su-kien/${e.id}`)}
        />
      )}
      {showBulk && <BulkEventModal onClose={() => setShowBulk(false)} />}
    </div>
  );
}
