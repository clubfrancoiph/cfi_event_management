import type { TableMap, TableName } from '../types';

type Defaults = {
  [K in TableName]: Omit<TableMap[K], 'id' | 'created_at' | 'updated_at'>;
};

/** Giá trị mặc định giống DEFAULT trong SQL, dùng cho chế độ demo. */
export const ROW_DEFAULTS: Defaults = {
  departments: { name: '', description: '', lead: '', color: 'rose', sort_order: 0 },
  events: {
    name: '',
    description: '',
    location: '',
    start_date: '',
    end_date: '',
    status: 'planning',
    color: 'blue',
  },
  tasks: {
    event_id: null,
    title: '',
    description: '',
    department_ids: [],
    assignee: '',
    start_date: null,
    due_date: null,
    status: 'todo',
    priority: 'normal',
    sort_order: 0,
  },
  subtasks: { task_id: '', title: '', done: false, sort_order: 0 },
  timeline_items: {
    event_id: '',
    item_date: null,
    start_time: null,
    end_time: null,
    content: '',
    note: '',
    sort_order: 0,
  },
  budget_categories: { event_id: '', name: '', sort_order: 0 },
  budget_items: {
    event_id: '',
    category_id: '',
    name: '',
    quantity: 1,
    unit: '',
    unit_price: 0,
    buyer: '',
    planned_date: null,
    purchase_status: 'not_bought',
    disbursement_status: 'pending',
    note: '',
    sort_order: 0,
  },
};
