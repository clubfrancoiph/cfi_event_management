import { TaskItem } from '@/components/TaskItem';
import { ProgressBar } from '@/components/ui';
import { swatch } from '@/lib/constants';
import { percent } from '@/lib/format';
import type { Department, Task } from '@/lib/types';
import { sortTasks, taskStats } from '@/state/selectors';
import { useTaskEditor } from '@/state/taskEditorContext';

interface Props {
  tasks: Task[];
  departments: Department[];
  showUnassigned: boolean;
}

/** Mỗi ban một cột. Việc giao cho nhiều ban xuất hiện ở tất cả các cột đó. */
export function DeptBoard({ tasks, departments, showUnassigned }: Props) {
  const editor = useTaskEditor();
  const columns = departments.map((d) => ({
    key: d.id,
    name: d.name,
    color: d.color,
    lead: d.lead,
    items: sortTasks(tasks.filter((t) => t.department_ids.includes(d.id))),
  }));
  const unassigned = sortTasks(tasks.filter((t) => t.department_ids.length === 0));
  if (showUnassigned && unassigned.length) {
    columns.push({
      key: 'none',
      name: 'Chưa giao ban',
      color: 'slate',
      lead: '',
      items: unassigned,
    });
  }

  return (
    <div className="board">
      {columns.map((col) => {
        const st = taskStats(col.items);
        const s = swatch(col.color);
        return (
          <section key={col.key} className="board__col">
            <header className="board__head" style={{ borderTopColor: s.solid }}>
              <div className="board__title">
                <h3>{col.name}</h3>
                <span className="small muted">
                  còn {st.total - st.done}
                  {st.overdue > 0 && <span className="text-danger"> · {st.overdue} trễ</span>}
                </span>
              </div>
              {col.lead && <p className="small muted">Trưởng ban: {col.lead}</p>}
              <ProgressBar value={percent(st.done, st.total)} tone="success" />
            </header>
            <div className="board__list">
              {col.items.length === 0 ? (
                <p className="muted small board__empty">Không có việc nào.</p>
              ) : (
                col.items.map((task) => <TaskItem key={task.id} task={task} compact />)
              )}
            </div>
            {col.key !== 'none' && (
              <button
                type="button"
                className="btn btn--ghost btn--sm board__add"
                onClick={() => editor.newTask({ department_ids: [col.key] })}
              >
                + Thêm việc cho ban
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}
