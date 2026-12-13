/** Kiểu dữ liệu khớp với schema trong supabase/migrations. */

export type ISODate = string; // 'YYYY-MM-DD'
export type TimeOfDay = string; // 'HH:MM' hoặc 'HH:MM:SS'

export type EventStatus = 'planning' | 'preparing' | 'done' | 'cancelled';
export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'low' | 'normal' | 'high';
export type PurchaseStatus = 'not_bought' | 'buying' | 'bought';
export type DisbursementStatus = 'pending' | 'advanced' | 'disbursed';

interface Row {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface Department extends Row {
  name: string;
  description: string;
  lead: string;
  color: string;
  sort_order: number;
}

export interface ClubEvent extends Row {
  name: string;
  description: string;
  location: string;
  start_date: ISODate;
  end_date: ISODate;
  status: EventStatus;
  color: string;
}

export interface Task extends Row {
  event_id: string | null;
  title: string;
  description: string;
  department_ids: string[];
  assignee: string;
  start_date: ISODate | null;
  due_date: ISODate | null;
  status: TaskStatus;
  priority: TaskPriority;
  sort_order: number;
}

export interface Subtask extends Row {
  task_id: string;
  title: string;
  done: boolean;
  sort_order: number;
}

export interface TimelineItem extends Row {
  event_id: string;
  item_date: ISODate | null;
  start_time: TimeOfDay | null;
  end_time: TimeOfDay | null;
  content: string;
  note: string;
  sort_order: number;
}

export interface BudgetCategory extends Row {
  event_id: string;
  name: string;
  sort_order: number;
}

export interface BudgetItem extends Row {
  event_id: string;
  category_id: string;
  name: string;
  quantity: number;
  unit: string;
  unit_price: number;
  buyer: string;
  planned_date: ISODate | null;
  purchase_status: PurchaseStatus;
  disbursement_status: DisbursementStatus;
  note: string;
  sort_order: number;
}

export interface TableMap {
  departments: Department;
  events: ClubEvent;
  tasks: Task;
  subtasks: Subtask;
  timeline_items: TimelineItem;
  budget_categories: BudgetCategory;
  budget_items: BudgetItem;
}

export type TableName = keyof TableMap;

export const TABLES: TableName[] = [
  'departments',
  'events',
  'tasks',
  'subtasks',
  'timeline_items',
  'budget_categories',
  'budget_items',
];

/**
 * Dữ liệu khi tạo mới: không cần mốc thời gian. id không bắt buộc; truyền id tự sinh
 * (crypto.randomUUID) khi cần tham chiếu ngay tới dòng mới, ví dụ lúc nhân bản sự kiện.
 */
export type NewRow<T extends TableName> = Partial<Omit<TableMap[T], 'created_at' | 'updated_at'>>;
export type RowPatch<T extends TableName> = Partial<Omit<TableMap[T], 'id' | 'created_at'>>;
