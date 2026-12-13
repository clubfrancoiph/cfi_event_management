import { useMemo } from 'react';
import { useData } from './dataContext';
import { subtaskIndex } from './selectors';

/** Bảng đếm việc con dùng chung, chỉ tính lại khi danh sách việc con thay đổi. */
export function useSubtaskIndex() {
  const { subtasks } = useData();
  return useMemo(() => subtaskIndex(subtasks), [subtasks]);
}
