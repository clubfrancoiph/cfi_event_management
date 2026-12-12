import { Plus } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { TaskItem } from '@/components/TaskItem';
import { DeptPicker, EmptyState } from '@/components/ui';
import { swatch, TASK_STATUS_LABEL } from '@/lib/constants';
import type { ClubEvent, Task, TaskStatus } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { sortDepartments, sortTasks } from '@/state/selectors';
import { useTaskEditor } from '@/state/taskEditorContext';

type GroupBy = 'status' | 'department';

export function TasksTab({ event }: { event: ClubEvent }) {
  const { tasks, departments, create } = useData();
  const editor = useTaskEditor();
  const [title, setTitle] = useState('');
  const [deptIds, setDeptIds] = useState<string[]>([]);
  const [due, setDue] = useState('');
  const [groupBy, setGroupBy] = useState<GroupBy>('status');
  const [hideDone, setHideDone] = useState(false);
  const depts = sortDepartments(departments);

  const eventTasks = useMemo(
    () =>
      sortTasks(tasks.filter((t) => t.event_id === event.id && (!hideDone || t.status !== 'done'))),
    [tasks, event.id, hideDone],
  );

  const onQuickAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await create('tasks', {
      event_id: event.id,
      title: title.trim(),
      department_ids: deptIds,
      due_date: due || null,
    });
    setTitle('');
  };

  const groups: { key: string; label: string; color?: string; items: Task[] }[] =
    groupBy === 'status'
      ? (['doing', 'todo', 'done'] as TaskStatus[]).map((s) => ({
          key: s,
          label: TASK_STATUS_LABEL[s],
          items: eventTasks.filter((t) => t.status === s),
        }))
      : [
          ...depts.map((d) => ({
            key: d.id,
            label: d.name,
            color: d.color,
            items: eventTasks.filter((t) => t.department_ids.includes(d.id)),
          })),
          {
            key: 'none',
            label: 'Chưa giao ban',
            items: eventTasks.filter((t) => t.department_ids.length === 0),
          },
        ];

  return (
    <div className="stack">
      <form className="card quick-add" onSubmit={onQuickAdd}>
        <div className="quick-add__row">
          <input
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Thêm nhanh một việc, gõ xong nhấn Enter"
            aria-label="Tên công việc mới"
          />
          <input
            type="date"
            className="input quick-add__date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            aria-label="Hạn chót"
            title="Hạn chót"
          />
          <button type="submit" className="btn btn--primary" disabled={!title.trim()}>
            <Plus size={16} /> Thêm
          </button>
        </div>
        <DeptPicker value={deptIds} onChange={setDeptIds} departments={depts} />
        <p className="muted small">
          Ban đã chọn sẽ được giữ cho các việc tiếp theo. Cần thêm ghi chú hay người phụ trách?{' '}
          <button
            type="button"
            className="link-btn"
            onClick={() => editor.newTask({ event_id: event.id, department_ids: deptIds })}
          >
            Mở form đầy đủ
          </button>
        </p>
      </form>

      <div className="toolbar">
        <div className="segmented" role="tablist" aria-label="Nhóm theo">
          <button
            type="button"
            role="tab"
            aria-selected={groupBy === 'status'}
            onClick={() => setGroupBy('status')}
          >
            Theo trạng thái
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={groupBy === 'department'}
            onClick={() => setGroupBy('department')}
          >
            Theo ban
          </button>
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={hideDone}
            onChange={(e) => setHideDone(e.target.checked)}
          />
          Ẩn việc đã xong
        </label>
      </div>

      {eventTasks.length === 0 ? (
        <EmptyState title="Chưa có công việc nào." />
      ) : (
        groups
          .filter((g) => g.items.length > 0)
          .map((g) => (
            <section key={g.key} className="task-group">
              <h3 className="task-group__title">
                {g.color && <span className="dot" style={{ background: swatch(g.color).solid }} />}
                {g.label} <span className="muted small">{g.items.length}</span>
              </h3>
              <div className="task-list card card--flush">
                {g.items.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    showEvent={false}
                    showDepartments={groupBy === 'status'}
                  />
                ))}
              </div>
            </section>
          ))
      )}
    </div>
  );
}
