create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null,
  date_of_birth date not null check (date_of_birth <= current_date - interval '18 years'),
  role text not null default 'participant' check (role in ('participant','admin'))
);
create table challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null check (trim(title) <> ''),
  daily_task text not null,
  category text not null,
  entry_etb int not null check (entry_etb > 0),
  days int not null check (days between 1 and 365),
  start_date date not null,
  rules text not null default '',
  steps jsonb not null default '[{"type":"photo"}]',
  created_at timestamptz not null default now()
);
create table enrollments (
  user_id uuid not null references profiles on delete cascade,
  challenge_id uuid not null references challenges,
  joined_at timestamptz not null default now(),
  primary key (user_id, challenge_id)
);
create table submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  challenge_id uuid not null,
  day int not null,
  proof jsonb not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  review_reason text,
  unique (user_id, challenge_id, day),
  foreign key (user_id, challenge_id) references enrollments on delete cascade
);

create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name, date_of_birth)
  values (new.id, new.raw_user_meta_data->>'full_name', (new.raw_user_meta_data->>'date_of_birth')::date);
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create function join_challenge(p_challenge uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if not exists (select 1 from challenges where id = p_challenge
      and (now() at time zone 'Africa/Addis_Ababa')::date <= start_date) then
    raise exception 'Registration is closed';
  end if;
  insert into enrollments (user_id, challenge_id) values (auth.uid(), p_challenge);
end $$;

create function challenge_counts() returns table (challenge_id uuid, joined bigint)
language sql stable security definer set search_path = public as
$$ select challenge_id, count(*) from enrollments group by challenge_id $$;

alter table profiles enable row level security;
alter table challenges enable row level security;
alter table enrollments enable row level security;
alter table submissions enable row level security;

create policy "read own profile" on profiles for select to authenticated using (id = auth.uid() or is_admin());
create policy "read challenges" on challenges for select to authenticated using (true);
create policy "admin creates challenges" on challenges for insert to authenticated with check (is_admin());
create policy "read own enrollments" on enrollments for select to authenticated using (user_id = auth.uid() or is_admin());
create policy "read own submissions" on submissions for select to authenticated using (user_id = auth.uid() or is_admin());

grant select on profiles, challenges, enrollments, submissions to authenticated;
grant insert on challenges to authenticated;
revoke execute on function join_challenge(uuid), challenge_counts() from public, anon;
grant execute on function join_challenge(uuid), challenge_counts() to authenticated;
