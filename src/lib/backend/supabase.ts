import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { TABLES, type TableMap, type TableName } from '../types';
import type { Backend, ChangeEvent } from './types';

export function createSupabaseBackend(url: string, anonKey: string): Backend {
  const client: SupabaseClient = createClient(url, anonKey, {
    auth: { persistSession: false },
  });

  return {
    mode: 'supabase',

    async list(table) {
      const { data, error } = await client
        .from(table)
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data ?? []) as TableMap[typeof table][];
    },

    async insert(table, rows) {
      const { data, error } = await client
        .from(table)
        .insert(rows as never[])
        .select('*');
      if (error) throw error;
      return (data ?? []) as TableMap[typeof table][];
    },

    async update(table, id, patch) {
      // updated_at do trigger trong database tự đặt.
      const { updated_at: _ignored, ...rest } = patch as Record<string, unknown>;
      const { data, error } = await client
        .from(table)
        .update(rest as never)
        .eq('id', id)
        .select('*')
        .single();
      if (error) throw error;
      return data as TableMap[typeof table];
    },

    async remove(table, id) {
      const { error } = await client.from(table).delete().eq('id', id);
      if (error) throw error;
    },

    subscribe(onChange) {
      const channel = client.channel('cfi-db');
      for (const table of TABLES) {
        channel.on('postgres_changes', { event: '*', schema: 'public', table }, (payload) => {
          const change: ChangeEvent =
            payload.eventType === 'DELETE'
              ? {
                  table: table as TableName,
                  kind: 'delete',
                  id: (payload.old as { id: string }).id,
                }
              : {
                  table: table as TableName,
                  kind: 'upsert',
                  row: payload.new as TableMap[TableName],
                };
          onChange(change);
        });
      }
      channel.subscribe((status) => {
        // Sau khi mất kết nối rồi nối lại, tải lại toàn bộ để không lỡ thay đổi nào.
        if (status === 'SUBSCRIBED') onChange({ kind: 'reload' });
      });
      return () => {
        void client.removeChannel(channel);
      };
    },
  };
}
