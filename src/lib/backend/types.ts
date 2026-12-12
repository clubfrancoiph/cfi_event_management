import type { NewRow, RowPatch, TableMap, TableName } from '../types';

export type ChangeEvent =
  | { table: TableName; kind: 'upsert'; row: TableMap[TableName] }
  | { table: TableName; kind: 'delete'; id: string }
  | { kind: 'reload' };

/**
 * Lớp trừu tượng cho nơi lưu dữ liệu. Có hai bản cài đặt:
 * - supabase: dùng thật, đồng bộ realtime giữa các máy.
 * - local: chế độ demo, lưu trong localStorage, đồng bộ giữa các tab.
 */
export interface Backend {
  readonly mode: 'supabase' | 'local';
  list<T extends TableName>(table: T): Promise<TableMap[T][]>;
  insert<T extends TableName>(table: T, rows: NewRow<T>[]): Promise<TableMap[T][]>;
  update<T extends TableName>(table: T, id: string, patch: RowPatch<T>): Promise<TableMap[T]>;
  remove(table: TableName, id: string): Promise<void>;
  /** Đăng ký nhận thay đổi từ nơi khác (máy khác, tab khác). Trả về hàm hủy. */
  subscribe(onChange: (change: ChangeEvent) => void): () => void;
}
