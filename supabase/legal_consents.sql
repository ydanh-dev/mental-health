create table if not exists public.legal_consents (
  user_id uuid not null references auth.users(id) on delete cascade,
  version text not null,
  accepted_at timestamptz not null default now(),
  primary key (user_id, version)
);

alter table public.legal_consents enable row level security;

drop policy if exists "Users manage own consents" on public.legal_consents;

create policy "Users manage own consents"
on public.legal_consents
for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
