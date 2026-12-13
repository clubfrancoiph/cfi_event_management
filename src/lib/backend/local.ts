import type { NewRow, RowPatch, TableMap, TableName } from '../types';
import { buildDemoData } from './demoData';
import { ROW_DEFAULTS } from './defaults';
import type { Backend, ChangeEvent } from './types';

const STORAGE_KEY = 'cfi.demo.v2';

type Store = { [K in TableName]: TableMap[K][] };

function emptyStore(): Store {
  return {
    departments: [],
    events: [],
    tasks: [],
    subtasks: [],
    timeline_items: [],
    budget_categories: [],
    budget_items: [],
  };
}

function load(): Store {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...emptyStore(), ...(JSON.parse(raw) as Partial<Store>) };
  } catch {
    // Dữ liệu hỏng hoặc trình duyệt chặn localStorage: dùng bộ demo mới.
  }
  const seeded = buildDemoData();
  save(seeded);
  return seeded;
}

function save(store: Store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Bỏ qua: chế độ demo vẫn chạy được trong bộ nhớ.
  }
}

export function resetDemoData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // bỏ qua
  }
}

export function createLocalBackend(): Backend {
  let store = load();
  const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('cfi-demo') : null;

  const getRows = <T extends TableName>(table: T) => store[table] as unknown as TableMap[T][];
  const setRows = <T extends TableName>(table: T, list: TableMap[T][]) => {
    (store as Record<TableName, unknown[]>)[table] = list;
  };

  const commit = () => {
    save(store);
    channel?.postMessage('changed');
  };

  /** Xóa các dòng con giống ON DELETE CASCADE của Postgres. */
  const cascade = (table: TableName, id: string) => {
    if (table === 'events') {
      const taskIds = new Set(store.tasks.filter((t) => t.event_id === id).map((t) => t.id));
      store.subtasks = store.subtasks.filter((s) => !taskIds.has(s.task_id));
      store.tasks = store.tasks.filter((t) => t.event_id !== id);
      store.timeline_items = store.timeline_items.filter((t) => t.event_id !== id);
      store.budget_categories = store.budget_categories.filter((c) => c.event_id !== id);
      store.budget_items = store.budget_items.filter((b) => b.event_id !== id);
    }
    if (table === 'tasks') {
      store.subtasks = store.subtasks.filter((s) => s.task_id !== id);
    }
    if (table === 'budget_categories') {
      store.budget_items = store.budget_items.filter((b) => b.category_id !== id);
    }
    if (table === 'departments') {
      store.tasks = store.tasks.map((t) =>
        t.department_ids.includes(id)
          ? { ...t, department_ids: t.department_ids.filter((d) => d !== id) }
          : t,
      );
    }
  };

  return {
    mode: 'local',

    async list<T extends TableName>(table: T) {
      return [...getRows(table)];
    },

    async insert<T extends TableName>(table: T, rows: NewRow<T>[]) {
      const now = new Date().toISOString();
      const created = rows.map(
        (row) =>
          ({
            ...ROW_DEFAULTS[table],
            ...row,
            id: row.id ?? crypto.randomUUID(),
            created_at: now,
            updated_at: now,
          }) as unknown as TableMap[T],
      );
      setRows(table, [...getRows(table), ...created]);
      commit();
      return created;
    },

    async update<T extends TableName>(table: T, id: string, patch: RowPatch<T>) {
      const list = getRows(table);
      const index = list.findIndex((r) => r.id === id);
      if (index < 0) throw new Error('Không tìm thấy dữ liệu cần sửa.');
      const next = {
        ...list[index],
        ...patch,
        updated_at: new Date().toISOString(),
      } as TableMap[T];
      list[index] = next;
      commit();
      return next;
    },

    async remove(table, id) {
      setRows(
        table,
        getRows(table).filter((r) => r.id !== id),
      );
      cascade(table, id);
      commit();
    },

    subscribe(onChange: (change: ChangeEvent) => void) {
      if (!channel) return () => {};
      const handler = () => {
        store = load();
        onChange({ kind: 'reload' });
      };
      channel.addEventListener('message', handler);
      return () => channel.removeEventListener('message', handler);
    },
  };
}
