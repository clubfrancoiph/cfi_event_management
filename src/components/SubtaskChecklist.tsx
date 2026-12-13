import { Plus, X } from 'lucide-react';
import { useState, type KeyboardEvent } from 'react';
import type { Subtask } from '@/lib/types';
import { useData } from '@/state/dataContext';
import { CellInput } from './CellInput';
import { ProgressBar } from './ui';

export interface SubtaskDraft {
  key: number;
  title: string;
  done: boolean;
}

let draftKey = 1;
const newDraftKey = () => draftKey++;

interface Props {
  /** Có taskId: làm việc trực tiếp với database. Không có: dùng drafts. */
  taskId?: string;
  drafts?: SubtaskDraft[];
  onDraftsChange?(drafts: SubtaskDraft[]): void;
}

/**
 * Danh sách việc con trong form công việc.
 * - Công việc đã có: thêm/tick/xóa lưu thẳng vào database.
 * - Công việc đang tạo: giữ bản nháp, form lưu sau khi tạo công việc.
 */
export function SubtaskChecklist(props: Props) {
  const { subtasks, create, update, remove } = useData();
  const [title, setTitle] = useState('');
  const drafts = props.drafts ?? [];
  const setDrafts = props.onDraftsChange ?? (() => {});

  const live: Subtask[] = props.taskId
    ? subtasks
        .filter((s) => s.task_id === props.taskId)
        .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))
    : [];
  const items = props.taskId
    ? live.map((s) => ({ key: s.id, title: s.title, done: s.done }))
    : drafts.map((d) => ({ key: String(d.key), title: d.title, done: d.done }));
  const done = items.filter((i) => i.done).length;

  const add = async () => {
    const t = title.trim();
    if (!t) return;
    setTitle('');
    if (props.taskId) {
      await create('subtasks', {
        task_id: props.taskId,
        title: t,
        sort_order: (live[live.length - 1]?.sort_order ?? 0) + 1,
      });
    } else {
      setDrafts([...drafts, { key: newDraftKey(), title: t, done: false }]);
    }
  };

  const toggle = (key: string, value: boolean) => {
    if (props.taskId) void update('subtasks', key, { done: value });
    else setDrafts(drafts.map((d) => (String(d.key) === key ? { ...d, done: value } : d)));
  };

  const rename = (key: string, value: string) => {
    if (props.taskId) void update('subtasks', key, { title: value });
    else setDrafts(drafts.map((d) => (String(d.key) === key ? { ...d, title: value } : d)));
  };

  const drop = (key: string) => {
    if (props.taskId) void remove('subtasks', key);
    else setDrafts(drafts.filter((d) => String(d.key) !== key));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Enter thêm việc con, không gửi cả form công việc.
    if (e.key === 'Enter') {
      e.preventDefault();
      void add();
    }
  };

  return (
    <div className="checklist">
      {items.length > 0 && (
        <div className="checklist__summary">
          <ProgressBar
            value={(done / items.length) * 100}
            tone="success"
            label="Việc con đã xong"
          />
          <span className="small nowrap">
            {done}/{items.length} xong
          </span>
        </div>
      )}
      <ul className="checklist__items">
        {items.map((item) => (
          <li key={item.key} className={item.done ? 'is-done' : undefined}>
            <input
              type="checkbox"
              checked={item.done}
              onChange={(e) => toggle(item.key, e.target.checked)}
              aria-label={`Đánh dấu "${item.title}"`}
            />
            <CellInput
              value={item.title}
              onCommit={(v) => v.trim() && rename(item.key, v.trim())}
              aria-label="Tên việc con"
            />
            <button
              type="button"
              className="icon-btn icon-btn--sm"
              onClick={() => drop(item.key)}
              aria-label={`Xóa việc con "${item.title}"`}
              title="Xóa"
            >
              <X size={14} />
            </button>
          </li>
        ))}
      </ul>
      <div className="checklist__add">
        <input
          className="input input--sm"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Thêm việc con, nhấn Enter"
          aria-label="Thêm việc con"
        />
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => void add()}
          disabled={!title.trim()}
        >
          <Plus size={14} /> Thêm
        </button>
      </div>
    </div>
  );
}
