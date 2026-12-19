-- این فایل را یک‌بار در Supabase > SQL Editor اجرا کنید.
-- فقط جدول مستقل home_message ساخته می‌شود؛ جدول‌های قبلی تغییر نمی‌کنند.

create table if not exists public.home_message (
  id smallint primary key check (id = 1),
  content text not null check (char_length(content) between 1 and 5000),
  updated_at timestamptz not null default now()
);

alter table public.home_message enable row level security;

drop policy if exists "public read home message" on public.home_message;
create policy "public read home message" on public.home_message
for select to anon, authenticated using (true);

drop policy if exists "public insert home message" on public.home_message;
create policy "public insert home message" on public.home_message
for insert to anon, authenticated with check (true);

drop policy if exists "public update home message" on public.home_message;
create policy "public update home message" on public.home_message
for update to anon, authenticated using (true) with check (true);

drop policy if exists "public delete home message" on public.home_message;
create policy "public delete home message" on public.home_message
for delete to anon, authenticated using (true);

grant select, insert, update, delete on public.home_message to anon, authenticated;
