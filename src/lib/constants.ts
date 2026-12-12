import type {
  DisbursementStatus,
  EventStatus,
  PurchaseStatus,
  TaskPriority,
  TaskStatus,
} from './types';

export const EVENT_STATUS_LABEL: Record<EventStatus, string> = {
  planning: 'Lên ý tưởng',
  preparing: 'Đang chuẩn bị',
  done: 'Đã diễn ra',
  cancelled: 'Đã hủy',
};

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'Chưa làm',
  doing: 'Đang làm',
  done: 'Xong',
};

export const TASK_PRIORITY_LABEL: Record<TaskPriority, string> = {
  low: 'Thấp',
  normal: 'Bình thường',
  high: 'Gấp',
};

export const PURCHASE_STATUS_LABEL: Record<PurchaseStatus, string> = {
  not_bought: 'Chưa mua',
  buying: 'Đang mua',
  bought: 'Đã mua',
};

export const DISBURSEMENT_STATUS_LABEL: Record<DisbursementStatus, string> = {
  pending: 'Chưa giải ngân',
  advanced: 'Đã tạm ứng',
  disbursed: 'Đã giải ngân',
};

/**
 * Bảng màu dùng cho ban và sự kiện. Mỗi màu có:
 * - soft: nền nhạt cho nhãn
 * - ink: chữ đậm trên nền soft (tương phản >= 4.5:1, xem scripts/check-contrast.mjs)
 * - solid: màu thanh trên lịch năm, đi với chữ trắng (>= 4.5:1)
 */
export interface Swatch {
  key: string;
  label: string;
  soft: string;
  ink: string;
  solid: string;
}

export const SWATCHES: Swatch[] = [
  { key: 'rose', label: 'Hồng', soft: '#fbe1e6', ink: '#7a1f35', solid: '#a8334f' },
  { key: 'peach', label: 'Đào', soft: '#fde5d6', ink: '#7a3410', solid: '#a4471a' },
  { key: 'amber', label: 'Vàng', soft: '#fbefc8', ink: '#6b4a00', solid: '#8a5d00' },
  { key: 'green', label: 'Lá', soft: '#dcf1dc', ink: '#1f5a2a', solid: '#2f7a3d' },
  { key: 'teal', label: 'Ngọc', soft: '#d5f0ec', ink: '#0f5650', solid: '#17736b' },
  { key: 'blue', label: 'Xanh', soft: '#dde8fb', ink: '#1d4380', solid: '#2b5cab' },
  { key: 'violet', label: 'Tím', soft: '#e9e1fb', ink: '#4b2a8a', solid: '#6340b0' },
  { key: 'slate', label: 'Xám', soft: '#e5e8ee', ink: '#323a4a', solid: '#4f5a70' },
];

export function swatch(key: string | null | undefined): Swatch {
  return SWATCHES.find((s) => s.key === key) ?? SWATCHES[SWATCHES.length - 1];
}
