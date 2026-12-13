-- Việc con (checklist) của từng công việc. Dùng để hiển thị "5/10" trên timeline và bảng.

create table public.subtasks (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  title text not null default '',
  done boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subtasks_task_id_idx on public.subtasks (task_id);

create trigger subtasks_updated_at before update on public.subtasks
  for each row execute function public.set_updated_at();

alter table public.subtasks enable row level security;

create policy "public full access" on public.subtasks
  for all to anon, authenticated using (true) with check (true);

alter publication supabase_realtime add table public.subtasks;
