import { createContext, useContext } from 'react';
import type { NewRow, Task } from '@/lib/types';

export interface TaskEditor {
  openTask(task: Task): void;
  newTask(defaults?: NewRow<'tasks'>): void;
}

export const TaskEditorContext = createContext<TaskEditor>({
  openTask: () => {},
  newTask: () => {},
});

/** Mở hộp thoại thêm/sửa công việc từ bất kỳ trang nào. */
export function useTaskEditor() {
  return useContext(TaskEditorContext);
}
