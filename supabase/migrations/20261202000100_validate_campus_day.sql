-- Incremental, non-destructive hardening for an existing CampusBook project.
-- Enforce the same Taipei-day rule even when clients bypass the booking form.
begin;
create or replace function campusbook_private.guard_reservation()
returns trigger
language plpgsql security invoker
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    if new.status is distinct from 'pending' then
      raise exception 'New booking requests must be pending.' using errcode = '23514';
    end if;
    if new.start_time is null or new.end_time is null
       or not isfinite(new.start_time) or not isfinite(new.end_time)
       or new.end_time <= new.start_time then
      raise exception 'Choose a valid start and end time.' using errcode = '23514';
    end if;
    if (new.start_time at time zone 'Asia/Taipei')::date
       <> (new.end_time at time zone 'Asia/Taipei')::date then
      raise exception 'End time must be after start time on the same Taipei date.' using errcode = '23514';
    end if;
    if new.start_time <= statement_timestamp() then
      raise exception 'Choose a booking time in the future.' using errcode = '23514';
    end if;
  else
    if not public.is_teacher() then
      raise exception 'Teacher approval is required.' using errcode = '42501';
    end if;
    if old.status <> 'pending' or new.status <> 'confirmed' then
      raise exception 'Only pending bookings can be confirmed.' using errcode = '23514';
    end if;
    if row(new.id, new.room_id, new.user_id, new.start_time, new.end_time, new.created_at)
       is distinct from row(old.id, old.room_id, old.user_id, old.start_time, old.end_time, old.created_at) then
      raise exception 'Booking details cannot be changed.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function campusbook_private.guard_reservation() from public, anon, authenticated;
notify pgrst, 'reload schema';
commit;
