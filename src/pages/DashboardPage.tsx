import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TaskItem } from '@/components/TaskItem';
import { EmptyState, PageHeader, ProgressBar, Stat } from '@/components/ui';
import { EVENT_STATUS_LABEL, swatch } from '@/lib/constants';
import {
  addDays,
  daysBetween,
  formatDate,
  formatRange,
  today,
  WEEKDAY_LONG,
  weekdayIndex,
} from '@/lib/date';
import { percent } from '@/lib/format';
import { useData } from '@/state/dataContext';
import { sortEvents, sortTasks, statsByDepartment, taskStats } from '@/state/selectors';
import { useTaskEditor } from '@/state/taskEditorContext';

export function DashboardPage() {
  const { events, tasks, departments } = useData();
  const editor = useTaskEditor();
  const t = today();
  const weekEnd = addDays(t, 6);

  const upcoming = sortEvents(events).filter(
    (e) => e.end_date >= t && e.status !== 'cancelled' && e.status !== 'done',
  );
  const openTasks = tasks.filter((x) => x.status !== 'done');
  const overdue = openTasks.filter((x) => x.due_date && x.due_date < t);
  const thisWeek = openTasks.filter((x) => x.due_date && x.due_date >= t && x.due_date <= weekEnd);
  const focus = sortTasks([...overdue, ...thisWeek]);
  const deptStats = statsByDepartment(tasks, departments);

  const summary = [
    upcoming.length ? `${upcoming.length} sự kiện sắp tới` : 'Chưa có sự kiện nào sắp tới',
    overdue.length ? `${overdue.length} việc đã trễ hạn` : 'không có việc trễ hạn',
  ].join(', ');

  return (
    <div className="page">
      <PageHeader
        eyebrow={`${WEEKDAY_LONG[weekdayIndex(t)]}, ${formatDate(t)}`}
        title="Tổng quan"
        subtitle={`${summary}.`}
        actions={
          <button type="button" className="btn btn--primary" onClick={() => editor.newTask()}>
            <Plus size={16} /> Thêm việc
          </button>
        }
      />

      <div className="stat-row">
        <Stat label="Sự kiện sắp tới" value={upcoming.length} />
        <Stat label="Việc đang mở" value={openTasks.length} />
        <Stat
          label="Đến hạn 7 ngày tới"
          value={thisWeek.length}
          note={`đến ${formatDate(weekEnd)}`}
        />
        <Stat label="Trễ hạn" value={overdue.length} tone={overdue.length ? 'danger' : 'success'} />
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card__header">
            <h2>Cần lo trong 7 ngày tới</h2>
            <Link to="/cong-viec" className="small">
              Xem theo tuần
            </Link>
          </div>
          {focus.length === 0 ? (
            <EmptyState title="Không có việc nào đến hạn trong 7 ngày tới.">
              Có thể nghỉ một chút, hoặc mở trang Công việc để xem việc xa hơn.
            </EmptyState>
          ) : (
            <div className="task-list">
              {focus.slice(0, 10).map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
              {focus.length > 10 && (
                <p className="muted small list-more">và {focus.length - 10} việc khác</p>
              )}
            </div>
          )}
        </section>

        <section className="card">
          <div className="card__header">
            <h2>Sự kiện sắp tới</h2>
            <Link to="/lich-nam" className="small">
              Lịch cả năm
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState title="Chưa có sự kiện nào sắp tới.">
              <Link to="/su-kien">Thêm sự kiện mới</Link>
            </EmptyState>
          ) : (
            <ul className="event-mini-list">
              {upcoming.slice(0, 6).map((e) => {
                const st = taskStats(tasks.filter((x) => x.event_id === e.id));
                const days = daysBetween(t, e.start_date);
                return (
                  <li key={e.id}>
                    <Link to={`/su-kien/${e.id}`} className="event-mini">
                      <span
                        className="event-mini__bar"
                        style={{ background: swatch(e.color).solid }}
                      />
                      <span className="event-mini__body">
                        <span className="event-mini__top">
                          <strong>{e.name}</strong>
                          <span className="muted small nowrap">
                            {days > 0 ? `còn ${days} ngày` : 'đang diễn ra'}
                          </span>
                        </span>
                        <span className="muted small">
                          {formatRange(e.start_date, e.end_date)} · {EVENT_STATUS_LABEL[e.status]}
                        </span>
                        <span className="event-mini__progress">
                          <ProgressBar value={percent(st.done, st.total)} label="Tiến độ" />
                          <span className="small nowrap">
                            {st.done}/{st.total} việc
                          </span>
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card__header">
          <h2>Việc của từng ban</h2>
          <span className="muted small">Tính trên mọi sự kiện</span>
        </div>
        {deptStats.length === 0 ? (
          <EmptyState title="Chưa có ban nào.">
            <Link to="/cac-ban">Thêm ban</Link>
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Ban</th>
                  <th className="num">Còn lại</th>
                  <th className="num">Đang làm</th>
                  <th className="num">Trễ hạn</th>
                  <th style={{ width: '35%' }}>Hoàn thành</th>
                </tr>
              </thead>
              <tbody>
                {deptStats.map((s) => (
                  <tr key={s.department.id}>
                    <td>
                      <Link to={`/cong-viec?xem=ban&ban=${s.department.id}`} className="dept-name">
                        <span
                          className="dot"
                          style={{ background: swatch(s.department.color).solid }}
                        />
                        {s.department.name}
                      </Link>
                    </td>
                    <td className="num">{s.total - s.done}</td>
                    <td className="num">{s.doing}</td>
                    <td className={`num${s.overdue ? ' text-danger' : ''}`}>{s.overdue}</td>
                    <td>
                      <span className="inline-progress">
                        <ProgressBar value={percent(s.done, s.total)} tone="success" />
                        <span className="small nowrap">{percent(s.done, s.total)}%</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
