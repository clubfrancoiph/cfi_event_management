import { useState, type DragEvent } from 'react';

/**
 * Kéo thả công việc giữa các cột bằng HTML5 Drag and Drop (không cần thư viện).
 * Trên điện thoại kéo thả không hoạt động; vẫn đổi được qua ô trạng thái hoặc form sửa.
 */

const MIME = 'application/x-cfi-task';

interface Payload {
  id: string;
  from: string;
}

/** Gắn vào phần tử bọc thẻ công việc. `from` là khóa của cột đang chứa thẻ. */
export function taskDragProps(id: string, from: string) {
  return {
    draggable: true,
    onDragStart(e: DragEvent<HTMLElement>) {
      e.dataTransfer.setData(MIME, JSON.stringify({ id, from } satisfies Payload));
      e.dataTransfer.effectAllowed = 'move';
      e.currentTarget.classList.add('is-dragging');
    },
    onDragEnd(e: DragEvent<HTMLElement>) {
      e.currentTarget.classList.remove('is-dragging');
    },
  };
}

/** Biến một cột thành vùng thả. `over` = đang có thẻ kéo phía trên, dùng để tô sáng cột. */
export function useTaskDrop(onDrop: (taskId: string, from: string) => void) {
  const [over, setOver] = useState(false);

  const props = {
    onDragOver(e: DragEvent<HTMLElement>) {
      if (!e.dataTransfer.types.includes(MIME)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (!over) setOver(true);
    },
    onDragLeave(e: DragEvent<HTMLElement>) {
      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
    },
    onDrop(e: DragEvent<HTMLElement>) {
      e.preventDefault();
      setOver(false);
      try {
        const data = JSON.parse(e.dataTransfer.getData(MIME)) as Payload;
        if (data?.id) onDrop(data.id, data.from);
      } catch {
        // Không phải thẻ công việc: bỏ qua.
      }
    },
  };

  return { over, props };
}
