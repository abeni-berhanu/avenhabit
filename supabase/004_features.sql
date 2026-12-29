alter table challenges add column cover text;
alter table profiles add column avatar text, add column suspended boolean not null default false;
create table timers (user_id uuid, challenge_id uuid, day date, step int, started_at timestamptz not null, primary key (user_id, challenge_id, day, step));
create table audit_log (id bigint generated always as identity primary key, actor uuid default auth.uid(), action text not null, at timestamptz not null default now());
alter table timers enable row level security;
alter table audit_log enable row level security;
create policy "staff read log" on audit_log for select to authenticated using (is_admin());
grant select on audit_log to authenticated;
create policy "set own avatar" on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
grant update (avatar) on profiles to authenticated;
insert into storage.buckets (id, name, public) values ('media', 'media', true);
create policy "upload own media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);

create function addis_today() returns date language sql stable as $$ select (now() at time zone 'Africa/Addis_Ababa')::date $$;
create function daily_code(p_challenge uuid) returns text language sql stable as
$$ select (1000 + abs(hashtext(auth.uid()::text || p_challenge::text || addis_today()::text)::bigint) % 9000)::text $$;

create function block_suspended() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from profiles where id = new.user_id and suspended) then raise exception 'Your account is suspended'; end if;
  return new;
end $$;
create trigger enrollments_suspended before insert on enrollments for each row execute function block_suspended();
create trigger submissions_suspended before insert or update of proof on submissions for each row execute function block_suspended();

create function start_timer(p_challenge uuid, p_step int) returns void language sql security definer set search_path = public as $$
  insert into timers values (auth.uid(), p_challenge, addis_today(), p_step, now())
  on conflict (user_id, challenge_id, day, step) do update set started_at = now()
$$;

drop function submit_checkin(uuid, text);
create function submit_checkin(p_challenge uuid, p_proof jsonb) returns void language plpgsql security definer set search_path = public as $$
declare c challenges; v_day int; s jsonb; v text; i int := 0;
begin
  select ch.* into c from challenges ch join enrollments e on e.challenge_id = ch.id where ch.id = p_challenge and e.user_id = auth.uid();
  v_day := addis_today() - c.start_date + 1;
  if c.id is null or v_day < 1 or v_day > c.days then raise exception 'Check-in is not open for you today'; end if;
  if jsonb_array_length(p_proof) <> jsonb_array_length(c.steps) then raise exception 'Complete every step'; end if;
  for s in select * from jsonb_array_elements(c.steps) loop
    v := p_proof->>i;
    if s->>'type' in ('photo','steps') and not exists (select 1 from storage.objects where bucket_id = 'evidence' and name = v and split_part(v,'/',1) = auth.uid()::text) then raise exception 'A photo is missing';
    elsif s->>'type' = 'location' and coalesce(v,'') !~ '^-?[0-9.]+, -?[0-9.]+$' then raise exception 'Location is missing';
    elsif s->>'type' = 'note' and length(trim(coalesce(v,''))) < 20 then raise exception 'Write at least 20 characters';
    elsif s->>'type' = 'timer' and not is_admin() and not exists (select 1 from timers where user_id = auth.uid() and challenge_id = p_challenge and day = addis_today() and step = i and now() - started_at >= make_interval(mins => (s->>'minutes')::int)) then raise exception 'The timer is not finished';
    end if;
    i := i + 1;
  end loop;
  insert into submissions (user_id, challenge_id, day, proof) values (auth.uid(), p_challenge, v_day, jsonb_build_object('items', p_proof, 'code', daily_code(p_challenge)))
  on conflict (user_id, challenge_id, day) do update set proof = excluded.proof, status = 'pending', review_reason = null where submissions.status = 'rejected';
  if not found then raise exception 'You already checked in today'; end if;
end $$;

create function set_suspended(p_user uuid, p_value boolean) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Staff only'; end if;
  update profiles set suspended = p_value where id = p_user;
  insert into audit_log (action) values (case when p_value then 'Suspended ' else 'Restored ' end || (select full_name from profiles where id = p_user));
end $$;

create function log_change() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'challenges' then insert into audit_log (action) values ('Published ' || new.title);
  elsif new.status <> old.status and new.status <> 'pending' then insert into audit_log (action) values (initcap(new.status) || ' a day ' || new.day || ' check-in');
  end if;
  return new;
end $$;
create trigger log_challenge after insert on challenges for each row execute function log_change();
create trigger log_review after update on submissions for each row execute function log_change();

revoke execute on function start_timer(uuid,int), submit_checkin(uuid,jsonb), set_suspended(uuid,boolean) from public, anon;
grant execute on function start_timer(uuid,int), submit_checkin(uuid,jsonb), set_suspended(uuid,boolean) to authenticated;
