import { useState, type FormEvent } from 'react';
import { EVENT_STATUS_LABEL } from '@/lib/constants';
import type { ClubEvent, EventStatus } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { Modal } from './Modal';
import { ColorPicker, Field } from './ui';

interface Props {
  event?: ClubEvent;
  onClose(): void;
  onCreated?(event: ClubEvent): void;
}

export function EventFormModal({ event, onClose, onCreated }: Props) {
  const { create, update } = useData();
  const [name, setName] = useState(event?.name ?? '');
  const [startDate, setStartDate] = useState(event?.start_date ?? '');
  const [endDate, setEndDate] = useState(event?.end_date ?? '');
  const [location, setLocation] = useState(event?.location ?? '');
  const [status, setStatus] = useState<EventStatus>(event?.status ?? 'planning');
  const [color, setColor] = useState(event?.color ?? 'blue');
  const [description, setDescription] = useState(event?.description ?? '');
  const [saving, setSaving] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !startDate) return;
    setSaving(true);
    const row = {
      name: name.trim(),
      start_date: startDate,
      end_date: endDate && endDate >= startDate ? endDate : startDate,
      location: location.trim(),
      status,
      color,
      description: description.trim(),
    };
    if (event) {
      await update('events', event.id, row);
    } else {
      const created = await create('events', row);
      if (created) onCreated?.(created);
    }
    setSaving(false);
    onClose();
  };

  return (
    <Modal
      title={event ? 'Sửa sự kiện' : 'Thêm sự kiện'}
      onClose={onClose}
      footer={
        <>
          <span className="spacer" />
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" form="event-form" className="btn btn--primary" disabled={saving}>
            {event ? 'Lưu' : 'Thêm sự kiện'}
          </button>
        </>
      }
    >
      <form id="event-form" className="form-grid" onSubmit={onSubmit}>
        <Field label="Tên sự kiện" full>
          <input
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Ví dụ: Soirée de Noël"
          />
        </Field>
        <Field label="Ngày bắt đầu">
          <input
            type="date"
            className="input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </Field>
        <Field label="Ngày kết thúc" hint="Để trống nếu diễn ra trong một ngày">
          <input
            type="date"
            className="input"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </Field>
        <Field label="Địa điểm">
          <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} />
        </Field>
        <Field label="Tình trạng">
          <select
            className="input"
            value={status}
            onChange={(e) => setStatus(e.target.value as EventStatus)}
          >
            {(Object.keys(EVENT_STATUS_LABEL) as EventStatus[]).map((s) => (
              <option key={s} value={s}>
                {EVENT_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Màu trên lịch" full>
          <ColorPicker value={color} onChange={setColor} />
        </Field>
        <Field label="Mô tả" full>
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
