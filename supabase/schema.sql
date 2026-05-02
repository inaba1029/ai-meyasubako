create extension if not exists pgcrypto;

create table if not exists public.opinions (
  id uuid primary key default gen_random_uuid(),
  theme text not null,
  area text not null,
  age text not null,
  visibility text not null,
  body text not null,
  masked_body text not null,
  status text not null check (status in ('accepted', 'review', 'blocked')),
  reason text not null,
  summary text not null,
  levels text[] not null default '{}',
  pii jsonb not null default '[]'::jsonb,
  duplicate_key text not null,
  duplicate_count integer not null default 1,
  weight numeric not null default 1,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  detail text not null,
  actor_id uuid,
  opinion_id uuid references public.opinions(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.opinions enable row level security;
alter table public.audit_logs enable row level security;

create policy "anonymous can insert opinions"
on public.opinions
for insert
to anon
with check (true);

create policy "anonymous can read safe accepted opinions"
on public.opinions
for select
to anon
using (status = 'accepted');

create policy "authenticated operators can manage opinions"
on public.opinions
for all
to authenticated
using (true)
with check (true);

create policy "authenticated operators can read audit logs"
on public.audit_logs
for select
to authenticated
using (true);

create policy "authenticated operators can insert audit logs"
on public.audit_logs
for insert
to authenticated
with check (true);

create index if not exists opinions_status_idx on public.opinions(status);
create index if not exists opinions_created_at_idx on public.opinions(created_at desc);
create index if not exists opinions_duplicate_key_idx on public.opinions(duplicate_key);
create index if not exists audit_logs_created_at_idx on public.audit_logs(created_at desc);
