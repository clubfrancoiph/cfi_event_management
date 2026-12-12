import { useMemo, useState, type ReactNode } from 'react';
import { TaskFormModal } from '@/components/TaskFormModal';
import type { NewRow, Task } from '@/lib/types';
import { TaskEditorContext } from './taskEditorContext';

type EditorState = { task?: Task; defaults?: NewRow<'tasks'>; key: number } | null;

export function TaskEditorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EditorState>(null);

  const value = useMemo(
    () => ({
      openTask: (task: Task) => setState({ task, key: Date.now() }),
      newTask: (defaults?: NewRow<'tasks'>) => setState({ defaults, key: Date.now() }),
    }),
    [],
  );

  return (
    <TaskEditorContext.Provider value={value}>
      {children}
      {state && (
        <TaskFormModal
          key={state.key}
          task={state.task}
          defaults={state.defaults}
          onClose={() => setState(null)}
        />
      )}
    </TaskEditorContext.Provider>
  );
}
