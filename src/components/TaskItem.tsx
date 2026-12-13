import { Check, ListChecks } from 'lucide-react';
import { swatch } from '@/lib/constants';
import { formatShortDate, relativeDue } from '@/lib/date';
import type { Task } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { isOverdue } from '@/state/selectors';
import { useTaskEditor } from '@/state/taskEditorContext';
import { DeptChips, StatusSelect } from './ui';

interface Props {
  task: Task;
  showEvent?: boolean;
  showDepartments?: boolean;
  compact?: boolean;
}

/** Một dòng công việc: tick để xong, bấm vào để sửa. */
export function TaskItem({ task, showEvent = true, showDepartments = true, compact }: Props) {
  const { events, departments, subtasks, update } = useData();
  const subs = subtasks.filter((s) => s.task_id === task.id);
  const subDone = subs.filter((s) => s.done).length;
  const editor = useTaskEditor();
  const event = task.event_id ? events.find((e) => e.id === task.event_id) : undefined;
  const overdue = isOverdue(task);
  const done = task.status === 'done';

  return (
    <div
      className={`task${done ? ' task--done' : ''}${compact ? ' task--compact' : ''}`}
      data-priority={task.priority}
    >
      <button
        type="button"
        className="task__check"
        aria-label={done ? 'Đánh dấu chưa xong' : 'Đánh dấu đã xong'}
        aria-pressed={done}
        onClick={() => update('tasks', task.id, { status: done ? 'todo' : 'done' })}
      >
        {done && <Check size={14} strokeWidth={3} />}
      </button>
      <button type="button" className="task__main" onClick={() => editor.openTask(task)}>
        <span className="task__title">
          {task.priority === 'high' && !done && <span className="task__flag">Gấp</span>}
          {task.title}
        </span>
        <span className="task__meta">
          {showEvent && (
            <span className="task__event">
              {event ? (
                <>
                  <span className="dot" style={{ background: swatch(event.color).solid }} />
                  {event.name}
                </>
              ) : (
                'Việc chung'
              )}
            </span>
          )}
          {task.assignee && <span>{task.assignee}</span>}
          {subs.length > 0 && (
            <span className="task__subs" title="Việc con đã xong">
              <ListChecks size={13} aria-hidden="true" /> {subDone}/{subs.length}
            </span>
          )}
          {task.due_date && (
            <span className={overdue ? 'task__due task__due--late' : 'task__due'}>
              {formatShortDate(task.due_date)}
              {!done && ` · ${relativeDue(task.due_date)}`}
            </span>
          )}
        </span>
        {showDepartments && !compact && (
          <span className="task__depts">
            <DeptChips ids={task.department_ids} departments={departments} />
          </span>
        )}
      </button>
      {!compact && (
        <StatusSelect
          value={task.status}
          onChange={(status) => update('tasks', task.id, { status })}
          compact
        />
      )}
    </div>
  );
}
