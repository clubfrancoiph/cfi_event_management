import { Check, GripVertical } from 'lucide-react';
import { swatch, TASK_STATUS_LABEL } from '@/lib/constants';
import { formatShortDate, relativeDue } from '@/lib/date';
import { taskDragProps } from '@/lib/dnd';
import type { Task } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { isOverdue, type SubtaskCount } from '@/state/selectors';
import { useTaskEditor } from '@/state/taskEditorContext';
import { DeptChips, ProgressBar } from './ui';

interface Props {
  task: Task;
  /** Khóa cột đang chứa thẻ, gửi kèm khi kéo. */
  column: string;
  subs?: SubtaskCount;
  showEvent?: boolean;
  showDepartments?: boolean;
  showStatus?: boolean;
}

/** Thẻ công việc trong các bảng cột (theo trạng thái, theo ban). Kéo được sang cột khác. */
export function TaskCard({
  task,
  column,
  subs,
  showEvent,
  showDepartments = true,
  showStatus,
}: Props) {
  const { events, departments, update } = useData();
  const editor = useTaskEditor();
  const event = task.event_id ? events.find((e) => e.id === task.event_id) : undefined;
  const done = task.status === 'done';
  const overdue = isOverdue(task);

  return (
    <article
      className={`tcard${done ? ' tcard--done' : ''}`}
      data-priority={task.priority}
      {...taskDragProps(task.id, column)}
    >
      <span className="tcard__grip" aria-hidden="true">
        <GripVertical size={14} />
      </span>
      <div className="tcard__body">
        <div className="tcard__top">
          <button
            type="button"
            className="task__check"
            aria-label={done ? 'Đánh dấu chưa xong' : 'Đánh dấu đã xong'}
            aria-pressed={done}
            onClick={() => update('tasks', task.id, { status: done ? 'todo' : 'done' })}
          >
            {done && <Check size={14} strokeWidth={3} />}
          </button>
          <button type="button" className="tcard__title" onClick={() => editor.openTask(task)}>
            {task.priority === 'high' && !done && <span className="task__flag">Gấp</span>}
            {task.title}
          </button>
        </div>

        <div className="tcard__meta">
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
          {showStatus && (
            <span className={`tcard__status tcard__status--${task.status}`}>
              {TASK_STATUS_LABEL[task.status]}
            </span>
          )}
          {task.due_date && (
            <span className={overdue ? 'task__due task__due--late' : 'task__due'}>
              {formatShortDate(task.due_date)}
              {!done && ` · ${relativeDue(task.due_date)}`}
            </span>
          )}
          {task.assignee && <span>{task.assignee}</span>}
        </div>

        {showDepartments && task.department_ids.length > 0 && (
          <DeptChips ids={task.department_ids} departments={departments} />
        )}

        {subs && subs.total > 0 && (
          <div className="tcard__subs">
            <ProgressBar value={(subs.done / subs.total) * 100} tone="success" label="Việc con" />
            <span className="small nowrap">
              {subs.done}/{subs.total}
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
