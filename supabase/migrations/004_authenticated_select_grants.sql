grant usage on schema public to authenticated, service_role;
grant select on public.profiles, public.exercises, public.attempts, public.video_submissions to authenticated;
grant select on public.profiles, public.exercises to service_role;
grant insert on public.video_submissions to service_role;
