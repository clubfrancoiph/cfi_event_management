const moneyFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
const numberFormatter = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });

/** 1.250.000 đ */
export function formatMoney(value: number): string {
  return `${moneyFormatter.format(Math.round(value || 0))} đ`;
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value || 0);
}

/** Đọc số người dùng gõ: chấp nhận "1.200.000", "1200000", "1,5". */
export function parseNumberInput(raw: string): number {
  const cleaned = raw.trim().replace(/\s|đ|₫/g, '');
  if (!cleaned) return 0;
  // Có cả dấu chấm và phẩy: chấm là phân cách nghìn, phẩy là thập phân.
  if (cleaned.includes('.') && cleaned.includes(',')) {
    return Number(cleaned.replace(/\./g, '').replace(',', '.')) || 0;
  }
  // Chỉ có dấu chấm theo nhóm 3 chữ số: phân cách nghìn.
  if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) return Number(cleaned.replace(/\./g, '')) || 0;
  return Number(cleaned.replace(',', '.')) || 0;
}

export function percent(done: number, total: number): number {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}
