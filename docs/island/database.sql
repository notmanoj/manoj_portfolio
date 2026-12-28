-- Manoj Rai's island: the shared drawing board.
-- Paste all of this into Supabase > SQL Editor and press Run. It is safe to run again.

create table if not exists public.drawings (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 1 and 24),
  strokes jsonb not null check (jsonb_typeof(strokes) = 'array' and octet_length(strokes::text) < 90000),
  approved boolean not null default false
);

alter table public.drawings enable row level security;

-- Visitors may send a name and a drawing, and read a few columns. Nothing else.
revoke all on public.drawings from anon, authenticated;
grant insert (name, strokes) on public.drawings to anon, authenticated;
grant select (id, created_at, name, strokes) on public.drawings to anon;
grant select, delete on public.drawings to authenticated;
grant update (approved) on public.drawings to authenticated;

drop policy if exists "visitors send unapproved drawings" on public.drawings;
create policy "visitors send unapproved drawings" on public.drawings
  for insert to anon, authenticated with check (approved = false);

drop policy if exists "everyone sees approved drawings" on public.drawings;
create policy "everyone sees approved drawings" on public.drawings
  for select to anon, authenticated using (approved = true);

-- Only you, signed in with this email address, can see waiting drawings, approve them or delete them.
drop policy if exists "owner sees all" on public.drawings;
create policy "owner sees all" on public.drawings
  for select to authenticated using ((select auth.jwt() ->> 'email') = 'manojraiux@gmail.com');
drop policy if exists "owner approves" on public.drawings;
create policy "owner approves" on public.drawings
  for update to authenticated using ((select auth.jwt() ->> 'email') = 'manojraiux@gmail.com')
  with check ((select auth.jwt() ->> 'email') = 'manojraiux@gmail.com');
drop policy if exists "owner deletes" on public.drawings;
create policy "owner deletes" on public.drawings
  for delete to authenticated using ((select auth.jwt() ->> 'email') = 'manojraiux@gmail.com');

-- A brake against spam: no more than 200 drawings can wait at once.
create or replace function public.drawings_brake() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.drawings where not approved) >= 200 then
    raise exception 'The board is full for now';
  end if;
  return new;
end $$;
revoke all on function public.drawings_brake() from public, anon, authenticated;
drop trigger if exists drawings_brake on public.drawings;
create trigger drawings_brake before insert on public.drawings
  for each row execute function public.drawings_brake();
