import { addDays, today } from '../date';
import type { TableMap, TableName } from '../types';
import { ROW_DEFAULTS } from './defaults';

type Store = { [K in TableName]: TableMap[K][] };

/** Bộ dữ liệu mẫu cho chế độ demo, tính theo ngày hôm nay để luôn có việc "tuần này". */
export function buildDemoData(): Store {
  const now = new Date().toISOString();
  const t = today();
  const year = Number(t.slice(0, 4));
  const id = () => crypto.randomUUID();
  const meta = () => ({ id: id(), created_at: now, updated_at: now });

  const dept = (name: string, description: string, color: string, sort_order: number) => ({
    ...ROW_DEFAULTS.departments,
    ...meta(),
    name,
    description,
    color,
    sort_order,
  });
  const departments = [
    dept('Ban Chủ nhiệm', 'Điều phối chung, duyệt kế hoạch', 'rose', 1),
    dept('Ban Nội dung', 'Kịch bản, chương trình, học thuật', 'blue', 2),
    dept('Ban Truyền thông', 'Bài đăng, thiết kế, chụp ảnh', 'violet', 3),
    dept('Ban Hậu cần', 'Địa điểm, đồ dùng, âm thanh ánh sáng', 'amber', 4),
    dept('Ban Đối ngoại', 'Liên hệ đối tác, nhà tài trợ, khách mời', 'green', 5),
    dept('Ban Tài chính', 'Thu chi, dự trù, giải ngân', 'teal', 6),
  ];
  const [bcn, nd, tt, hc, dn, tc] = departments.map((d) => d.id);

  const ev = (
    name: string,
    start: string,
    end: string,
    status: TableMap['events']['status'],
    color: string,
    location: string,
    description: string,
  ) => ({
    ...ROW_DEFAULTS.events,
    ...meta(),
    name,
    start_date: start,
    end_date: end,
    status,
    color,
    location,
    description,
  });

  const noel = ev(
    'Soirée de Noël',
    addDays(t, 12),
    addDays(t, 12),
    'preparing',
    'rose',
    'Hội trường C2',
    'Đêm Giáng sinh của CLB: văn nghệ, trò chơi, bốc thăm quà.',
  );
  const recruit = ev(
    'Tuyển thành viên kỳ 2',
    addDays(t, 4),
    addDays(t, 24),
    'planning',
    'green',
    'Online và sảnh D3',
    'Đợt tuyển thành viên mới: đơn online, phỏng vấn, buổi làm quen.',
  );
  const francophonie = ev(
    'Journée de la Francophonie',
    `${year + 1}-03-20`,
    `${year + 1}-03-21`,
    'planning',
    'blue',
    'Thư viện Tạ Quang Bửu',
    'Ngày hội Pháp ngữ: triển lãm, thi hùng biện, ẩm thực.',
  );
  const cafe = ev(
    'Café-débat tháng 11',
    addDays(t, -30),
    addDays(t, -30),
    'done',
    'amber',
    'Quán cà phê gần cổng Parabol',
    'Buổi trò chuyện bằng tiếng Pháp chủ đề "Sinh viên và mạng xã hội".',
  );
  const events = [noel, recruit, francophonie, cafe];

  const task = (
    event_id: string | null,
    title: string,
    department_ids: string[],
    dueOffset: number | null,
    status: TableMap['tasks']['status'],
    priority: TableMap['tasks']['priority'] = 'normal',
    assignee = '',
  ) => ({
    ...ROW_DEFAULTS.tasks,
    ...meta(),
    event_id,
    title,
    department_ids,
    due_date: dueOffset === null ? null : addDays(t, dueOffset),
    status,
    priority,
    assignee,
  });

  const tasks = [
    task(noel.id, 'Chốt kịch bản chương trình', [nd, bcn], 1, 'doing', 'high', 'Minh Anh'),
    task(noel.id, 'Đặt hội trường và xin giấy phép', [hc, bcn], -1, 'todo', 'high', 'Quang'),
    task(noel.id, 'Thiết kế poster và bộ nhận diện', [tt], 2, 'doing', 'normal', 'Thảo'),
    task(noel.id, 'Đăng bài mở đăng ký tham dự', [tt], 4, 'todo'),
    task(noel.id, 'Liên hệ nhà tài trợ quà tặng', [dn, tc], 5, 'todo', 'normal', 'Hà'),
    task(noel.id, 'Mua đồ trang trí', [hc, tc], 8, 'todo'),
    task(noel.id, 'Tập văn nghệ', [nd], 9, 'todo'),
    task(noel.id, 'Lên danh sách khách mời', [dn], -3, 'done'),
    task(recruit.id, 'Soạn form đăng ký', [nd, tt], 0, 'done', 'normal', 'Linh'),
    task(recruit.id, 'Đăng bài tuyển thành viên', [tt], 4, 'todo', 'high'),
    task(recruit.id, 'Lập bộ câu hỏi phỏng vấn', [nd, bcn], 10, 'todo'),
    task(recruit.id, 'Xếp lịch phỏng vấn', [bcn], 15, 'todo'),
    task(francophonie.id, 'Viết đề án gửi Viện Ngoại ngữ', [bcn, nd], 40, 'todo'),
    task(francophonie.id, 'Tìm đối tác từ Institut français', [dn], 50, 'todo'),
    task(cafe.id, 'Tổng kết và gửi ảnh', [tt], -25, 'done'),
    task(null, 'Họp Ban Chủ nhiệm định kỳ', [bcn], 3, 'todo', 'normal'),
    task(null, 'Cập nhật quỹ CLB tháng này', [tc], 6, 'doing'),
  ];

  // Số ngày làm trước hạn chót, để timeline công việc có thanh dài ngắn khác nhau.
  const durations: Record<string, number> = {
    'Chốt kịch bản chương trình': 6,
    'Đặt hội trường và xin giấy phép': 5,
    'Thiết kế poster và bộ nhận diện': 5,
    'Đăng bài mở đăng ký tham dự': 2,
    'Liên hệ nhà tài trợ quà tặng': 8,
    'Mua đồ trang trí': 3,
    'Tập văn nghệ': 7,
    'Lên danh sách khách mời': 4,
    'Soạn form đăng ký': 3,
    'Đăng bài tuyển thành viên': 2,
    'Lập bộ câu hỏi phỏng vấn': 5,
    'Xếp lịch phỏng vấn': 3,
  };
  for (const x of tasks) {
    const d = durations[x.title];
    if (d && x.due_date) x.start_date = addDays(x.due_date, -d);
  }

  const checklists: Record<string, [string, boolean][]> = {
    'Chốt kịch bản chương trình': [
      ['Khung chương trình', true],
      ['Lời dẫn MC tiếng Việt', true],
      ['Lời dẫn MC tiếng Pháp', true],
      ['Kịch bản trò chơi', false],
      ['Duyệt với Ban Chủ nhiệm', false],
    ],
    'Thiết kế poster và bộ nhận diện': [
      ['Moodboard', true],
      ['Poster chính', true],
      ['Ảnh bìa sự kiện', false],
      ['Backdrop sân khấu', false],
    ],
    'Đặt hội trường và xin giấy phép': [
      ['Gửi đơn mượn hội trường', true],
      ['Xin xác nhận của Đoàn trường', false],
      ['Đặt cọc âm thanh', false],
    ],
    'Liên hệ nhà tài trợ quà tặng': [
      ['Lập danh sách nhà tài trợ', true],
      ['Gửi thư mời tài trợ', false],
      ['Gọi điện xác nhận', false],
    ],
    'Tập văn nghệ': [
      ['Chọn tiết mục', true],
      ['Buổi tập 1', false],
      ['Buổi tập 2', false],
      ['Tổng duyệt', false],
    ],
    'Lên danh sách khách mời': [
      ['Thầy cô Viện Ngoại ngữ', true],
      ['Cựu thành viên', true],
    ],
    'Soạn form đăng ký': [
      ['Câu hỏi thông tin', true],
      ['Câu hỏi động lực', true],
      ['Thử form', true],
    ],
  };
  const subtasks = tasks.flatMap((x) =>
    (checklists[x.title] ?? []).map(([title, done], i) => ({
      ...ROW_DEFAULTS.subtasks,
      ...meta(),
      task_id: x.id,
      title,
      done,
      sort_order: i + 1,
    })),
  );

  const tl = (
    event_id: string,
    item_date: string,
    start_time: string,
    end_time: string,
    content: string,
    note: string,
    sort_order: number,
  ) => ({
    ...ROW_DEFAULTS.timeline_items,
    ...meta(),
    event_id,
    item_date,
    start_time,
    end_time,
    content,
    note,
    sort_order,
  });
  const noelDay = noel.start_date;
  const timeline_items = [
    tl(
      noel.id,
      noelDay,
      '17:00',
      '18:00',
      'Setup hội trường, test âm thanh',
      'Ban Hậu cần có mặt từ 16:30',
      1,
    ),
    tl(noel.id, noelDay, '18:00', '18:30', 'Đón khách, check-in', 'Phát số bốc thăm', 2),
    tl(
      noel.id,
      noelDay,
      '18:30',
      '18:45',
      'Khai mạc, giới thiệu CLB',
      'MC song ngữ Việt - Pháp',
      3,
    ),
    tl(noel.id, noelDay, '18:45', '19:45', 'Văn nghệ và trò chơi', '', 4),
    tl(noel.id, noelDay, '19:45', '20:15', 'Bốc thăm quà, chụp ảnh chung', '', 5),
    tl(noel.id, noelDay, '20:15', '21:00', 'Dọn dẹp', 'Trả phòng trước 21:00', 6),
  ];

  const cat = (event_id: string, name: string, sort_order: number) => ({
    ...ROW_DEFAULTS.budget_categories,
    ...meta(),
    event_id,
    name,
    sort_order,
  });
  const decor = cat(noel.id, 'Trang trí', 1);
  const food = cat(noel.id, 'Ăn uống', 2);
  const gifts = cat(noel.id, 'Quà tặng', 3);
  const budget_categories = [decor, food, gifts];

  const item = (
    category: { id: string; event_id: string },
    name: string,
    quantity: number,
    unit: string,
    unit_price: number,
    buyer: string,
    dateOffset: number,
    purchase_status: TableMap['budget_items']['purchase_status'],
    disbursement_status: TableMap['budget_items']['disbursement_status'],
    sort_order: number,
  ) => ({
    ...ROW_DEFAULTS.budget_items,
    ...meta(),
    event_id: category.event_id,
    category_id: category.id,
    name,
    quantity,
    unit,
    unit_price,
    buyer,
    planned_date: addDays(t, dateOffset),
    purchase_status,
    disbursement_status,
    sort_order,
  });
  const budget_items = [
    item(decor, 'Cây thông nhỏ', 2, 'cây', 180000, 'Quang', 6, 'not_bought', 'pending', 1),
    item(decor, 'Dây đèn LED', 6, 'cuộn', 35000, 'Quang', 6, 'bought', 'advanced', 2),
    item(decor, 'Bóng bay, ruy băng', 1, 'bộ', 120000, 'Thảo', 8, 'not_bought', 'pending', 3),
    item(food, 'Bánh bûche de Noël', 3, 'cái', 250000, 'Hà', 11, 'not_bought', 'pending', 1),
    item(food, 'Nước ngọt', 4, 'thùng', 165000, 'Hà', 11, 'not_bought', 'pending', 2),
    item(gifts, 'Quà bốc thăm', 15, 'phần', 50000, 'Minh Anh', 7, 'buying', 'advanced', 1),
  ];

  return { departments, events, tasks, subtasks, timeline_items, budget_categories, budget_items };
}
