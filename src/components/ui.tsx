import type { ReactNode } from 'react';
import { swatch, SWATCHES, TASK_STATUS_LABEL } from '@/lib/constants';
import type { Department, TaskStatus } from '@/lib/types';

export function PageHeader({
  title,
  subtitle,
  actions,
  eyebrow,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  eyebrow?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <p className="page-header__eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {subtitle && <p className="page-header__subtitle">{subtitle}</p>}
      </div>
      {actions && <div className="page-header__actions">{actions}</div>}
    </div>
  );
}

export function ProgressBar({
  value,
  label,
  tone = 'accent',
}: {
  value: number;
  label?: string;
  tone?: 'accent' | 'success' | 'warning';
}) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className={`progress progress--${tone}`}
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="progress__fill" style={{ width: `${v}%` }} />
    </div>
  );
}

export function Chip({ color, children }: { color: string; children: ReactNode }) {
  const s = swatch(color);
  return (
    <span className="chip" style={{ background: s.soft, color: s.ink }}>
      {children}
    </span>
  );
}

export function DeptChips({
  ids,
  departments,
  empty = 'Chưa giao ban',
}: {
  ids: string[];
  departments: Department[];
  empty?: string;
}) {
  const list = ids
    .map((id) => departments.find((d) => d.id === id))
    .filter((d): d is Department => !!d);
  if (list.length === 0) return <span className="muted small">{empty}</span>;
  return (
    <span className="chip-row">
      {list.map((d) => (
        <Chip key={d.id} color={d.color}>
          {d.name.replace(/^Ban /, '')}
        </Chip>
      ))}
    </span>
  );
}

/** Chọn nhiều ban bằng các nút bật/tắt. */
export function DeptPicker({
  value,
  onChange,
  departments,
}: {
  value: string[];
  onChange(ids: string[]): void;
  departments: Department[];
}) {
  if (departments.length === 0) {
    return <p className="muted small">Chưa có ban nào. Thêm ban ở trang Các ban.</p>;
  }
  return (
    <div className="dept-picker" role="group" aria-label="Chọn ban">
      {departments.map((d) => {
        const active = value.includes(d.id);
        const s = swatch(d.color);
        return (
          <button
            key={d.id}
            type="button"
            className="dept-picker__item"
            aria-pressed={active}
            onClick={() => onChange(active ? value.filter((v) => v !== d.id) : [...value, d.id])}
            style={active ? { background: s.soft, color: s.ink, borderColor: s.solid } : undefined}
          >
            <span className="dot" style={{ background: s.solid }} />
            {d.name}
          </button>
        );
      })}
    </div>
  );
}

export function ColorPicker({ value, onChange }: { value: string; onChange(v: string): void }) {
  return (
    <div className="color-picker" role="radiogroup" aria-label="Màu">
      {SWATCHES.map((s) => (
        <button
          key={s.key}
          type="button"
          role="radio"
          aria-checked={value === s.key}
          aria-label={s.label}
          title={s.label}
          className="color-picker__item"
          style={{ background: s.solid }}
          onClick={() => onChange(s.key)}
        />
      ))}
    </div>
  );
}

export function StatusSelect({
  value,
  onChange,
  compact,
}: {
  value: TaskStatus;
  onChange(v: TaskStatus): void;
  compact?: boolean;
}) {
  return (
    <select
      className={`status-select status-select--${value}${compact ? ' status-select--compact' : ''}`}
      value={value}
      onChange={(e) => onChange(e.target.value as TaskStatus)}
      aria-label="Trạng thái"
      onClick={(e) => e.stopPropagation()}
    >
      {(Object.keys(TASK_STATUS_LABEL) as TaskStatus[]).map((s) => (
        <option key={s} value={s}>
          {TASK_STATUS_LABEL[s]}
        </option>
      ))}
    </select>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <p className="empty__title">{title}</p>
      {children && <div className="empty__body">{children}</div>}
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
  full,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  full?: boolean;
}) {
  return (
    <label className={`field${full ? ' field--full' : ''}`}>
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  );
}

export function Stat({
  label,
  value,
  note,
  tone,
}: {
  label: string;
  value: ReactNode;
  note?: ReactNode;
  tone?: 'danger' | 'success';
}) {
  return (
    <div className={`stat${tone ? ` stat--${tone}` : ''}`}>
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
      {note && <span className="stat__note">{note}</span>}
    </div>
  );
}
