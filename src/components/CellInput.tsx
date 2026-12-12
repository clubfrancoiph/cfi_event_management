import { useRef, useState, type InputHTMLAttributes } from 'react';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> & {
  value: string;
  /** Gọi khi rời ô (hoặc Enter) và giá trị đã thay đổi. */
  onCommit(value: string): void;
  multiline?: boolean;
};

/**
 * Ô nhập trong bảng: chỉ lưu khi rời ô để không gửi lên server mỗi lần gõ phím.
 * Khi không được chọn, ô luôn hiển thị giá trị mới nhất (kể cả từ máy khác).
 */
export function CellInput({ value, onCommit, multiline, className, ...rest }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const cancelled = useRef(false);
  const shown = draft ?? value;

  const commit = () => {
    if (!cancelled.current && draft !== null && draft !== value) onCommit(draft);
    cancelled.current = false;
    setDraft(null);
  };

  if (multiline) {
    return (
      <textarea
        className={`cell-input cell-input--multi ${className ?? ''}`}
        value={shown}
        rows={1}
        onFocus={() => setDraft(value)}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        aria-label={rest['aria-label']}
        placeholder={rest.placeholder}
      />
    );
  }

  return (
    <input
      {...rest}
      className={`cell-input ${className ?? ''}`}
      value={shown}
      onFocus={() => setDraft(value)}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
        if (e.key === 'Escape') {
          cancelled.current = true;
          (e.target as HTMLInputElement).blur();
        }
      }}
    />
  );
}
