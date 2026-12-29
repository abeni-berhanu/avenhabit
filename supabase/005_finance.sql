create policy "staff update covers" on challenges for update to authenticated using (is_admin()) with check (is_admin());
grant update (cover) on challenges to authenticated;

create sequence payment_ref;
alter table enrollments add column method text, add column reference text not null default 'AV-' || lpad(nextval('payment_ref')::text, 6, '0');

drop function join_challenge(uuid);
create function join_challenge(p_challenge uuid, p_method text) returns text language plpgsql security definer set search_path = public as $$
declare v_ref text;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if p_method is null or p_method not in ('Telebirr','CBE Birr') then raise exception 'Choose a payment method'; end if;
  if not exists (select 1 from challenges where id = p_challenge and addis_today() <= start_date) then raise exception 'Registration is closed'; end if;
  insert into enrollments (user_id, challenge_id, method) values (auth.uid(), p_challenge, p_method) returning reference into v_ref;
  return v_ref;
end $$;

create table payout_approvals (challenge_id uuid primary key references challenges, first_by uuid not null, second_by uuid);
alter table payout_approvals enable row level security;
create policy "staff read approvals" on payout_approvals for select to authenticated using (is_admin());
grant select on payout_approvals to authenticated;

create function approve_payout(p_challenge uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Staff only'; end if;
  if not coalesce((challenge_result(p_challenge)->>'final')::boolean, false) then raise exception 'Results are not final yet'; end if;
  insert into payout_approvals (challenge_id, first_by) values (p_challenge, auth.uid()) on conflict do nothing;
  if not found then
    update payout_approvals set second_by = auth.uid() where challenge_id = p_challenge and second_by is null and first_by <> auth.uid();
    if not found then raise exception 'A different admin must give the second approval'; end if;
  end if;
  insert into audit_log (action) select 'Approved payout for ' || title from challenges where id = p_challenge;
end $$;

-- a rejected check-in must run its timer again
create function reset_timers() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'rejected' then delete from timers where user_id = new.user_id and challenge_id = new.challenge_id; end if;
  return new;
end $$;
create trigger reset_timers_on_reject after update of status on submissions for each row execute function reset_timers();

revoke execute on function join_challenge(uuid,text), approve_payout(uuid) from public, anon;
grant execute on function join_challenge(uuid,text), approve_payout(uuid) to authenticated;
