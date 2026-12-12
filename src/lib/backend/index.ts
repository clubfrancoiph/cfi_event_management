import { createLocalBackend } from './local';
import { createSupabaseBackend } from './supabase';
import type { Backend } from './types';

export type { Backend, ChangeEvent } from './types';
export { resetDemoData } from './local';

/** Có biến môi trường Supabase thì dùng Supabase, không thì chạy chế độ demo. */
export function createBackend(): Backend {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (url && key) return createSupabaseBackend(url, key);
  return createLocalBackend();
}
