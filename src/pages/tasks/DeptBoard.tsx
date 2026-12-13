import { BoardColumn } from '@/components/BoardColumn';
import { TaskCard } from '@/components/TaskCard';
import { ProgressBar } from '@/components/ui';
import { swatch } from '@/lib/constants';
import { percent } from '@/lib/format';
import type { Department, NewRow, Task } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { sortTasks, taskStats } from '@/state/selectors';
import { useSubtaskIndex } from '@/state/useSubtaskIndex';
import { useTaskEditor } from '@/state/taskEditorContext';

const NONE = 'none';

interface Props {
  tasks: Task[];
  departments: Department[];
  showUnassigned: boolean;
  showEvent?: boolean;
  defaults?: NewRow<'tasks'>;
}

/**
 * Mỗi ban một cột. Việc giao cho nhiều ban xuất hiện ở tất cả các cột đó.
 * Kéo thẻ từ cột ban A sang ban B: gỡ ban A, thêm ban B (các ban khác giữ nguyên).
 */
export function DeptBoard({
  tasks,
  departments,
  showUnassigned,
  showEvent = true,
  defaults,
}: Props) {
  const { update } = useData();
  const editor = useTaskEditor();
  const subs = useSubtaskIndex();

  const columns = departments.map((d) => ({
    key: d.id,
    name: d.name,
    color: d.color,
    lead: d.lead,
    items: sortTasks(tasks.filter((t) => t.department_ids.includes(d.id))),
  }));
  const unassigned = sortTasks(tasks.filter((t) => t.department_ids.length === 0));
  if (showUnassigned && unassigned.length) {
    columns.push({ key: NONE, name: 'Chưa giao ban', color: 'slate', lead: '', items: unassigned });
  }

  const move = (taskId: string, from: string, to: string) => {
    if (from === to) return;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    let ids = task.department_ids.filter((id) => id !== from);
    if (to === NONE) ids = [];
    else if (!ids.includes(to)) ids = [...ids, to];
    void update('tasks', taskId, { department_ids: ids });
  };

  return (
    <div className="board">
      {columns.map((col) => {
        const st = taskStats(col.items);
        return (
          <BoardColumn
            key={col.key}
            title={col.name}
            count={
              <>
                còn {st.total - st.done}
                {st.overdue > 0 && <span className="text-danger"> · {st.overdue} trễ</span>}
              </>
            }
            accent={swatch(col.color).solid}
            header={
              <>
                {col.lead && <p className="small muted">Trưởng ban: {col.lead}</p>}
                <ProgressBar value={percent(st.done, st.total)} tone="success" />
              </>
            }
            empty={col.items.length === 0}
            onDropTask={(id, from) => move(id, from, col.key)}
            footer={
              col.key !== NONE && (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm board__add"
                  onClick={() => editor.newTask({ ...defaults, department_ids: [col.key] })}
                >
                  + Thêm việc cho ban
                </button>
              )
            }
          >
            {col.items.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                column={col.key}
                subs={subs.get(task.id)}
                showEvent={showEvent}
                showDepartments={task.department_ids.length > 1}
                showStatus
              />
            ))}
          </BoardColumn>
        );
      })}
    </div>
  );
}
