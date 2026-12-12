import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Modal } from '@/components/Modal';
import { ColorPicker, EmptyState, Field, PageHeader, ProgressBar } from '@/components/ui';
import { swatch, SWATCHES } from '@/lib/constants';
import { percent } from '@/lib/format';
import type { Department } from '@/lib/types';
import { useConfirm } from '@/state/confirmContext';
import { useData } from '@/state/dataContext';
import { sortDepartments, taskStats } from '@/state/selectors';

export function DepartmentsPage() {
  const { departments, tasks, update, remove } = useData();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Department | 'new' | null>(null);
  const list = sortDepartments(departments);

  const move = async (index: number, dir: -1 | 1) => {
    const other = list[index + dir];
    const current = list[index];
    if (!other) return;
    // Đánh lại thứ tự cho cả danh sách để tránh trùng sort_order.
    const reordered = list.slice();
    reordered[index] = other;
    reordered[index + dir] = current;
    await Promise.all(
      reordered.map((d, i) =>
        d.sort_order === i + 1 ? null : update('departments', d.id, { sort_order: i + 1 }),
      ),
    );
  };

  const onDelete = async (d: Department) => {
    const count = tasks.filter((t) => t.department_ids.includes(d.id)).length;
    const ok = await confirm({
      title: `Xóa ${d.name}?`,
      message: count
        ? `${count} công việc đang giao cho ban này sẽ được gỡ ban (công việc vẫn còn).`
        : 'Ban này chưa có công việc nào.',
      confirmLabel: 'Xóa ban',
      danger: true,
    });
    if (ok) await remove('departments', d.id);
  };

  return (
    <div className="page">
      <PageHeader
        title="Các ban"
        subtitle="Thêm, đổi tên, đổi màu hoặc sắp xếp lại các ban. Màu của ban hiện trên nhãn công việc."
        actions={
          <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
            <Plus size={16} /> Thêm ban
          </button>
        }
      />

      {list.length === 0 ? (
        <EmptyState title="Chưa có ban nào.">Thêm ban đầu tiên để bắt đầu giao việc.</EmptyState>
      ) : (
        <div className="dept-list">
          {list.map((d, i) => {
            const st = taskStats(tasks.filter((t) => t.department_ids.includes(d.id)));
            const s = swatch(d.color);
            return (
              <article key={d.id} className="dept-card" style={{ borderLeftColor: s.solid }}>
                <div className="dept-card__main">
                  <h3>{d.name}</h3>
                  {d.description && <p className="muted small">{d.description}</p>}
                  {d.lead && <p className="small">Trưởng ban: {d.lead}</p>}
                </div>
                <div className="dept-card__stats">
                  <Link to={`/cong-viec?xem=ban&ban=${d.id}`} className="small">
                    {st.total - st.done} việc còn lại
                    {st.overdue > 0 && <span className="text-danger"> · {st.overdue} trễ</span>}
                  </Link>
                  <ProgressBar value={percent(st.done, st.total)} tone="success" />
                </div>
                <div className="dept-card__actions">
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    aria-label="Lên trên"
                    title="Lên trên"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    onClick={() => move(i, 1)}
                    disabled={i === list.length - 1}
                    aria-label="Xuống dưới"
                    title="Xuống dưới"
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    onClick={() => setEditing(d)}
                    aria-label={`Sửa ${d.name}`}
                    title="Sửa"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    onClick={() => onDelete(d)}
                    aria-label={`Xóa ${d.name}`}
                    title="Xóa"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editing && (
        <DepartmentModal
          department={editing === 'new' ? undefined : editing}
          nextOrder={(list[list.length - 1]?.sort_order ?? 0) + 1}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function DepartmentModal({
  department,
  nextOrder,
  onClose,
}: {
  department?: Department;
  nextOrder: number;
  onClose(): void;
}) {
  const { create, update } = useData();
  const [name, setName] = useState(department?.name ?? 'Ban ');
  const [lead, setLead] = useState(department?.lead ?? '');
  const [description, setDescription] = useState(department?.description ?? '');
  const [color, setColor] = useState(
    department?.color ?? SWATCHES[nextOrder % SWATCHES.length].key,
  );

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const row = { name: name.trim(), lead: lead.trim(), description: description.trim(), color };
    if (department) await update('departments', department.id, row);
    else await create('departments', { ...row, sort_order: nextOrder });
    onClose();
  };

  return (
    <Modal
      title={department ? `Sửa ${department.name}` : 'Thêm ban'}
      size="sm"
      onClose={onClose}
      footer={
        <>
          <span className="spacer" />
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" form="dept-form" className="btn btn--primary">
            Lưu
          </button>
        </>
      }
    >
      <form id="dept-form" className="form-grid form-grid--single" onSubmit={onSubmit}>
        <Field label="Tên ban">
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </Field>
        <Field label="Trưởng ban" hint="Không bắt buộc">
          <input className="input" value={lead} onChange={(e) => setLead(e.target.value)} />
        </Field>
        <Field label="Phụ trách việc gì">
          <input
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <Field label="Màu">
          <ColorPicker value={color} onChange={setColor} />
        </Field>
      </form>
    </Modal>
  );
}
