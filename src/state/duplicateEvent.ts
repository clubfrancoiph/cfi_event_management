import { addDays, daysBetween } from '@/lib/date';
import type { ClubEvent, NewRow } from '@/lib/types';
import type { DataState } from './dataContext';

export interface DuplicateOptions {
  name: string;
  startDate: string;
  tasks: boolean;
  timeline: boolean;
  budget: boolean;
}

export interface EventCopy {
  event: NewRow<'events'>;
  tasks: NewRow<'tasks'>[];
  subtasks: NewRow<'subtasks'>[];
  timeline: NewRow<'timeline_items'>[];
  categories: NewRow<'budget_categories'>[];
  items: NewRow<'budget_items'>[];
}

/**
 * Tạo bản sao của một sự kiện để dùng lại cho lần tổ chức sau.
 * - Mọi ngày (sự kiện, công việc, timeline, ngày mua dự kiến) dời cùng một khoảng.
 * - Trạng thái được đặt lại: việc "Chưa làm", việc con chưa tick, đồ "Chưa mua", "Chưa giải ngân".
 * - id mới sinh sẵn ở client để giữ đúng quan hệ cha con khi chèn.
 */
export function buildEventCopy(
  source: ClubEvent,
  data: DataState,
  options: DuplicateOptions,
): EventCopy {
  const offset = daysBetween(source.start_date, options.startDate);
  const shift = (d: string | null) => (d ? addDays(d, offset) : null);
  const eventId = crypto.randomUUID();

  const copy: EventCopy = {
    event: {
      id: eventId,
      name: options.name.trim(),
      description: source.description,
      location: source.location,
      start_date: options.startDate,
      end_date: addDays(source.end_date, offset),
      status: 'planning',
      color: source.color,
    },
    tasks: [],
    subtasks: [],
    timeline: [],
    categories: [],
    items: [],
  };

  if (options.tasks) {
    const taskIds = new Map<string, string>();
    for (const t of data.tasks.filter((x) => x.event_id === source.id)) {
      const id = crypto.randomUUID();
      taskIds.set(t.id, id);
      copy.tasks.push({
        id,
        event_id: eventId,
        title: t.title,
        description: t.description,
        department_ids: t.department_ids,
        assignee: t.assignee,
        start_date: shift(t.start_date),
        due_date: shift(t.due_date),
        status: 'todo',
        priority: t.priority,
        sort_order: t.sort_order,
      });
    }
    for (const s of data.subtasks) {
      const taskId = taskIds.get(s.task_id);
      if (taskId) {
        copy.subtasks.push({
          task_id: taskId,
          title: s.title,
          done: false,
          sort_order: s.sort_order,
        });
      }
    }
  }

  if (options.timeline) {
    for (const i of data.timeline_items.filter((x) => x.event_id === source.id)) {
      copy.timeline.push({
        event_id: eventId,
        item_date: shift(i.item_date),
        start_time: i.start_time,
        end_time: i.end_time,
        content: i.content,
        note: i.note,
        sort_order: i.sort_order,
      });
    }
  }

  if (options.budget) {
    const catIds = new Map<string, string>();
    for (const c of data.budget_categories.filter((x) => x.event_id === source.id)) {
      const id = crypto.randomUUID();
      catIds.set(c.id, id);
      copy.categories.push({ id, event_id: eventId, name: c.name, sort_order: c.sort_order });
    }
    for (const b of data.budget_items.filter((x) => x.event_id === source.id)) {
      const categoryId = catIds.get(b.category_id);
      if (!categoryId) continue;
      copy.items.push({
        event_id: eventId,
        category_id: categoryId,
        name: b.name,
        quantity: b.quantity,
        unit: b.unit,
        unit_price: b.unit_price,
        buyer: b.buyer,
        planned_date: shift(b.planned_date),
        purchase_status: 'not_bought',
        disbursement_status: 'pending',
        note: b.note,
        sort_order: b.sort_order,
      });
    }
  }

  return copy;
}
