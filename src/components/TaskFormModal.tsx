import { useState, type FormEvent } from 'react';
import { TASK_PRIORITY_LABEL, TASK_STATUS_LABEL } from '@/lib/constants';
import type { NewRow, Task, TaskPriority, TaskStatus } from '@/lib/types';
import { useConfirm } from '@/state/confirmContext';
import { useData } from '@/state/dataContext';
import { sortDepartments, sortEvents } from '@/state/selectors';
import { Modal } from './Modal';
import { SubtaskChecklist, type SubtaskDraft } from './SubtaskChecklist';
import { DeptPicker, Field } from './ui';

interface Props {
  task?: Task;
  defaults?: NewRow<'tasks'>;
  onClose(): void;
}

export function TaskFormModal({ task, defaults, onClose }: Props) {
  const { events, departments, create, createMany, update, remove } = useData();
  const confirm = useConfirm();
  const init = task ?? defaults ?? {};
  const [title, setTitle] = useState(init.title ?? '');
  const [eventId, setEventId] = useState<string>(init.event_id ?? '');
  const [deptIds, setDeptIds] = useState<string[]>(init.department_ids ?? []);
  const [assignee, setAssignee] = useState(init.assignee ?? '');
  const [startDate, setStartDate] = useState(init.start_date ?? '');
  const [dueDate, setDueDate] = useState(init.due_date ?? '');
  const [status, setStatus] = useState<TaskStatus>(init.status ?? 'todo');
  const [priority, setPriority] = useState<TaskPriority>(init.priority ?? 'normal');
  const [description, setDescription] = useState(init.description ?? '');
  const [drafts, setDrafts] = useState<SubtaskDraft[]>([]);
  const [saving, setSaving] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    const row = {
      title: title.trim(),
      event_id: eventId || null,
      department_ids: deptIds,
      assignee: assignee.trim(),
      start_date: startDate || null,
      due_date: dueDate || null,
      status,
      priority,
      description: description.trim(),
    };
    if (task) {
      await update('tasks', task.id, row);
    } else {
      const created = await create('tasks', row);
      if (created && drafts.length) {
        await createMany(
          'subtasks',
          drafts.map((d, i) => ({
            task_id: created.id,
            title: d.title,
            done: d.done,
            sort_order: i + 1,
          })),
        );
      }
    }
    setSaving(false);
    onClose();
  };

  const onDelete = async () => {
    if (!task) return;
    const ok = await confirm({
      title: 'Xóa công việc này?',
      message: `"${task.title}" sẽ bị xóa hẳn.`,
      confirmLabel: 'Xóa',
      danger: true,
    });
    if (ok) {
      await remove('tasks', task.id);
      onClose();
    }
  };

  return (
    <Modal
      title={task ? 'Sửa công việc' : 'Thêm công việc'}
      onClose={onClose}
      footer={
        <>
          {task && (
            <button type="button" className="btn btn--danger-ghost" onClick={onDelete}>
              Xóa
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" form="task-form" className="btn btn--primary" disabled={saving}>
            {task ? 'Lưu' : 'Thêm'}
          </button>
        </>
      }
    >
      <form id="task-form" className="form-grid" onSubmit={onSubmit}>
        <Field label="Tên công việc" full>
          <input
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            placeholder="Ví dụ: Đặt phòng hội trường"
          />
        </Field>
        <Field label="Thuộc sự kiện">
          <select className="input" value={eventId} onChange={(e) => setEventId(e.target.value)}>
            <option value="">Việc chung của CLB</option>
            {sortEvents(events).map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Người phụ trách" hint="Ghi tên, không bắt buộc">
          <input className="input" value={assignee} onChange={(e) => setAssignee(e.target.value)} />
        </Field>
        <Field label="Giao cho ban" full>
          <DeptPicker
            value={deptIds}
            onChange={setDeptIds}
            departments={sortDepartments(departments)}
          />
        </Field>
        <Field label="Ngày bắt đầu">
          <input
            type="date"
            className="input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </Field>
        <Field label="Hạn chót">
          <input
            type="date"
            className="input"
            value={dueDate}
            min={startDate || undefined}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </Field>
        <Field label="Trạng thái">
          <select
            className="input"
            value={status}
            onChange={(e) => setStatus(e.target.value as TaskStatus)}
          >
            {(Object.keys(TASK_STATUS_LABEL) as TaskStatus[]).map((s) => (
              <option key={s} value={s}>
                {TASK_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Mức độ">
          <select
            className="input"
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          >
            {(Object.keys(TASK_PRIORITY_LABEL) as TaskPriority[]).map((p) => (
              <option key={p} value={p}>
                {TASK_PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
        </Field>
        <div className="field field--full">
          <span className="field__label">Việc con</span>
          {task ? (
            <SubtaskChecklist taskId={task.id} />
          ) : (
            <SubtaskChecklist drafts={drafts} onDraftsChange={setDrafts} />
          )}
        </div>
        <Field label="Ghi chú" full>
          <textarea
            className="input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
      </form>
    </Modal>
  );
}
