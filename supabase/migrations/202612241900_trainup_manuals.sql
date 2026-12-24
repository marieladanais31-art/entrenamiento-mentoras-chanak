begin;
create table if not exists public.trainup_manual_grants (
  alumno uuid not null references auth.users(id) on delete cascade,
  manual text not null check (manual in ('mentor','coordinador','familias')),
  autorizado boolean not null,
  responsable uuid not null,
  actualizado timestamptz not null default now(),
  primary key (alumno,manual)
);
create table if not exists public.trainup_manual_checkout (
  alumno uuid not null references auth.users(id) on delete cascade,
  manual text not null check (manual in ('mentor','coordinador','familias')),
  checkout text not null unique,
  creado timestamptz not null default now(),
  primary key (alumno,manual)
);
alter table public.trainup_manual_grants enable row level security;
alter table public.trainup_manual_checkout enable row level security;
revoke all on public.trainup_manual_grants,public.trainup_manual_checkout from public,anon,authenticated;
grant select,insert,update on public.trainup_manual_grants,public.trainup_manual_checkout to service_role;
insert into storage.buckets(id,name,public) values ('trainup-manuales','trainup-manuales',false)
on conflict(id) do nothing;
create policy manuales_privados on storage.objects as restrictive for all to anon,authenticated
using(bucket_id <> 'trainup-manuales') with check(bucket_id <> 'trainup-manuales');
commit;
