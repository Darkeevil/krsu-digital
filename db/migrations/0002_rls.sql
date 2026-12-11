-- Row Level Security. The API connects as role `app_api` and sets per-request context:
--   select set_config('app.user_id', '<uuid>', true); select set_config('app.perms', 'alumni.directory,...', true);
-- Supabase variant: replace current_setting('app.user_id') with auth.uid().

create or replace function app_uid() returns uuid language sql stable as $$ select nullif(current_setting('app.user_id', true), '')::uuid $$;
create or replace function app_can(p text) returns boolean language sql stable as $$ select p = any(string_to_array(coalesce(current_setting('app.perms', true), ''), ',')) $$;

alter table alumni_profiles enable row level security;
alter table alumni_privacy_settings enable row level security;
alter table alumni_applications enable row level security;
alter table connection_requests enable row level security;
alter table mentorship_requests enable row level security;
alter table event_registrations enable row level security;
alter table notifications enable row level security;
alter table audit_logs enable row level security;
alter table contact_requests enable row level security;

-- Directory: listed profiles to users with alumni.directory; own profile always; managers see all.
create policy alumni_read on alumni_profiles for select using (
  user_id = app_uid() or app_can('alumni.applications')
  or (app_can('alumni.directory') and deleted_at is null and exists (select 1 from alumni_privacy_settings s where s.alumni_id = id and s.listed)));
create policy alumni_write_own on alumni_profiles for update using (user_id = app_uid());
-- Contacts are never selected by the directory API; the view below is what it queries.
create view alumni_directory as
  select a.id, a.graduation_year, a.faculty_id, a.program_name, a.country_code, a.industry, a.position, a.skills, a.interests, a.is_verified,
         case when s.show_company then a.company end as company, case when s.show_city then a.city end as city, p.full_name
  from alumni_profiles a join alumni_privacy_settings s on s.alumni_id = a.id left join profiles p on p.user_id = a.user_id
  where s.listed and a.deleted_at is null;

create policy privacy_own on alumni_privacy_settings using (exists (select 1 from alumni_profiles a where a.id = alumni_id and a.user_id = app_uid()));

create policy apps_insert on alumni_applications for insert with check (true);
create policy apps_read on alumni_applications for select using (user_id = app_uid() or app_can('alumni.applications'));
create policy apps_manage on alumni_applications for update using (app_can('alumni.applications'));

create policy conn_rw on connection_requests using (from_user = app_uid() or exists (select 1 from alumni_profiles a where a.id = to_alumni and a.user_id = app_uid()));
create policy mentor_rw on mentorship_requests using (requester_id = app_uid() or exists (select 1 from alumni_profiles a where a.id = mentor_id and a.user_id = app_uid()));
create policy reg_own on event_registrations using (user_id = app_uid() or app_can('event.manage'));
create policy notif_own on notifications using (user_id = app_uid());
create policy audit_read on audit_logs for select using (app_can('audit.view'));
create policy audit_insert on audit_logs for insert with check (true);
create policy contact_insert on contact_requests for insert with check (true);
create policy contact_read on contact_requests for select using (app_can('alumni.applications'));

-- audit_logs is append-only for the API role
revoke update, delete on audit_logs from public;
