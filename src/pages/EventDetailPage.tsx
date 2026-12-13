import { ChevronLeft, Copy, MapPin, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import { DuplicateEventModal } from '@/components/DuplicateEventModal';
import { EventFormModal } from '@/components/EventFormModal';
import { EmptyState } from '@/components/ui';
import { EVENT_STATUS_LABEL, swatch } from '@/lib/constants';
import { daysBetween, formatRange, today } from '@/lib/date';
import { useConfirm } from '@/state/confirmContext';
import { useData } from '@/state/dataContext';
import { BudgetTab } from './event/BudgetTab';
import { ProgressTab } from './event/ProgressTab';
import { TasksTab } from './event/TasksTab';
import { TimelineTab } from './event/TimelineTab';

const TABS = [
  { slug: '', label: 'Tiến độ' },
  { slug: 'cong-viec', label: 'Công việc' },
  { slug: 'timeline', label: 'Timeline' },
  { slug: 'kinh-phi', label: 'Dự trù kinh phí' },
];

export function EventDetailPage() {
  const { eventId = '', tab = '' } = useParams();
  const { events, tasks, remove } = useData();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const event = events.find((e) => e.id === eventId);

  if (!event) {
    return (
      <div className="page">
        <EmptyState title="Không tìm thấy sự kiện này.">
          Có thể sự kiện đã bị xóa. <Link to="/su-kien">Quay lại danh sách</Link>
        </EmptyState>
      </div>
    );
  }

  const days = daysBetween(today(), event.start_date);
  const countdown =
    event.end_date < today() ? 'Đã kết thúc' : days > 0 ? `Còn ${days} ngày` : 'Đang diễn ra';

  const onDelete = async () => {
    const count = tasks.filter((t) => t.event_id === event.id).length;
    const ok = await confirm({
      title: `Xóa sự kiện "${event.name}"?`,
      message: `Toàn bộ ${count} công việc, timeline và dự trù kinh phí của sự kiện cũng sẽ bị xóa. Không hoàn tác được.`,
      confirmLabel: 'Xóa sự kiện',
      danger: true,
    });
    if (ok) {
      await remove('events', event.id);
      navigate('/su-kien');
    }
  };

  const base = `/su-kien/${event.id}`;

  return (
    <div className="page">
      <Link to="/su-kien" className="back-link small">
        <ChevronLeft size={16} /> Tất cả sự kiện
      </Link>

      <div className="event-hero" style={{ borderColor: swatch(event.color).solid }}>
        <div className="event-hero__main">
          <p className="page-header__eyebrow">
            {formatRange(event.start_date, event.end_date)} · {countdown}
          </p>
          <h1>{event.name}</h1>
          <p className="event-hero__meta">
            <span className={`badge badge--${event.status}`}>
              {EVENT_STATUS_LABEL[event.status]}
            </span>
            {event.location && (
              <span className="muted">
                <MapPin size={14} aria-hidden="true" /> {event.location}
              </span>
            )}
          </p>
          {event.description && <p className="event-hero__desc">{event.description}</p>}
        </div>
        <div className="page-header__actions">
          <button type="button" className="btn btn--ghost" onClick={() => setEditing(true)}>
            <Pencil size={15} /> Sửa
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => setDuplicating(true)}>
            <Copy size={15} /> Nhân bản
          </button>
          <button type="button" className="btn btn--danger-ghost" onClick={onDelete}>
            <Trash2 size={15} /> Xóa
          </button>
        </div>
      </div>

      <nav className="tabs" aria-label="Các mục của sự kiện">
        {TABS.map((t) => (
          <NavLink key={t.slug} to={t.slug ? `${base}/${t.slug}` : base} end className="tabs__item">
            {t.label}
          </NavLink>
        ))}
      </nav>

      {tab === '' && <ProgressTab event={event} />}
      {tab === 'cong-viec' && <TasksTab event={event} />}
      {tab === 'timeline' && <TimelineTab event={event} />}
      {tab === 'kinh-phi' && <BudgetTab event={event} />}
      {!TABS.some((t) => t.slug === tab) && (
        <EmptyState title="Không có mục này.">
          <Link to={base}>Về trang tiến độ</Link>
        </EmptyState>
      )}

      {editing && <EventFormModal event={event} onClose={() => setEditing(false)} />}
      {duplicating && (
        <DuplicateEventModal key={event.id} event={event} onClose={() => setDuplicating(false)} />
      )}
    </div>
  );
}
