import { BoardColumn } from '@/components/BoardColumn';
import { TaskCard } from '@/components/TaskCard';
import { TASK_STATUS_LABEL } from '@/lib/constants';
import type { NewRow, Task, TaskStatus } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { isOverdue, sortTasks } from '@/state/selectors';
import { useSubtaskIndex } from '@/state/useSubtaskIndex';
import { useTaskEditor } from '@/state/taskEditorContext';

const COLUMNS: { status: TaskStatus; accent: string }[] = [
  { status: 'todo', accent: 'var(--border-strong)' },
  { status: 'doing', accent: 'var(--accent)' },
  { status: 'done', accent: 'var(--success)' },
];

interface Props {
  tasks: Task[];
  showEvent?: boolean;
  /** Giá trị mặc định khi bấm "Thêm việc" trong cột (ví dụ event_id). */
  defaults?: NewRow<'tasks'>;
}

/** Bảng ba cột Chưa làm / Đang làm / Xong. Kéo thẻ sang cột khác để đổi trạng thái. */
export function StatusBoard({ tasks, showEvent, defaults }: Props) {
  const { update } = useData();
  const editor = useTaskEditor();
  const subs = useSubtaskIndex();

  return (
    <div className="board board--status">
      {COLUMNS.map(({ status, accent }) => {
        const items = sortTasks(tasks.filter((t) => t.status === status));
        const late = items.filter((t) => isOverdue(t)).length;
        return (
          <BoardColumn
            key={status}
            title={TASK_STATUS_LABEL[status]}
            count={
              <>
                {items.length}
                {late > 0 && <span className="text-danger"> · {late} trễ</span>}
              </>
            }
            accent={accent}
            empty={items.length === 0}
            onDropTask={(id, from) => {
              if (from !== status) void update('tasks', id, { status });
            }}
            footer={
              status !== 'done' && (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm board__add"
                  onClick={() => editor.newTask({ ...defaults, status })}
                >
                  + Thêm việc
                </button>
              )
            }
          >
            {items.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                column={status}
                subs={subs.get(task.id)}
                showEvent={showEvent}
              />
            ))}
          </BoardColumn>
        );
      })}
    </div>
  );
}
