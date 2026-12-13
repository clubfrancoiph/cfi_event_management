import type { ReactNode } from 'react';
import { useTaskDrop } from '@/lib/dnd';

interface Props {
  title: ReactNode;
  count?: ReactNode;
  /** Màu viền trên của cột (CSS color). */
  accent?: string;
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  empty?: boolean;
  onDropTask(taskId: string, from: string): void;
}

/** Một cột của bảng, nhận thẻ công việc thả vào. */
export function BoardColumn({
  title,
  count,
  accent,
  header,
  footer,
  children,
  empty,
  onDropTask,
}: Props) {
  const { over, props } = useTaskDrop(onDropTask);
  return (
    <section className={`board__col${over ? ' is-over' : ''}`} {...props}>
      <header className="board__head" style={accent ? { borderTopColor: accent } : undefined}>
        <div className="board__title">
          <h3>{title}</h3>
          {count !== undefined && <span className="small muted">{count}</span>}
        </div>
        {header}
      </header>
      <div className="board__cards">
        {children}
        {empty && <p className="board__empty muted small">Kéo thẻ vào đây</p>}
      </div>
      {footer}
    </section>
  );
}
