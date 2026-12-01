-- CampusBook: run once in a NEW Supabase project's SQL Editor as postgres.
-- PAS classroom prototype — bookings are for testing only.
begin;

create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;
-- Include the installed extension's schema when resolving GiST operator classes.
set local search_path = public, extensions;

create schema campusbook_private;
revoke all on schema campusbook_private from public, anon, authenticated;

-- Only trusted SQL administrators can assign teacher access.
create table campusbook_private.teachers (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table campusbook_private.teachers enable row level security;
revoke all on campusbook_private.teachers from public, anon, authenticated;

create function public.is_teacher()
returns boolean
language sql stable security definer
set search_path = ''
as $$
  select exists (
    select 1 from campusbook_private.teachers
    where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_teacher() from public, anon, authenticated;
grant execute on function public.is_teacher() to authenticated;

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(btrim(name)) > 0),
  floor smallint not null check (floor in (1, 2)),
  equipment text[] not null default '{}'::text[]
);

create table public.reservations (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  start_time timestamptz not null,
  end_time timestamptz not null,
  status text not null default 'pending'
    check (status in ('pending', 'confirmed')),
  created_at timestamptz not null default now(),
  constraint reservation_valid_time check (
    isfinite(start_time) and isfinite(end_time) and end_time > start_time
  ),
  -- [start, end): back-to-back reservations are allowed.
  -- Both pending and confirmed reservations block overlapping requests.
  -- The exclusion constraint also arbitrates concurrent transactions.
  constraint reservations_no_overlap exclude using gist (
    room_id with =,
    tstzrange(start_time, end_time, '[)') with &&
  )
);

create index reservations_user_start_idx
  on public.reservations (user_id, start_time desc);
create index reservations_pending_start_idx
  on public.reservations (start_time) where status = 'pending';

alter table public.rooms enable row level security;
alter table public.reservations enable row level security;

-- Clear Supabase's default grants; grant only the operations we need.
revoke all on public.rooms, public.reservations
  from public, anon, authenticated;
grant select on public.rooms to anon, authenticated;
grant select on public.reservations to authenticated;
grant insert (room_id, user_id, start_time, end_time)
  on public.reservations to authenticated;
grant update (status) on public.reservations to authenticated;

create policy rooms_read on public.rooms
for select to anon, authenticated using (true);

create policy reservations_read on public.reservations
for select to authenticated
using (
  user_id = (select auth.uid()) or (select public.is_teacher())
);

create policy reservations_create on public.reservations
for insert to authenticated
with check (
  user_id = (select auth.uid()) and status = 'pending'
);

create policy reservations_teacher_approve on public.reservations
for update to authenticated
using ((select public.is_teacher()) and status = 'pending')
with check ((select public.is_teacher()) and status = 'confirmed');

-- No DELETE policy or grant. Students cannot modify any reservation.
-- Teachers can change only status, and only pending -> confirmed.
create function campusbook_private.guard_reservation()
returns trigger
language plpgsql security invoker
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status is distinct from 'pending' then
      raise exception 'New booking requests must be pending.'
        using errcode = '23514';
    end if;
    if new.start_time <= statement_timestamp() then
      raise exception 'Choose a booking time in the future.'
        using errcode = '23514';
    end if;
  else
    if not public.is_teacher() then
      raise exception 'Teacher approval is required.'
        using errcode = '42501';
    end if;
    if old.status <> 'pending' or new.status <> 'confirmed' then
      raise exception 'Only pending bookings can be confirmed.'
        using errcode = '23514';
    end if;
    if row(new.id, new.room_id, new.user_id, new.start_time,
           new.end_time, new.created_at)
       is distinct from
       row(old.id, old.room_id, old.user_id, old.start_time,
           old.end_time, old.created_at) then
      raise exception 'Booking details cannot be changed.'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function campusbook_private.guard_reservation()
  from public, anon, authenticated;

