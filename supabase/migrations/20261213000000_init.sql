-- Khởi tạo schema cho Sổ tay CFI.
-- Chạy file này trong Supabase SQL Editor (hoặc `supabase db push`).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Hàm tiện ích: tự cập nhật cột updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Các ban
-- ---------------------------------------------------------------------------
create table public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  lead text not null default '',
  color text not null default 'rose',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Sự kiện
-- ---------------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  location text not null default '',
  start_date date not null,
  end_date date not null,
  status text not null default 'planning'
    check (status in ('planning', 'preparing', 'done', 'cancelled')),
  color text not null default 'blue',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_date_range check (end_date >= start_date)
);

create index events_start_date_idx on public.events (start_date);

-- ---------------------------------------------------------------------------
-- Công việc. event_id để trống = việc chung của CLB.
-- department_ids: danh sách ban được giao (một việc có thể giao nhiều ban).
-- ---------------------------------------------------------------------------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.events (id) on delete cascade,
  title text not null,
  description text not null default '',
  department_ids uuid[] not null default '{}',
  assignee text not null default '',
  start_date date,
  due_date date,
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_event_id_idx on public.tasks (event_id);
create index tasks_due_date_idx on public.tasks (due_date);
create index tasks_department_ids_idx on public.tasks using gin (department_ids);

-- Khi xóa một ban, gỡ ban đó khỏi mọi công việc.
create or replace function public.remove_department_from_tasks()
returns trigger
language plpgsql
as $$
begin
  update public.tasks
     set department_ids = array_remove(department_ids, old.id)
   where old.id = any (department_ids);
  return old;
end;
$$;

create trigger departments_cleanup_tasks
  after delete on public.departments
  for each row execute function public.remove_department_from_tasks();

-- ---------------------------------------------------------------------------
-- Timeline (kịch bản chương trình) của sự kiện
-- ---------------------------------------------------------------------------
create table public.timeline_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  item_date date,
  start_time time,
  end_time time,
  content text not null default '',
  note text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index timeline_items_event_id_idx on public.timeline_items (event_id);

-- ---------------------------------------------------------------------------
-- Dự trù kinh phí: mục lớn -> từng món
-- ---------------------------------------------------------------------------
create table public.budget_categories (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index budget_categories_event_id_idx on public.budget_categories (event_id);

create table public.budget_items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  category_id uuid not null references public.budget_categories (id) on delete cascade,
  name text not null default '',
  quantity numeric(12, 2) not null default 1,
  unit text not null default '',
  unit_price numeric(14, 0) not null default 0,
  buyer text not null default '',
  planned_date date,
  purchase_status text not null default 'not_bought'
    check (purchase_status in ('not_bought', 'buying', 'bought')),
  disbursement_status text not null default 'pending'
    check (disbursement_status in ('pending', 'advanced', 'disbursed')),
  note text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index budget_items_event_id_idx on public.budget_items (event_id);
create index budget_items_category_id_idx on public.budget_items (category_id);

-- ---------------------------------------------------------------------------
-- Trigger updated_at
-- ---------------------------------------------------------------------------
create trigger departments_updated_at before update on public.departments
  for each row execute function public.set_updated_at();
create trigger events_updated_at before update on public.events
  for each row execute function public.set_updated_at();
create trigger tasks_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();
create trigger timeline_items_updated_at before update on public.timeline_items
  for each row execute function public.set_updated_at();
create trigger budget_categories_updated_at before update on public.budget_categories
  for each row execute function public.set_updated_at();
create trigger budget_items_updated_at before update on public.budget_items
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Giai đoạn hiện tại CHƯA có đăng nhập/phân quyền: ai có anon key đều đọc/ghi được.
-- Khi thêm Supabase Auth, thay các policy dưới đây bằng policy theo auth.uid().
-- ---------------------------------------------------------------------------
alter table public.departments enable row level security;
alter table public.events enable row level security;
alter table public.tasks enable row level security;
alter table public.timeline_items enable row level security;
alter table public.budget_categories enable row level security;
alter table public.budget_items enable row level security;

create policy "public full access" on public.departments
  for all to anon, authenticated using (true) with check (true);
create policy "public full access" on public.events
  for all to anon, authenticated using (true) with check (true);
create policy "public full access" on public.tasks
  for all to anon, authenticated using (true) with check (true);
create policy "public full access" on public.timeline_items
  for all to anon, authenticated using (true) with check (true);
create policy "public full access" on public.budget_categories
  for all to anon, authenticated using (true) with check (true);
create policy "public full access" on public.budget_items
  for all to anon, authenticated using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Realtime: đồng bộ dữ liệu giữa các máy đang mở
-- ---------------------------------------------------------------------------
alter publication supabase_realtime add table
  public.departments,
  public.events,
  public.tasks,
  public.timeline_items,
  public.budget_categories,
  public.budget_items;
