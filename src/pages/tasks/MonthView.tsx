import { Link } from 'react-router-dom';
import { swatch } from '@/lib/constants';
import {
  addDays,
  daysBetween,
  endOfMonth,
  isBetween,
  startOfWeek,
  today,
  WEEKDAY_SHORT,
} from '@/lib/date';
import type { ClubEvent, Task } from '@/lib/types';
import { isOverdue, sortTasks } from '@/state/selectors';
import { useTaskEditor } from '@/state/taskEditorContext';

interface Props {
  month: string; // ngày đầu tháng
  tasks: Task[];
  events: ClubEvent[];
  onOpenWeek(day: string): void;
}

const MAX_PER_DAY = 3;

export function MonthView({ month, tasks, events, onOpenWeek }: Props) {
  const editor = useTaskEditor();
  const t = today();
  const first = startOfWeek(month);
  const last = endOfMonth(month);
  const weeks = Math.ceil((daysBetween(first, last) + 1) / 7);
  const days = Array.from({ length: weeks * 7 }, (_, i) => addDays(first, i));
  const monthKey = month.slice(0, 7);

  const inMonth = tasks.filter((x) => x.due_date?.startsWith(monthKey));
  const doneCount = inMonth.filter((x) => x.status === 'done').length;

  return (
    <div className="stack">
      <p className="muted small">
        {inMonth.length} việc có hạn trong tháng, đã xong {doneCount}. Bấm số ngày để xem chi tiết
        tuần đó.
      </p>
      <div className="month" role="grid" aria-label="Lịch tháng">
        {WEEKDAY_SHORT.map((d) => (
          <div key={d} className="month__dow" role="columnheader">
            {d}
          </div>
        ))}
        {days.map((day) => {
          const dayTasks = sortTasks(tasks.filter((x) => x.due_date === day));
          const dayEvents = events.filter((e) => isBetween(day, e.start_date, e.end_date));
          const outside = !day.startsWith(monthKey);
          return (
            <div
              key={day}
              role="gridcell"
              className={`month__cell${outside ? ' month__cell--outside' : ''}${day === t ? ' month__cell--today' : ''}`}
            >
              <button
                type="button"
                className="month__daynum"
                onClick={() => onOpenWeek(day)}
                aria-label={`Xem tuần có ngày ${day}`}
              >
                {Number(day.slice(8))}
              </button>
              {dayEvents.map((e) => {
                const s = swatch(e.color);
                const isStart = e.start_date === day || day === first;
                return (
                  <Link
                    key={e.id}
                    to={`/su-kien/${e.id}`}
                    className="month__event"
                    style={{ background: s.soft, color: s.ink, borderLeftColor: s.solid }}
                    title={e.name}
                  >
                    {isStart || day.endsWith('-01') || days.indexOf(day) % 7 === 0 ? e.name : ' '}
                  </Link>
                );
              })}
              {dayTasks.slice(0, MAX_PER_DAY).map((task) => (
                <button
                  key={task.id}
                  type="button"
                  className={`month__task${task.status === 'done' ? ' is-done' : ''}${isOverdue(task) ? ' is-late' : ''}`}
                  onClick={() => editor.openTask(task)}
                  title={task.title}
                >
                  {task.title}
                </button>
              ))}
              {dayTasks.length > MAX_PER_DAY && (
                <button type="button" className="month__more" onClick={() => onOpenWeek(day)}>
                  và {dayTasks.length - MAX_PER_DAY} việc
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
