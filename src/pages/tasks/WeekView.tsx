import { Link } from 'react-router-dom';
import { TaskItem } from '@/components/TaskItem';
import { swatch } from '@/lib/constants';
import { addDays, formatShortDate, isBetween, today, WEEKDAY_SHORT } from '@/lib/date';
import type { ClubEvent, Task } from '@/lib/types';
import { sortTasks } from '@/state/selectors';
import { useTaskEditor } from '@/state/taskEditorContext';

interface Props {
  weekStart: string;
  tasks: Task[];
  events: ClubEvent[];
}

export function WeekView({ weekStart, tasks, events }: Props) {
  const editor = useTaskEditor();
  const t = today();
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const weekEnd = days[6];
  const isCurrentWeek = isBetween(t, weekStart, weekEnd);

  const overdue = isCurrentWeek
    ? sortTasks(tasks.filter((x) => x.status !== 'done' && x.due_date && x.due_date < weekStart))
    : [];
  const noDue = sortTasks(tasks.filter((x) => !x.due_date && x.status !== 'done'));

  return (
    <div className="stack">
      {overdue.length > 0 && (
        <section className="card card--danger">
          <h3 className="task-group__title">
            Trễ hạn từ tuần trước <span className="small">{overdue.length}</span>
          </h3>
          <div className="task-list">
            {overdue.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </div>
        </section>
      )}

      <div className="week">
        {days.map((day, i) => {
          const dayTasks = sortTasks(tasks.filter((x) => x.due_date === day));
          const dayEvents = events.filter((e) => isBetween(day, e.start_date, e.end_date));
          return (
            <section
              key={day}
              className={`week__day${day === t ? ' week__day--today' : ''}${i >= 5 ? ' week__day--weekend' : ''}`}
              aria-label={`${WEEKDAY_SHORT[i]} ${formatShortDate(day)}`}
            >
              <header className="week__head">
                <span className="week__dow">{WEEKDAY_SHORT[i]}</span>
                <span className="week__date">{formatShortDate(day)}</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--sm week__add"
                  onClick={() => editor.newTask({ due_date: day })}
                  aria-label={`Thêm việc hạn ${formatShortDate(day)}`}
                  title="Thêm việc hạn ngày này"
                >
                  +
                </button>
              </header>
              {dayEvents.map((e) => {
                const s = swatch(e.color);
                return (
                  <Link
                    key={e.id}
                    to={`/su-kien/${e.id}`}
                    className="week__event"
                    style={{ background: s.soft, color: s.ink, borderColor: s.solid }}
                  >
                    {e.name}
                  </Link>
                );
              })}
              <div className="week__tasks">
                {dayTasks.length === 0 ? (
                  <span className="week__empty">Trống</span>
                ) : (
                  dayTasks.map((task) => <TaskItem key={task.id} task={task} compact />)
                )}
              </div>
            </section>
          );
        })}
      </div>

      {noDue.length > 0 && (
        <details className="card">
          <summary className="task-group__title">
            Việc chưa đặt hạn <span className="muted small">{noDue.length}</span>
          </summary>
          <div className="task-list">
            {noDue.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
