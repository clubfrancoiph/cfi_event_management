import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { addDays, daysBetween, formatDate, formatRange } from '@/lib/date';
import type { ClubEvent } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { buildEventCopy } from '@/state/duplicateEvent';
import { useToast } from '@/state/toastContext';
import { Modal } from './Modal';
import { Field } from './ui';

/** Gợi ý tên: "Soirée de Noël 2026" -> "Soirée de Noël 2027", không thì thêm "(bản sao)". */
function suggestName(name: string) {
  const m = name.match(/^(.*?)(\d{4})(\D*)$/);
  if (m) return `${m[1]}${Number(m[2]) + 1}${m[3]}`;
  return `${name} (bản sao)`;
}

function sameDateNextYear(iso: string) {
  const next = `${Number(iso.slice(0, 4)) + 1}${iso.slice(4)}`;
  return next.endsWith('-02-29') ? next.replace('-02-29', '-02-28') : next;
}

export function DuplicateEventModal({ event, onClose }: { event: ClubEvent; onClose(): void }) {
  const data = useData();
  const { createMany } = data;
  const toast = useToast();
  const navigate = useNavigate();
  const [name, setName] = useState(suggestName(event.name));
  const [startDate, setStartDate] = useState(sameDateNextYear(event.start_date));
  const [withTasks, setWithTasks] = useState(true);
  const [withTimeline, setWithTimeline] = useState(true);
  const [withBudget, setWithBudget] = useState(true);
  const [saving, setSaving] = useState(false);

  const count = (n: number, label: string) => `${n} ${label}`;
  const taskCount = data.tasks.filter((t) => t.event_id === event.id).length;
  const timelineCount = data.timeline_items.filter((t) => t.event_id === event.id).length;
  const budgetCount = data.budget_items.filter((b) => b.event_id === event.id).length;
  const offset = startDate ? daysBetween(event.start_date, startDate) : 0;
  const newEnd = startDate ? addDays(event.end_date, offset) : '';

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !startDate) return;
    setSaving(true);
    const copy = buildEventCopy(event, data, {
      name,
      startDate,
      tasks: withTasks,
      timeline: withTimeline,
      budget: withBudget,
    });
    // Chèn theo thứ tự cha trước con để khóa ngoại hợp lệ.
    const [created] = await createMany('events', [copy.event]);
    if (!created) {
      setSaving(false);
      return;
    }
    await createMany('tasks', copy.tasks);
    await createMany('subtasks', copy.subtasks);
    await createMany('timeline_items', copy.timeline);
    await createMany('budget_categories', copy.categories);
    await createMany('budget_items', copy.items);
    setSaving(false);
    toast.show(`Đã tạo "${created.name}" từ "${event.name}".`, 'success');
    onClose();
    navigate(`/su-kien/${created.id}`);
  };

  return (
    <Modal
      title="Nhân bản sự kiện"
      onClose={onClose}
      footer={
        <>
          <span className="spacer" />
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button
            type="submit"
            form="duplicate-form"
            className="btn btn--primary"
            disabled={saving || !name.trim() || !startDate}
          >
            {saving ? 'Đang tạo...' : 'Tạo bản sao'}
          </button>
        </>
      }
    >
      <form id="duplicate-form" className="form-grid" onSubmit={onSubmit}>
        <p className="muted small field--full">
          Tạo sự kiện mới từ "{event.name}" ({formatRange(event.start_date, event.end_date)}). Mọi
          ngày được dời theo ngày bắt đầu mới; trạng thái công việc, việc con, mua sắm và giải ngân
          được đặt lại từ đầu.
        </p>
        <Field label="Tên sự kiện mới" full>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </Field>
        <Field
          label="Ngày bắt đầu mới"
          hint={
            startDate
              ? `Kết thúc ${formatDate(newEnd)}. Các ngày dời ${offset >= 0 ? 'sau' : 'trước'} ${Math.abs(offset)} ngày.`
              : undefined
          }
        >
          <input
            type="date"
            className="input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </Field>
        <div className="field">
          <span className="field__label">Sao chép</span>
          <label className="check">
            <input
              type="checkbox"
              checked={withTasks}
              onChange={(e) => setWithTasks(e.target.checked)}
            />
            Công việc và việc con ({count(taskCount, 'việc')})
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={withTimeline}
              onChange={(e) => setWithTimeline(e.target.checked)}
            />
            Timeline ({count(timelineCount, 'dòng')})
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={withBudget}
              onChange={(e) => setWithBudget(e.target.checked)}
            />
            Dự trù kinh phí ({count(budgetCount, 'khoản')})
          </label>
        </div>
      </form>
    </Modal>
  );
}
