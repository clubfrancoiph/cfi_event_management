import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PageHeader } from '@/components/ui';
import {
  addDays,
  addMonths,
  formatDate,
  formatMonthTitle,
  startOfMonth,
  startOfWeek,
  today,
} from '@/lib/date';
import { useData } from '@/state/dataContext';
import { sortDepartments, sortEvents } from '@/state/selectors';
import { useTaskEditor } from '@/state/taskEditorContext';
import { DeptBoard } from './tasks/DeptBoard';
import { StatusBoard } from './tasks/StatusBoard';
import { MonthView } from './tasks/MonthView';
import { WeekView } from './tasks/WeekView';

type View = 'tuan' | 'thang' | 'trang-thai' | 'ban';

const VIEWS: { key: View; label: string }[] = [
  { key: 'tuan', label: 'Tuần' },
  { key: 'thang', label: 'Tháng' },
  { key: 'trang-thai', label: 'Theo trạng thái' },
  { key: 'ban', label: 'Theo ban' },
];

export function TasksPage() {
  const { tasks, events, departments } = useData();
  const editor = useTaskEditor();
  const [params, setParams] = useSearchParams();

  const view = (VIEWS.find((v) => v.key === params.get('xem'))?.key ?? 'tuan') as View;
  const anchor = params.get('ngay') ?? today();
  const eventFilter = params.get('su-kien') ?? '';
  const deptFilter = params.get('ban') ?? '';
  const hideDone = params.get('an-xong') === '1';

  const setParam = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === '') next.delete(k);
      else next.set(k, v);
    }
    setParams(next, { replace: true });
  };

  const filtered = useMemo(
    () =>
      tasks.filter(
        (t) =>
          (!eventFilter ||
            (eventFilter === 'chung' ? t.event_id === null : t.event_id === eventFilter)) &&
          (!deptFilter || t.department_ids.includes(deptFilter)) &&
          (!hideDone || t.status !== 'done'),
      ),
    [tasks, eventFilter, deptFilter, hideDone],
  );

  const depts = sortDepartments(departments);
  const visibleEvents = eventFilter
    ? events.filter((e) => e.id === eventFilter)
    : events.filter((e) => e.status !== 'cancelled');

  const step = (dir: 1 | -1) => {
    const next = view === 'thang' ? addMonths(anchor, dir) : addDays(startOfWeek(anchor), dir * 7);
    setParam({ ngay: next });
  };

  const weekStart = startOfWeek(anchor);
  const periodLabel =
    view === 'thang'
      ? formatMonthTitle(startOfMonth(anchor))
      : `${formatDate(weekStart)} – ${formatDate(addDays(weekStart, 6))}`;

  return (
    <div className="page page--wide">
      <PageHeader
        title="Công việc"
        subtitle="Theo dõi việc theo tuần, tháng, trạng thái hoặc theo ban. Kéo thẻ sang cột khác để đổi ngày, trạng thái hoặc ban."
        actions={
          <button
            type="button"
            className="btn btn--primary"
            onClick={() =>
              editor.newTask({
                event_id: eventFilter && eventFilter !== 'chung' ? eventFilter : null,
                department_ids: deptFilter ? [deptFilter] : [],
              })
            }
          >
            <Plus size={16} /> Thêm việc
          </button>
        }
      />

      <div className="toolbar toolbar--wrap">
        <div className="segmented" role="tablist" aria-label="Kiểu xem">
          {VIEWS.map((v) => (
            <button
              key={v.key}
              type="button"
              role="tab"
              aria-selected={view === v.key}
              onClick={() => setParam({ xem: v.key === 'tuan' ? null : v.key })}
            >
              {v.label}
            </button>
          ))}
        </div>

        {(view === 'tuan' || view === 'thang') && (
          <div className="period-nav">
            <button type="button" className="icon-btn" onClick={() => step(-1)} aria-label="Trước">
              <ChevronLeft size={18} />
            </button>
            <span className="period-nav__label">{periodLabel}</span>
            <button type="button" className="icon-btn" onClick={() => step(1)} aria-label="Sau">
              <ChevronRight size={18} />
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setParam({ ngay: null })}
            >
              Hôm nay
            </button>
          </div>
        )}

        <div className="toolbar__end filters">
          <select
            className="input input--sm"
            value={eventFilter}
            onChange={(e) => setParam({ 'su-kien': e.target.value })}
            aria-label="Lọc theo sự kiện"
          >
            <option value="">Mọi sự kiện</option>
            <option value="chung">Việc chung của CLB</option>
            {sortEvents(events).map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
          <select
            className="input input--sm"
            value={deptFilter}
            onChange={(e) => setParam({ ban: e.target.value })}
            aria-label="Lọc theo ban"
          >
            <option value="">Mọi ban</option>
            {depts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <label className="check">
            <input
              type="checkbox"
              checked={hideDone}
              onChange={(e) => setParam({ 'an-xong': e.target.checked ? '1' : null })}
            />
            Ẩn việc đã xong
          </label>
        </div>
      </div>

      {view === 'tuan' && (
        <WeekView weekStart={weekStart} tasks={filtered} events={visibleEvents} />
      )}
      {view === 'thang' && (
        <MonthView
          month={startOfMonth(anchor)}
          tasks={filtered}
          events={visibleEvents}
          onOpenWeek={(d) => setParam({ xem: null, ngay: d })}
        />
      )}
      {view === 'trang-thai' && (
        <StatusBoard
          tasks={filtered}
          showEvent
          defaults={{
            event_id: eventFilter && eventFilter !== 'chung' ? eventFilter : null,
            department_ids: deptFilter ? [deptFilter] : [],
          }}
        />
      )}
      {view === 'ban' && (
        <DeptBoard
          tasks={filtered}
          departments={deptFilter ? depts.filter((d) => d.id === deptFilter) : depts}
          showUnassigned={!deptFilter}
        />
      )}
    </div>
  );
}
