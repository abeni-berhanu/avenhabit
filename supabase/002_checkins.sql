insert into storage.buckets (id, name, public) values ('evidence', 'evidence', false);
create policy "upload own evidence" on storage.objects for insert to authenticated
  with check (bucket_id = 'evidence' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "view evidence" on storage.objects for select to authenticated
  using (bucket_id = 'evidence' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

create function submit_checkin(p_challenge uuid, p_photo text) returns void
language plpgsql security definer set search_path = public as $$
declare v_day int;
begin
  select (now() at time zone 'Africa/Addis_Ababa')::date - start_date + 1 into v_day
    from challenges c join enrollments e on e.challenge_id = c.id
    where c.id = p_challenge and e.user_id = auth.uid()
      and (now() at time zone 'Africa/Addis_Ababa')::date between start_date and start_date + days - 1;
  if v_day is null then raise exception 'Check-in is not open for you today'; end if;
  if p_photo is null or split_part(p_photo, '/', 1) <> auth.uid()::text then raise exception 'Invalid photo'; end if;
  insert into submissions (user_id, challenge_id, day, proof)
    values (auth.uid(), p_challenge, v_day, jsonb_build_object('photo', p_photo))
  on conflict (user_id, challenge_id, day) do update
    set proof = excluded.proof, status = 'pending', review_reason = null
    where submissions.status = 'rejected';
  if not found then raise exception 'You already checked in today'; end if;
end $$;

create function review_submission(p_id uuid, p_status text, p_reason text default null) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Staff only'; end if;
  if p_status = 'rejected' and coalesce(trim(p_reason), '') = '' then raise exception 'A reason is required'; end if;
  update submissions set status = p_status, review_reason = p_reason where id = p_id and status = 'pending';
end $$;

revoke execute on function submit_checkin(uuid, text), review_submission(uuid, text, text) from public, anon;
grant execute on function submit_checkin(uuid, text), review_submission(uuid, text, text) to authenticated;
