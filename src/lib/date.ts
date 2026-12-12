/**
 * Tiện ích ngày tháng. Ngày luôn được lưu dạng chuỗi 'YYYY-MM-DD' (giờ địa phương),
 * không dùng Date.toISOString() để tránh lệch múi giờ.
 * Tuần bắt đầu từ thứ Hai.
 */

const pad = (n: number) => String(n).padStart(2, '0');

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function today(): string {
  return toISODate(new Date());
}

export function addDays(iso: string, days: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

export function addMonths(iso: string, months: number): string {
  const d = parseISODate(iso);
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  return toISODate(d);
}

/** Thứ Hai của tuần chứa ngày này. */
export function startOfWeek(iso: string): string {
  const d = parseISODate(iso);
  const dow = (d.getDay() + 6) % 7; // 0 = thứ Hai
  d.setDate(d.getDate() - dow);
  return toISODate(d);
}

export function startOfMonth(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

export function endOfMonth(iso: string): string {
  const d = parseISODate(startOfMonth(iso));
  d.setMonth(d.getMonth() + 1);
  d.setDate(0);
  return toISODate(d);
}

export function daysBetween(a: string, b: string): number {
  const ms = parseISODate(b).getTime() - parseISODate(a).getTime();
  return Math.round(ms / 86_400_000);
}

export function dayOfYear(iso: string): number {
  const d = parseISODate(iso);
  return daysBetween(`${d.getFullYear()}-01-01`, iso);
}

export function daysInYear(year: number): number {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 366 : 365;
}

export const WEEKDAY_SHORT = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
export const WEEKDAY_LONG = [
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
  'Chủ nhật',
];

export function weekdayIndex(iso: string): number {
  return (parseISODate(iso).getDay() + 6) % 7;
}

/** 13/12/2026 */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

/** 13/12 */
export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

/** "13/12 – 15/12/2026" hoặc "13/12/2026" */
export function formatRange(start: string, end: string): string {
  if (start === end) return formatDate(start);
  if (start.slice(0, 4) === end.slice(0, 4))
    return `${formatShortDate(start)} – ${formatDate(end)}`;
  return `${formatDate(start)} – ${formatDate(end)}`;
}

/** "Tháng 12, 2026" */
export function formatMonthTitle(iso: string): string {
  const d = parseISODate(iso);
  return `Tháng ${d.getMonth() + 1}, ${d.getFullYear()}`;
}

/** Cắt '08:30:00' thành '08:30'. */
export function formatTime(t: string | null | undefined): string {
  return t ? t.slice(0, 5) : '';
}

/** Mô tả tương đối: "Hôm nay", "Ngày mai", "Còn 5 ngày", "Trễ 2 ngày". */
export function relativeDue(iso: string, ref = today()): string {
  const diff = daysBetween(ref, iso);
  if (diff === 0) return 'Hôm nay';
  if (diff === 1) return 'Ngày mai';
  if (diff === -1) return 'Hôm qua';
  if (diff > 0) return `Còn ${diff} ngày`;
  return `Trễ ${-diff} ngày`;
}

export function isBetween(iso: string, start: string, end: string): boolean {
  return iso >= start && iso <= end;
}

export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return aStart <= bEnd && bStart <= aEnd;
}
