import { Download, Plus, Printer, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { CellInput } from '@/components/CellInput';
import { EmptyState } from '@/components/ui';
import { downloadCsv, slugify } from '@/lib/csv';
import { formatDate, formatTime, WEEKDAY_LONG, weekdayIndex } from '@/lib/date';
import type { ClubEvent, TimelineItem } from '@/lib/types';
import { useConfirm } from '@/state/confirmContext';
import { useData } from '@/state/dataContext';

function sortTimeline(items: TimelineItem[]) {
  return [...items].sort(
    (a, b) =>
      (a.item_date ?? '').localeCompare(b.item_date ?? '') ||
      formatTime(a.start_time).localeCompare(formatTime(b.start_time)) ||
      a.sort_order - b.sort_order,
  );
}

function duration(start: string | null, end: string | null): string {
  if (!start || !end) return '';
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  const mins = eh * 60 + em - (sh * 60 + sm);
  if (mins <= 0) return '';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h ? `${h} giờ${m ? ` ${m} phút` : ''}` : `${m} phút`;
}

export function TimelineTab({ event }: { event: ClubEvent }) {
  const { timeline_items, create, update, remove } = useData();
  const confirm = useConfirm();
  const items = useMemo(
    () => sortTimeline(timeline_items.filter((i) => i.event_id === event.id)),
    [timeline_items, event.id],
  );

  const days = useMemo(() => {
    const map = new Map<string, TimelineItem[]>();
    for (const item of items) {
      const key = item.item_date ?? '';
      map.set(key, [...(map.get(key) ?? []), item]);
    }
    return [...map.entries()];
  }, [items]);

  const addRow = async (date: string | null) => {
    const sameDay = items.filter((i) => i.item_date === date);
    const last = sameDay[sameDay.length - 1];
    await create('timeline_items', {
      event_id: event.id,
      item_date: date,
      start_time: last?.end_time ? formatTime(last.end_time) : null,
      sort_order: (last?.sort_order ?? 0) + 1,
    });
  };

  const onDelete = async (item: TimelineItem) => {
    if (item.content || item.note) {
      const ok = await confirm({
        title: 'Xóa mục này khỏi timeline?',
        message: item.content,
        confirmLabel: 'Xóa',
        danger: true,
      });
      if (!ok) return;
    }
    await remove('timeline_items', item.id);
  };

  const exportCsv = () => {
    downloadCsv(`timeline-${slugify(event.name)}.csv`, [
      ['Ngày', 'Bắt đầu', 'Kết thúc', 'Nội dung', 'Ghi chú'],
      ...items.map((i) => [
        formatDate(i.item_date),
        formatTime(i.start_time),
        formatTime(i.end_time),
        i.content,
        i.note,
      ]),
    ]);
  };

  return (
    <div className="stack">
      <div className="toolbar">
        <p className="muted small">
          Kịch bản chi tiết theo giờ. Sửa trực tiếp trong bảng, dữ liệu lưu khi rời ô.
        </p>
        <div className="toolbar__end">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => window.print()}>
            <Printer size={15} /> In
          </button>
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={exportCsv}
            disabled={!items.length}
          >
            <Download size={15} /> Xuất CSV
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() =>
              addRow(days.length ? days[days.length - 1][0] || null : event.start_date)
            }
          >
            <Plus size={15} /> Thêm dòng
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState title="Chưa có timeline.">
          Thêm dòng đầu tiên, ví dụ "17:00 Setup hội trường".
        </EmptyState>
      ) : (
        days.map(([date, dayItems]) => (
          <section key={date || 'none'} className="card card--flush timeline-day">
            <div className="timeline-day__header">
              <h3>
                {date
                  ? `${WEEKDAY_LONG[weekdayIndex(date)]}, ${formatDate(date)}`
                  : 'Chưa đặt ngày'}
              </h3>
              <button
                type="button"
                className="btn btn--ghost btn--sm no-print"
                onClick={() => addRow(date || null)}
              >
                <Plus size={15} /> Thêm vào ngày này
              </button>
            </div>
            <div className="table-wrap">
              <table className="table table--edit">
                <thead>
                  <tr>
                    <th style={{ width: '9.5rem' }}>Ngày</th>
                    <th style={{ width: '7rem' }}>Bắt đầu</th>
                    <th style={{ width: '7rem' }}>Kết thúc</th>
                    <th>Nội dung</th>
                    <th>Ghi chú</th>
                    <th className="no-print" style={{ width: '2.75rem' }} aria-label="Thao tác" />
                  </tr>
                </thead>
                <tbody>
                  {dayItems.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <CellInput
                          type="date"
                          value={item.item_date ?? ''}
                          min={event.start_date}
                          onCommit={(v) =>
                            update('timeline_items', item.id, { item_date: v || null })
                          }
                          aria-label="Ngày"
                        />
                      </td>
                      <td>
                        <CellInput
                          type="time"
                          value={formatTime(item.start_time)}
                          onCommit={(v) =>
                            update('timeline_items', item.id, { start_time: v || null })
                          }
                          aria-label="Giờ bắt đầu"
                        />
                      </td>
                      <td>
                        <CellInput
                          type="time"
                          value={formatTime(item.end_time)}
                          onCommit={(v) =>
                            update('timeline_items', item.id, { end_time: v || null })
                          }
                          aria-label="Giờ kết thúc"
                        />
                        <span className="cell-note">
                          {duration(item.start_time, item.end_time)}
                        </span>
                      </td>
                      <td>
                        <CellInput
                          multiline
                          value={item.content}
                          placeholder="Nội dung"
                          onCommit={(v) => update('timeline_items', item.id, { content: v })}
                          aria-label="Nội dung"
                        />
                      </td>
                      <td>
                        <CellInput
                          multiline
                          value={item.note}
                          placeholder="Ghi chú"
                          onCommit={(v) => update('timeline_items', item.id, { note: v })}
                          aria-label="Ghi chú"
                        />
                      </td>
                      <td className="no-print">
                        <button
                          type="button"
                          className="icon-btn icon-btn--sm"
                          onClick={() => onDelete(item)}
                          aria-label="Xóa dòng"
                          title="Xóa dòng"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))
      )}
    </div>
  );
}
