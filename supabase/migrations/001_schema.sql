-- ============ GoKids English: schema + RLS + RPC ============

-- 1) Profiles (role: student | teacher)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  class_name text,
  role text not null default 'student' check (role in ('student','teacher')),
  created_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id, full_name, class_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)),
    new.raw_user_meta_data->>'class_name'
  );
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create function public.is_teacher() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'teacher');
$$;

-- 2) Exercises (nội dung công khai) + keys (đáp án, chỉ RPC đọc được)
create table public.exercises (
  id text primary key,                       -- vd: u1l1-fill
  unit int not null,
  lesson int not null,
  position int not null default 1,
  type text not null check (type in ('mcq','fill','reorder','video')),
  title text not null,
  instruction text not null default '',
  content jsonb not null
);

create table public.exercise_keys (
  exercise_id text primary key references public.exercises(id) on delete cascade,
  answer jsonb not null
);

-- 3) Attempts (chỉ ghi qua RPC) & video submissions (chỉ ghi qua Edge Function)
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id text not null references public.exercises(id) on delete cascade,
  score int not null,
  total int not null,
  answers jsonb not null,
  created_at timestamptz not null default now()
);
create index on public.attempts(user_id, exercise_id);

create table public.video_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  exercise_id text not null references public.exercises(id) on delete cascade,
  drive_file_id text not null,
  drive_url text not null,
  created_at timestamptz not null default now()
);
create index on public.video_submissions(user_id, exercise_id);

-- 4) RLS
alter table public.profiles enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_keys enable row level security;   -- không có policy => không ai đọc trực tiếp được
alter table public.attempts enable row level security;
alter table public.video_submissions enable row level security;

create policy "profiles: đọc của mình hoặc giáo viên" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_teacher());

-- Học sinh chỉ được đổi tên, không tự nâng quyền
create policy "profiles: sửa tên của mình" on public.profiles
  for update to authenticated using (id = auth.uid())
  with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

create policy "exercises: đã đăng nhập thì đọc" on public.exercises
  for select to authenticated using (true);
create policy "exercises: giáo viên quản lý" on public.exercises
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

create policy "attempts: đọc của mình hoặc giáo viên" on public.attempts
  for select to authenticated using (user_id = auth.uid() or public.is_teacher());
create policy "videos: đọc của mình hoặc giáo viên" on public.video_submissions
  for select to authenticated using (user_id = auth.uid() or public.is_teacher());

-- RLS controls which rows can be read; SQL grants allow the API role to query these tables.
grant usage on schema public to authenticated, service_role;
grant select on public.profiles, public.exercises, public.attempts, public.video_submissions to authenticated;
grant select on public.profiles, public.exercises to service_role;
grant insert on public.video_submissions to service_role;

-- 5) RPC chấm bài (đáp án nằm trên server)
create function public.grade_exercise(p_exercise_id text, p_answers jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare k jsonb; n int; s int := 0; i int;
begin
  if auth.uid() is null then raise exception 'Bạn cần đăng nhập'; end if;
  select answer into k from public.exercise_keys where exercise_id = p_exercise_id;
  if k is null then raise exception 'Bài này không chấm tự động'; end if;
  n := jsonb_array_length(k);
  for i in 0..n-1 loop
    if lower(trim(coalesce(p_answers->>i,''))) = lower(trim(k->>i)) then s := s + 1; end if;
  end loop;
  insert into public.attempts(user_id, exercise_id, score, total, answers)
  values (auth.uid(), p_exercise_id, s, n, p_answers);
  return jsonb_build_object('score', s, 'total', n, 'key', k);
end $$;

create function public.my_progress() returns table(exercise_id text, best int, total int)
language sql stable security invoker set search_path = public as $$
  select a.exercise_id, max(a.score)::int, max(a.total)::int from public.attempts a
  where a.user_id = auth.uid() group by a.exercise_id;
$$;

revoke all on function public.grade_exercise(text, jsonb) from public, anon;
revoke all on function public.my_progress() from public, anon;
grant execute on function public.grade_exercise(text, jsonb) to authenticated;
grant execute on function public.my_progress() to authenticated;

-- 6) Storage: bucket công khai "media" (ảnh/audio bài giảng); chỉ giáo viên được upload
insert into storage.buckets (id, name, public) values ('media','media', true) on conflict do nothing;
create policy "media: ai cũng xem được" on storage.objects for select using (bucket_id = 'media');
create policy "media: giáo viên quản lý" on storage.objects for all to authenticated
  using (bucket_id = 'media' and public.is_teacher()) with check (bucket_id = 'media' and public.is_teacher());