create trigger guard_reservation
before insert or update on public.reservations
for each row execute function campusbook_private.guard_reservation();

-- Frontend booking entry point. The authenticated JWT supplies the user ID.
-- SECURITY INVOKER means grants and RLS still apply.
create function public.create_reservation(
  p_room_id uuid,
  p_start_time timestamptz,
  p_end_time timestamptz
)
returns public.reservations
language plpgsql security invoker
set search_path = ''
as $$
declare
  booking public.reservations;
begin
  if auth.uid() is null then
    raise exception 'Please log in to make a booking.'
      using errcode = '42501';
  end if;

  insert into public.reservations (room_id, user_id, start_time, end_time)
  values (p_room_id, auth.uid(), p_start_time, p_end_time)
  returning * into booking;
  return booking;
exception
  when exclusion_violation then
    raise exception 'This room is already booked or pending for this time.'
      using errcode = '23P01';
end;
$$;
revoke all on function public.create_reservation(uuid, timestamptz, timestamptz)
  from public, anon, authenticated;
grant execute on function public.create_reservation(uuid, timestamptz, timestamptz)
  to authenticated;

create function public.approve_reservation(p_reservation_id uuid)
returns public.reservations
language plpgsql security invoker
set search_path = ''
as $$
declare
  booking public.reservations;
begin
  if not public.is_teacher() then
    raise exception 'Teacher approval is required.'
      using errcode = '42501';
  end if;

  update public.reservations
  set status = 'confirmed'
  where id = p_reservation_id and status = 'pending'
  returning * into booking;

  if not found then
    raise exception 'Pending booking not found. Refresh and try again.'
      using errcode = 'P0002';
  end if;
  return booking;
end;
$$;
revoke all on function public.approve_reservation(uuid)
  from public, anon, authenticated;
grant execute on function public.approve_reservation(uuid) to authenticated;

-- Exposes available rooms, never another student's reservation or user ID.
-- Availability is advisory: create_reservation remains the final arbiter.
create function public.available_rooms(
  p_start_time timestamptz,
  p_end_time timestamptz,
  p_floor smallint default null
)
returns setof public.rooms
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if p_start_time is null or p_end_time is null
     or not isfinite(p_start_time) or not isfinite(p_end_time)
     or p_end_time <= p_start_time then
    raise exception 'Choose a valid start and end time.'
      using errcode = '22023';
  end if;
  if p_floor is not null and p_floor not in (1, 2) then
    raise exception 'Choose floor 1 or 2.' using errcode = '22023';
  end if;

  return query
  select r.* from public.rooms r
  where (p_floor is null or r.floor = p_floor)
    and not exists (
      select 1 from public.reservations b
      where b.room_id = r.id
        and tstzrange(b.start_time, b.end_time, '[)')
            && tstzrange(p_start_time, p_end_time, '[)')
    )
  order by r.floor, r.name;
end;
$$;
revoke all on function public.available_rooms(timestamptz, timestamptz, smallint)
  from public, anon, authenticated;
grant execute on function public.available_rooms(timestamptz, timestamptz, smallint)
  to anon, authenticated;

-- Names supplied for this prototype; equipment has not been verified.
insert into public.rooms (name, floor) values
  ('Media Center', 1),
  ('Music Rm', 1),
  ('Multi-purpose Rm', 1),
  ('Lab 210', 2),
  ('Lab 211', 2),
  ('Computer Lab', 2),
  ('Classroom 201', 2),
  ('Classroom 202', 2),
  ('Classroom 203', 2),
  ('Classroom 204', 2),
  ('Classroom 205', 2),
  ('Classroom 206', 2),
  ('Multi-purpose area', 2);

commit;

-- AFTER a teacher signs up, run separately in the SQL Editor as postgres:
-- insert into campusbook_private.teachers (user_id)
-- select id from auth.users where email = 'REPLACE_WITH_TEACHER_EMAIL'
-- on conflict (user_id) do nothing;
