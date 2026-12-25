-- Hosted migration: single-owner, per-record storage for all three VISION views.
-- Approve each account in the private allowlist separately. Do not commit emails.
create schema if not exists vision_private;
revoke all on schema vision_private from public, anon, authenticated;
grant usage on schema vision_private to authenticated;

create table vision_private.allowed_accounts (
  email text primary key check (email = lower(btrim(email)) and length(email) > 0)
);
alter table vision_private.allowed_accounts enable row level security;
revoke all on vision_private.allowed_accounts from public, anon, authenticated;

create function vision_private.has_access() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from auth.users u
    join vision_private.allowed_accounts a on a.email = lower(u.email)
    where u.id = (select auth.uid()) and u.email_confirmed_at is not null
      and not coalesce(u.is_anonymous, false)
  );
$$;
revoke all on function vision_private.has_access() from public, anon, authenticated;
grant execute on function vision_private.has_access() to authenticated;

create function public.vision_access() returns boolean
language sql stable security invoker set search_path = ''
as $$ select vision_private.has_access(); $$;
revoke all on function public.vision_access() from public, anon, authenticated;
grant execute on function public.vision_access() to authenticated;

create table public.vision_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('business', 'candidates', 'jobs')),
  identity text not null check (identity ~ '^[0-9a-f]{64}$'),
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and length(btrim(coalesce(payload->>'name', ''))) > 0),
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, kind, identity)
);
create index vision_records_owner_kind_id on public.vision_records (user_id, kind, id);
alter table public.vision_records enable row level security;
revoke all on public.vision_records from public, anon, authenticated;
grant select, delete on public.vision_records to authenticated;
grant insert (kind, identity, payload) on public.vision_records to authenticated;
grant update (identity, payload, revision) on public.vision_records to authenticated;

create policy vision_select on public.vision_records for select to authenticated
  using ((select auth.uid()) = user_id and (select vision_private.has_access()));
create policy vision_insert on public.vision_records for insert to authenticated
  with check ((select auth.uid()) = user_id and (select vision_private.has_access()));
create policy vision_update on public.vision_records for update to authenticated
  using ((select auth.uid()) = user_id and (select vision_private.has_access()))
  with check ((select auth.uid()) = user_id and (select vision_private.has_access()));
create policy vision_delete on public.vision_records for delete to authenticated
  using ((select auth.uid()) = user_id and (select vision_private.has_access()));

create function vision_private.touch_record() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.revision <> old.revision + 1 then
    raise exception 'Record revision must increase by one';
  end if;
  new.updated_at = now();
  return new;
end;
$$;
revoke all on function vision_private.touch_record() from public, anon, authenticated;
create trigger vision_record_updated before update on public.vision_records
  for each row execute function vision_private.touch_record();
