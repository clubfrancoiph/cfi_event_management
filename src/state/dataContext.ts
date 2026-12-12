import { createContext, useContext } from 'react';
import type { NewRow, RowPatch, TableMap, TableName } from '@/lib/types';

export type DataState = { [K in TableName]: TableMap[K][] };

export interface DataContextValue extends DataState {
  mode: 'supabase' | 'local';
  loading: boolean;
  error: string | null;
  create<T extends TableName>(table: T, row: NewRow<T>): Promise<TableMap[T] | null>;
  createMany<T extends TableName>(table: T, rows: NewRow<T>[]): Promise<TableMap[T][]>;
  update<T extends TableName>(table: T, id: string, patch: RowPatch<T>): Promise<void>;
  remove(table: TableName, id: string): Promise<void>;
  reload(): Promise<void>;
}

export const DataContext = createContext<DataContextValue | null>(null);

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData phải nằm trong <DataProvider>.');
  return ctx;
}
