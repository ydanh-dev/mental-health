-- Hồ sơ tối thiểu: tên gọi (không bắt buộc) và thời điểm xác nhận đủ 18 tuổi. Không lưu ngày sinh.
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  adult_confirmed_at timestamptz not null,
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;

drop policy if exists "Users manage own profile" on public.user_profiles;

create policy "Users manage own profile"
on public.user_profiles
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
