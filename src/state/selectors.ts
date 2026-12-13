import { today } from '@/lib/date';
import type { BudgetItem, ClubEvent, Department, Subtask, Task } from '@/lib/types';

export function sortEvents(events: ClubEvent[]): ClubEvent[] {
  return [...events].sort(
    (a, b) => a.start_date.localeCompare(b.start_date) || a.name.localeCompare(b.name, 'vi'),
  );
}

export function sortDepartments(departments: Department[]): Department[] {
  return [...departments].sort(
    (a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, 'vi'),
  );
}

const STATUS_ORDER = { doing: 0, todo: 1, done: 2 } as const;
const PRIORITY_ORDER = { high: 0, normal: 1, low: 2 } as const;

/** Việc chưa xong lên trước, rồi theo hạn gần nhất, rồi độ gấp. */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const doneA = a.status === 'done' ? 1 : 0;
    const doneB = b.status === 'done' ? 1 : 0;
    if (doneA !== doneB) return doneA - doneB;
    const dueA = a.due_date ?? '9999-12-31';
    const dueB = b.due_date ?? '9999-12-31';
    if (dueA !== dueB) return dueA.localeCompare(dueB);
    if (a.priority !== b.priority) return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
    if (a.status !== b.status) return STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    return a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at);
  });
}

export function isOverdue(task: Task, ref = today()): boolean {
  return task.status !== 'done' && !!task.due_date && task.due_date < ref;
}

export interface TaskStats {
  total: number;
  done: number;
  doing: number;
  todo: number;
  overdue: number;
}

export function taskStats(tasks: Task[], ref = today()): TaskStats {
  const s: TaskStats = { total: tasks.length, done: 0, doing: 0, todo: 0, overdue: 0 };
  for (const t of tasks) {
    s[t.status] += 1;
    if (isOverdue(t, ref)) s.overdue += 1;
  }
  return s;
}

export interface DeptStats extends TaskStats {
  department: Department;
}

/** Thống kê theo ban. Một việc giao nhiều ban được tính cho từng ban. */
export function statsByDepartment(tasks: Task[], departments: Department[]): DeptStats[] {
  return sortDepartments(departments).map((department) => ({
    department,
    ...taskStats(tasks.filter((t) => t.department_ids.includes(department.id))),
  }));
}

export function itemAmount(item: BudgetItem): number {
  return (Number(item.quantity) || 0) * (Number(item.unit_price) || 0);
}

export interface BudgetSummary {
  total: number;
  bought: number;
  disbursed: number;
  advanced: number;
  itemCount: number;
  boughtCount: number;
}

export function budgetSummary(items: BudgetItem[]): BudgetSummary {
  const s: BudgetSummary = {
    total: 0,
    bought: 0,
    disbursed: 0,
    advanced: 0,
    itemCount: items.length,
    boughtCount: 0,
  };
  for (const item of items) {
    const amount = itemAmount(item);
    s.total += amount;
    if (item.purchase_status === 'bought') {
      s.bought += amount;
      s.boughtCount += 1;
    }
    if (item.disbursement_status === 'disbursed') s.disbursed += amount;
    if (item.disbursement_status === 'advanced') s.advanced += amount;
  }
  return s;
}

export interface SubtaskCount {
  done: number;
  total: number;
}

/** Đếm việc con theo từng công việc: task_id -> { done, total }. */
export function subtaskIndex(subtasks: Subtask[]): Map<string, SubtaskCount> {
  const map = new Map<string, SubtaskCount>();
  for (const s of subtasks) {
    const c = map.get(s.task_id) ?? { done: 0, total: 0 };
    c.total += 1;
    if (s.done) c.done += 1;
    map.set(s.task_id, c);
  }
  return map;
}

/**
 * Phần trăm tiến độ của một công việc theo việc con. Việc đã xong luôn là 100.
 * Trả về null khi chưa chia việc con (không đoán tiến độ).
 */
export function taskProgress(task: Task, count?: SubtaskCount): number | null {
  if (task.status === 'done') return 100;
  if (count && count.total > 0) return Math.round((count.done / count.total) * 100);
  return null;
}
