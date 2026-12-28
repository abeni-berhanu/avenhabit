create function challenge_result(p_challenge uuid) returns json
language sql stable security definer set search_path = public as $$
  with c as (select * from challenges where id = p_challenge),
  approved as (select s.user_id, count(*) n from submissions s where s.challenge_id = p_challenge and s.status = 'approved' group by s.user_id),
  t as (select (select count(*) from enrollments where challenge_id = p_challenge) people,
               (select count(*) from approved, c where approved.n = c.days) winners)
  select json_build_object(
    'final', (now() at time zone 'Africa/Addis_Ababa')::date > c.start_date + c.days - 1
      and not exists (select 1 from submissions where challenge_id = p_challenge and status = 'pending'),
    'completed', coalesce((select n from approved where user_id = auth.uid()), 0) = c.days,
    'winners', t.winners,
    'reward', case when t.winners > 0 then trunc(t.people * c.entry_etb * 0.9 / t.winners, 2) end,
    'refund', c.entry_etb * 0.9)
  from c, t
$$;
revoke execute on function challenge_result(uuid) from public, anon;
grant execute on function challenge_result(uuid) to authenticated;
