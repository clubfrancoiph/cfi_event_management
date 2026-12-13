import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createBackend, type ChangeEvent } from '@/lib/backend';
import { TABLES, type NewRow, type RowPatch, type TableMap, type TableName } from '@/lib/types';
import { DataContext, type DataContextValue, type DataState } from './dataContext';
import { useToast } from './toastContext';

const EMPTY: DataState = {
  departments: [],
  events: [],
  tasks: [],
  subtasks: [],
  timeline_items: [],
  budget_categories: [],
  budget_items: [],
};

function upsertRow<T extends { id: string }>(list: T[], row: T): T[] {
  const i = list.findIndex((r) => r.id === row.id);
  if (i < 0) return [...list, row];
  const next = list.slice();
  next[i] = row;
  return next;
}

function errorMessage(err: unknown): string {
  if (err && typeof err === 'object' && 'message' in err) return String(err.message);
  return 'Có lỗi không xác định.';
}

/**
 * Giữ toàn bộ dữ liệu của CLB trong bộ nhớ (quy mô nhỏ: vài chục sự kiện, vài trăm việc),
 * nhận thay đổi realtime và cung cấp các thao tác thêm/sửa/xóa cho mọi trang.
 */
export function DataProvider({ children }: { children: ReactNode }) {
  const backend = useMemo(() => createBackend(), []);
  const [data, setData] = useState<DataState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();
  const loadingRef = useRef<Promise<void> | null>(null);
  const dataRef = useRef(data);
  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  const reload = useCallback(async () => {
    if (loadingRef.current) return loadingRef.current;
    const run = (async () => {
      try {
        const lists = await Promise.all(TABLES.map((t) => backend.list(t)));
        const next = { ...EMPTY } as Record<TableName, unknown[]>;
        TABLES.forEach((t, i) => (next[t] = lists[i]));
        setData(next as DataState);
        setError(null);
      } catch (err) {
        setError(errorMessage(err));
      } finally {
        setLoading(false);
        loadingRef.current = null;
      }
    })();
    loadingRef.current = run;
    return run;
  }, [backend]);

  useEffect(() => {
    void reload();
    const unsubscribe = backend.subscribe((change: ChangeEvent) => {
      if (change.kind === 'reload') {
        void reload();
        return;
      }
      setData((prev) => {
        const list = prev[change.table] as { id: string }[];
        const nextList =
          change.kind === 'delete'
            ? list.filter((r) => r.id !== change.id)
            : upsertRow(list, change.row as { id: string });
        return { ...prev, [change.table]: nextList };
      });
    });
    return unsubscribe;
  }, [backend, reload]);

  const applyUpserts = useCallback(<T extends TableName>(table: T, rows: TableMap[T][]) => {
    setData((prev) => {
      let list = prev[table] as TableMap[T][];
      for (const row of rows) list = upsertRow(list, row);
      return { ...prev, [table]: list };
    });
  }, []);

  const createMany = useCallback(
    async <T extends TableName>(table: T, rows: NewRow<T>[]) => {
      if (rows.length === 0) return [];
      try {
        const created = await backend.insert(table, rows);
        applyUpserts(table, created);
        return created;
      } catch (err) {
        toast.show(`Không lưu được: ${errorMessage(err)}`, 'error');
        return [];
      }
    },
    [backend, applyUpserts, toast],
  );

  const create = useCallback(
    async <T extends TableName>(table: T, row: NewRow<T>) => {
      const [created] = await createMany(table, [row]);
      return created ?? null;
    },
    [createMany],
  );

  const update = useCallback(
    async <T extends TableName>(table: T, id: string, patch: RowPatch<T>) => {
      // Cập nhật lạc quan để giao diện phản hồi ngay, rồi thay bằng bản từ server.
      const previous = (dataRef.current[table] as TableMap[T][]).find((r) => r.id === id);
      if (previous) applyUpserts(table, [{ ...previous, ...patch } as TableMap[T]]);
      try {
        const saved = await backend.update(table, id, patch);
        applyUpserts(table, [saved]);
      } catch (err) {
        if (previous) applyUpserts(table, [previous]);
        toast.show(`Không lưu được thay đổi: ${errorMessage(err)}`, 'error');
      }
    },
    [backend, applyUpserts, toast],
  );

  const remove = useCallback(
    async (table: TableName, id: string) => {
      try {
        await backend.remove(table, id);
        setData((prev) => {
          const next = {
            ...prev,
            [table]: (prev[table] as { id: string }[]).filter((r) => r.id !== id),
          };
          // Xóa dòng con giống ON DELETE CASCADE để giao diện khớp ngay.
          if (table === 'events') {
            const taskIds = new Set(next.tasks.filter((t) => t.event_id === id).map((t) => t.id));
            next.subtasks = next.subtasks.filter((s) => !taskIds.has(s.task_id));
            next.tasks = next.tasks.filter((t) => t.event_id !== id);
            next.timeline_items = next.timeline_items.filter((t) => t.event_id !== id);
            next.budget_categories = next.budget_categories.filter((c) => c.event_id !== id);
            next.budget_items = next.budget_items.filter((b) => b.event_id !== id);
          }
          if (table === 'tasks') {
            next.subtasks = next.subtasks.filter((s) => s.task_id !== id);
          }
          if (table === 'budget_categories') {
            next.budget_items = next.budget_items.filter((b) => b.category_id !== id);
          }
          if (table === 'departments') {
            next.tasks = next.tasks.map((t) =>
              t.department_ids.includes(id)
                ? { ...t, department_ids: t.department_ids.filter((d) => d !== id) }
                : t,
            );
          }
          return next as DataState;
        });
      } catch (err) {
        toast.show(`Không xóa được: ${errorMessage(err)}`, 'error');
      }
    },
    [backend, toast],
  );

  const value: DataContextValue = useMemo(
    () => ({
      ...data,
      mode: backend.mode,
      loading,
      error,
      create,
      createMany,
      update,
      remove,
      reload,
    }),
    [data, backend.mode, loading, error, create, createMany, update, remove, reload],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
