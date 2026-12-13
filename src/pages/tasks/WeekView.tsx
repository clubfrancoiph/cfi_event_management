import { Link } from 'react-router-dom';
import { TaskItem } from '@/components/TaskItem';
import { swatch } from '@/lib/constants';
import { addDays, daysBetween, formatShortDate, isBetween, today, WEEKDAY_SHORT } from '@/lib/date';
import { taskDragProps, useTaskDrop } from '@/lib/dnd';
import { useData } from '@/state/dataContext';
import type { ClubEvent, Task } from '@/lib/types';
import { sortTasks } from '@/state/selectors';
import { useTaskEditor } from '@/state/taskEditorContext';

interface Props {
  weekStart: string;
  tasks: Task[];
  events: ClubEvent[];
}

export function WeekView({ weekStart, tasks, events }: Props) {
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
        {days.map((day, i) => (
          <WeekDay
            key={day}
            day={day}
            index={i}
            isToday={day === t}
            tasks={sortTasks(tasks.filter((x) => x.due_date === day))}
            events={events.filter((e) => isBetween(day, e.start_date, e.end_date))}
          />
        ))}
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

interface DayProps {
  day: string;
  index: number;
  isToday: boolean;
  tasks: Task[];
  events: ClubEvent[];
}

/** Một cột ngày. Thả thẻ vào để dời hạn chót sang ngày này (giữ nguyên số ngày làm). */
function WeekDay({ day, index, isToday, tasks, events }: DayProps) {
  const editor = useTaskEditor();
  const { tasks: allTasks, update } = useData();
  const { over, props } = useTaskDrop((id) => {
    const task = allTasks.find((x) => x.id === id);
    if (!task || task.due_date === day) return;
    const shift = task.due_date ? daysBetween(task.due_date, day) : 0;
    void update('tasks', id, {
      due_date: day,
      start_date:
        task.start_date && task.due_date ? addDays(task.start_date, shift) : task.start_date,
    });
  });

  return (
    <section
      className={`week__day${isToday ? ' week__day--today' : ''}${index >= 5 ? ' week__day--weekend' : ''}${over ? ' is-over' : ''}`}
      aria-label={`${WEEKDAY_SHORT[index]} ${formatShortDate(day)}`}
      {...props}
    >
      <header className="week__head">
        <span className="week__dow">{WEEKDAY_SHORT[index]}</span>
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
      {events.map((e) => {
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
        {tasks.length === 0 ? (
          <span className="week__empty">Trống</span>
        ) : (
          tasks.map((task) => (
            <div key={task.id} className="draggable" {...taskDragProps(task.id, day)}>
              <TaskItem task={task} compact />
            </div>
          ))
        )}
      </div>
    </section>
  );
}
