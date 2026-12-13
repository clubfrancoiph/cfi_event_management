import { Plus } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { DeptPicker, EmptyState } from '@/components/ui';
import type { ClubEvent } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { sortDepartments } from '@/state/selectors';
import { useTaskEditor } from '@/state/taskEditorContext';
import { DeptBoard } from '../tasks/DeptBoard';
import { StatusBoard } from '../tasks/StatusBoard';
import { TaskTimeline } from './TaskTimeline';

type GroupBy = 'status' | 'department';

export function TasksTab({ event }: { event: ClubEvent }) {
  const { tasks, departments, create } = useData();
  const editor = useTaskEditor();
  const [title, setTitle] = useState('');
  const [deptIds, setDeptIds] = useState<string[]>([]);
  const [start, setStart] = useState('');
  const [due, setDue] = useState('');
  const [groupBy, setGroupBy] = useState<GroupBy>('status');
  const [hideDone, setHideDone] = useState(false);
  const depts = sortDepartments(departments);

  const eventTasks = useMemo(
    () => tasks.filter((t) => t.event_id === event.id && (!hideDone || t.status !== 'done')),
    [tasks, event.id, hideDone],
  );

  const onQuickAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await create('tasks', {
      event_id: event.id,
      title: title.trim(),
      department_ids: deptIds,
      start_date: start || null,
      due_date: due || null,
    });
    setTitle('');
  };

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
            value={start}
            onChange={(e) => setStart(e.target.value)}
            aria-label="Ngày bắt đầu"
            title="Ngày bắt đầu"
          />
          <input
            type="date"
            className="input quick-add__date"
            value={due}
            min={start || undefined}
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
          Ban và ngày đã chọn được giữ cho việc tiếp theo. Cần chia việc con, ghi chú hay người phụ
          trách?{' '}
          <button
            type="button"
            className="link-btn"
            onClick={() =>
              editor.newTask({
                event_id: event.id,
                department_ids: deptIds,
                start_date: start || null,
                due_date: due || null,
              })
            }
          >
            Mở form đầy đủ
          </button>
        </p>
      </form>

      {tasks.some((t) => t.event_id === event.id) ? (
        <>
          <section className="card card--flush">
            <div className="card__header card__header--pad">
              <h2>Timeline công việc</h2>
              <label className="check">
                <input
                  type="checkbox"
                  checked={hideDone}
                  onChange={(e) => setHideDone(e.target.checked)}
                />
                Ẩn việc đã xong
              </label>
            </div>
            <TaskTimeline event={event} tasks={eventTasks} />
          </section>

          <div className="toolbar">
            <div className="segmented" role="tablist" aria-label="Xem bảng">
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
            <p className="muted small">Kéo thẻ sang cột khác để đổi trạng thái hoặc ban.</p>
          </div>

          {groupBy === 'status' ? (
            <StatusBoard tasks={eventTasks} defaults={{ event_id: event.id }} />
          ) : (
            <DeptBoard
              tasks={eventTasks}
              departments={depts}
              showUnassigned
              showEvent={false}
              defaults={{ event_id: event.id }}
            />
          )}
        </>
      ) : (
        <EmptyState title="Chưa có công việc nào.">
          Thêm việc ở ô phía trên. Việc có ngày bắt đầu và hạn chót sẽ hiện trên timeline.
        </EmptyState>
      )}
    </div>
  );
}
