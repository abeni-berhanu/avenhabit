-- TESTING ONLY. Before launch run: drop function test_finish(uuid);
create function test_finish(p_challenge uuid) returns void language plpgsql security definer set search_path = public as $$
declare c challenges;
begin
  if not is_admin() then raise exception 'Staff only'; end if;
  select * into c from challenges where id = p_challenge;
  insert into submissions (user_id, challenge_id, day, proof, status)
    select auth.uid(), c.id, d, '{"items":[]}', 'approved' from generate_series(1, c.days) d
    on conflict (user_id, challenge_id, day) do update set status = 'approved';
  update submissions set status = 'rejected', review_reason = 'Closed by test tool' where challenge_id = c.id and status = 'pending';
  update challenges set start_date = addis_today() - c.days where id = c.id;
end $$;
revoke execute on function test_finish(uuid) from public, anon;
grant execute on function test_finish(uuid) to authenticated;
