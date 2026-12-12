import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { SWATCHES } from '@/lib/constants';
import { useData } from '@/state/dataContext';
import { useToast } from '@/state/toastContext';
import { Modal } from './Modal';

interface Draft {
  key: number;
  name: string;
  start: string;
  end: string;
  location: string;
}

let nextKey = 1;
const blank = (): Draft => ({ key: nextKey++, name: '', start: '', end: '', location: '' });

/** Tạo nhanh nhiều sự kiện một lúc, ví dụ khi lên kế hoạch cả học kỳ. */
export function BulkEventModal({ onClose }: { onClose(): void }) {
  const { createMany } = useData();
  const toast = useToast();
  const [rows, setRows] = useState<Draft[]>(() => [blank(), blank(), blank()]);
  const [saving, setSaving] = useState(false);

  const set = (key: number, patch: Partial<Draft>) =>
    setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const valid = rows.filter((r) => r.name.trim() && r.start);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (valid.length === 0) return;
    setSaving(true);
    const created = await createMany(
      'events',
      valid.map((r, i) => ({
        name: r.name.trim(),
        start_date: r.start,
        end_date: r.end && r.end >= r.start ? r.end : r.start,
        location: r.location.trim(),
        color: SWATCHES[i % SWATCHES.length].key,
      })),
    );
    setSaving(false);
    if (created.length) {
      toast.show(`Đã thêm ${created.length} sự kiện.`, 'success');
      onClose();
    }
  };

  return (
    <Modal
      title="Thêm nhiều sự kiện"
      size="lg"
      onClose={onClose}
      footer={
        <>
          <span className="muted small">
            {valid.length} sự kiện hợp lệ. Dòng thiếu tên hoặc ngày bắt đầu sẽ bị bỏ qua.
          </span>
          <span className="spacer" />
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Hủy
          </button>
          <button
            type="submit"
            form="bulk-event-form"
            className="btn btn--primary"
            disabled={saving || valid.length === 0}
          >
            Thêm {valid.length || ''} sự kiện
          </button>
        </>
      }
    >
      <form id="bulk-event-form" onSubmit={onSubmit}>
        <div className="table-wrap">
          <table className="table table--edit">
            <thead>
              <tr>
                <th>Tên sự kiện</th>
                <th style={{ width: '10rem' }}>Bắt đầu</th>
                <th style={{ width: '10rem' }}>Kết thúc</th>
                <th>Địa điểm</th>
                <th aria-label="Xóa dòng" style={{ width: '3rem' }} />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <td>
                    <input
                      className="cell-input"
                      value={r.name}
                      onChange={(e) => set(r.key, { name: e.target.value })}
                      placeholder="Tên sự kiện"
                      aria-label="Tên sự kiện"
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      className="cell-input"
                      value={r.start}
                      onChange={(e) => set(r.key, { start: e.target.value })}
                      aria-label="Ngày bắt đầu"
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      className="cell-input"
                      value={r.end}
                      min={r.start || undefined}
                      onChange={(e) => set(r.key, { end: e.target.value })}
                      aria-label="Ngày kết thúc"
                    />
                  </td>
                  <td>
                    <input
                      className="cell-input"
                      value={r.location}
                      onChange={(e) => set(r.key, { location: e.target.value })}
                      placeholder="Không bắt buộc"
                      aria-label="Địa điểm"
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="icon-btn icon-btn--sm"
                      onClick={() => setRows((prev) => prev.filter((x) => x.key !== r.key))}
                      aria-label="Xóa dòng"
                      disabled={rows.length === 1}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => setRows((prev) => [...prev, blank()])}
          style={{ marginTop: '0.75rem' }}
        >
          <Plus size={15} /> Thêm dòng
        </button>
      </form>
    </Modal>
  );
}
