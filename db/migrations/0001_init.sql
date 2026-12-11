-- KRSU Digital University — initial schema (PostgreSQL 15+)
-- Conventions: uuid PKs, created_at/updated_at, is_demo flag on content tables (bulk demo cleanup),
-- soft-delete via deleted_at where retention rules apply. RLS policies in 0002_rls.sql.

-- gen_random_uuid() is built into PostgreSQL 13+, no pgcrypto needed
create extension if not exists pg_trgm;   -- typo-tolerant search
create extension if not exists citext;

create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ───────────── Identity ─────────────
create table users (
  id uuid primary key default gen_random_uuid(),
  email citext unique not null,
  external_subject text unique,            -- SSO subject (OIDC/SAML); no local passwords
  status text not null default 'active' check (status in ('active','blocked','deleted')),
  mfa_enabled boolean not null default false,
  last_login_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create table profiles (
  user_id uuid primary key references users(id) on delete cascade,
  full_name text not null,
  phone text,
  locale text not null default 'ru' check (locale in ('ru','ky','en')),
  avatar_asset_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table roles (id smallserial primary key, code text unique not null, title text not null);
create table permissions (id smallserial primary key, code text unique not null, description text);
create table role_permissions (role_id smallint references roles(id) on delete cascade, permission_id smallint references permissions(id) on delete cascade, primary key (role_id, permission_id));
create table user_roles (
  user_id uuid references users(id) on delete cascade,
  role_id smallint references roles(id) on delete restrict,
  scope_faculty_id uuid,                    -- faculty_editor is scoped to one unit
  granted_by uuid references users(id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role_id)
);
create table user_consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  kind text not null check (kind in ('privacy_policy','analytics','directory_listing','marketing')),
  granted boolean not null,
  policy_version text not null,
  created_at timestamptz not null default now()
);
create index on user_consents (user_id, kind, created_at desc);

-- ───────────── Structure & education ─────────────
create table faculties (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  kind text not null check (kind in ('institute','academy','college','research','school')),
  address text, email citext, source_url text,
  sort smallint not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table departments (
  id uuid primary key default gen_random_uuid(),
  faculty_id uuid not null references faculties(id) on delete cascade,
  name text not null, sort smallint not null default 0,
  is_demo boolean not null default false
);
create table educational_programs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  code text not null,
  faculty_id uuid not null references faculties(id) on delete restrict,
  department_id uuid references departments(id) on delete set null,
  level text not null check (level in ('college','bachelor','specialist','master','postgraduate','residency','phd','continuing')),
  duration_years numeric(3,1) not null check (duration_years > 0),
  study_form text not null check (study_form in ('full_time','part_time','distance','blended')),
  tuition_kgs integer check (tuition_kgs >= 0),       -- null = not confirmed
  tuition_confirmed boolean not null default false,
  budget_places boolean,                              -- null = no confirmed data
  is_international boolean not null default false,
  status text not null default 'draft',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on educational_programs (faculty_id);
create index on educational_programs (level, study_form);
create table program_translations (
  program_id uuid references educational_programs(id) on delete cascade,
  locale text check (locale in ('ru','ky','en')),
  title text not null, description text, qualification text, requirements text, careers text[],
  is_verified boolean not null default false,          -- unverified translations shown as draft
  primary key (program_id, locale)
);
create index program_title_trgm on program_translations using gin (title gin_trgm_ops);

-- ───────────── CMS ─────────────
create type workflow_status as enum ('draft','review','approved','scheduled','published','archived');
create table university_pages (
  id uuid primary key default gen_random_uuid(),
  path text unique not null,
  locale text not null default 'ru',
  title text not null, seo_title text, seo_description text,
  status workflow_status not null default 'draft',
  publish_at timestamptz, source_url text,
  owner_faculty_id uuid references faculties(id) on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references university_pages(id) on delete cascade,
  kind text not null,                         -- 'stats','quick_links','news', ...
  sort smallint not null, hidden boolean not null default false,
  data jsonb not null default '{}'
);
create index on page_sections (page_id, sort);
create table menus (id uuid primary key default gen_random_uuid(), code text unique not null);
create table menu_items (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references menus(id) on delete cascade,
  parent_id uuid references menu_items(id) on delete cascade,
  label jsonb not null,                       -- {"ru":"…","ky":"…","en":"…"}
  href text not null, sort smallint not null default 0
);
create table media_assets (
  id uuid primary key default gen_random_uuid(),
  storage_key text unique not null, mime text not null, bytes integer not null check (bytes <= 26214400),
  alt jsonb, license text not null, source text, author text,   -- image rights registry
  is_public boolean not null default true,
  uploaded_by uuid references users(id), created_at timestamptz not null default now()
);
create table documents (
  id uuid primary key default gen_random_uuid(),
  title text not null, category text not null, asset_id uuid references media_assets(id) on delete restrict,
  access text not null default 'public' check (access in ('public','authenticated','staff')),
  valid_from date, source_url text, is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create table news_categories (id smallserial primary key, slug text unique not null, title jsonb not null);
create table news (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, category_id smallint references news_categories(id),
  title text not null, lead text, body jsonb, cover_asset_id uuid references media_assets(id),
  author text, source_url text, is_official boolean not null default false,
  status workflow_status not null default 'draft', publish_at timestamptz,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on news (status, publish_at desc);
create index news_title_trgm on news using gin (title gin_trgm_ops);
create table content_versions (               -- change history + restore for any CMS entity
  id bigserial primary key,
  entity text not null, entity_id uuid not null,
  snapshot jsonb not null, status workflow_status not null,
  author_id uuid references users(id), created_at timestamptz not null default now()
);
create index on content_versions (entity, entity_id, created_at desc);
create table site_settings (key text primary key, value jsonb not null, updated_by uuid references users(id), updated_at timestamptz not null default now());

-- ───────────── Research & international ─────────────
create table research_projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, title text not null, area text not null,
  faculty_id uuid references faculties(id) on delete set null,
  lead_name text, team_size smallint, period daterange,
  partners text[], results text, orcid_ids text[],
  status text not null default 'active', is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create table international_partners (
  id uuid primary key default gen_random_uuid(),
  name text not null, country_code char(2) not null, lat numeric(8,5), lon numeric(8,5),
  cooperation text[] not null, agreement_until date, is_demo boolean not null default false
);
create index on international_partners (country_code);

-- ───────────── Alumni ─────────────
create table alumni_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references users(id) on delete cascade,
  graduation_year smallint not null check (graduation_year between 1993 and 2100),
  faculty_id uuid references faculties(id) on delete set null,
  program_name text not null,
  country_code char(2), city text, industry text, position text, company text,
  bio text, skills text[] not null default '{}', interests text[] not null default '{}',
  is_verified boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index on alumni_profiles (graduation_year);
create index on alumni_profiles (faculty_id);
create index on alumni_profiles (country_code);
create index alumni_skills_gin on alumni_profiles using gin (skills);
create table alumni_privacy_settings (
  alumni_id uuid primary key references alumni_profiles(id) on delete cascade,
  listed boolean not null default true,
  show_company boolean not null default true, show_city boolean not null default true,
  show_email boolean not null default false, show_phone boolean not null default false
);
create type application_status as enum ('draft','submitted','review','clarify','approved','rejected');
create table alumni_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  full_name text not null, phone text not null, email citext not null,
  graduation_year smallint not null, faculty_id uuid references faculties(id), program_name text not null,
  organization text not null, extra text,
  optional jsonb not null default '{}',     -- country, city, position, industry, skills, readiness flags
  status application_status not null default 'submitted',
  consent_id uuid references user_consents(id),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on alumni_applications (status, created_at desc);
create table alumni_verifications (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references alumni_applications(id) on delete cascade,
  registry_match text not null check (registry_match in ('match','partial','none','error')),
  action text not null check (action in ('review','clarify','approve','reject','comment')),
  comment text, actor_id uuid not null references users(id),
  created_at timestamptz not null default now()
);
create table alumni_memberships (
  id uuid primary key default gen_random_uuid(),
  alumni_id uuid not null references alumni_profiles(id) on delete cascade,
  status text not null check (status in ('active','suspended','revoked')),
  since date not null, card_token_hash text unique,    -- QR token stored hashed; revocable
  revoked_at timestamptz
);
create table alumni_clubs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, name text not null, region text not null, country_code char(2),
  description text, rules text, coordinator_id uuid references users(id),
  is_demo boolean not null default false, created_at timestamptz not null default now()
);
create table club_memberships (
  club_id uuid references alumni_clubs(id) on delete cascade,
  alumni_id uuid references alumni_profiles(id) on delete cascade,
  status text not null default 'requested' check (status in ('requested','member','rejected')),
  created_at timestamptz not null default now(),
  primary key (club_id, alumni_id)
);
create table alumni_stories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, alumni_id uuid references alumni_profiles(id) on delete set null,
  category text not null, title text not null, lead text, body jsonb,
  subject_consent_at timestamptz,          -- must be set before publish
  status workflow_status not null default 'draft', is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  constraint story_consent check (status <> 'published' or subject_consent_at is not null)
);
create table connection_requests (
  id uuid primary key default gen_random_uuid(),
  from_user uuid not null references users(id) on delete cascade,
  to_alumni uuid not null references alumni_profiles(id) on delete cascade,
  message text not null check (length(message) between 10 and 500),
  status text not null default 'pending' check (status in ('pending','accepted','declined','reported')),
  created_at timestamptz not null default now()
);
create unique index one_pending_request on connection_requests (from_user, to_alumni) where status = 'pending';
create index on connection_requests (from_user, created_at desc);   -- daily rate limit
create table user_blocks (blocker uuid references users(id) on delete cascade, blocked uuid references users(id) on delete cascade, created_at timestamptz not null default now(), primary key (blocker, blocked));

-- ───────────── Mentorship ─────────────
create table mentor_profiles (
  alumni_id uuid primary key references alumni_profiles(id) on delete cascade,
  topics text[] not null, formats text[] not null,
  available boolean not null default true, capacity smallint not null default 3 check (capacity between 0 and 10)
);
create table mentorship_requests (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references mentor_profiles(alumni_id) on delete cascade,
  requester_id uuid not null references users(id) on delete cascade,
  goal text not null, format text not null, is_quick_question boolean not null default false,
  status text not null default 'pending' check (status in ('pending','accepted','declined','done','reported')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on mentorship_requests (mentor_id, status);
create table mentorship_sessions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references mentorship_requests(id) on delete cascade,
  scheduled_at timestamptz, held boolean not null default false,
  feedback text, rating smallint check (rating between 1 and 5)
);

-- ───────────── Careers ─────────────
create table employers (
  id uuid primary key default gen_random_uuid(),
  name text not null, industry text, city text, website text,
  verified boolean not null default false, is_demo boolean not null default false
);
create table vacancies (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, employer_id uuid not null references employers(id) on delete cascade,
  title text not null, city text not null,
  work_format text not null check (work_format in ('office','remote','hybrid')),
  employment_type text not null check (employment_type in ('full_time','part_time','internship','practice')),
  salary text, requirements text[], description text not null,
  deadline date not null, apply_method text not null,
  status text not null default 'moderation' check (status in ('moderation','published','rejected','archived')),
  posted_by uuid references users(id), posted_as text check (posted_as in ('employer','alumni')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index on vacancies (status, deadline);
create table vacancy_applications (
  id uuid primary key default gen_random_uuid(),
  vacancy_id uuid not null references vacancies(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (vacancy_id, user_id)
);

-- ───────────── Events ─────────────
create table events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null, title text not null, category text not null, audience text not null,
  format text not null check (format in ('offline','online','hybrid')),
  place text, organizer text, starts_at timestamptz not null, ends_at timestamptz not null,
  capacity integer not null check (capacity >= 0), speakers text[], program jsonb, description text,
  status workflow_status not null default 'draft', is_demo boolean not null default false,
  check (ends_at > starts_at)
);
create index on events (starts_at);
create table event_registrations (
  event_id uuid references events(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  status text not null check (status in ('registered','cancelled','attended')),
  ticket_hash text unique,                 -- QR check-in token (hashed)
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create table event_waitlists (
  event_id uuid references events(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  position_at timestamptz not null default now(),
  primary key (event_id, user_id)
);

-- ───────────── Support, notifications, requests, audit ─────────────
create table support_projects (id uuid primary key default gen_random_uuid(), title text not null, category text not null, description text, status workflow_status not null default 'draft', is_demo boolean not null default false);
create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  kind text not null, payload jsonb not null default '{}', read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on notifications (user_id, read_at, created_at desc);
create table contact_requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('consultation','contact','story')),
  name text not null, email citext not null, data jsonb not null default '{}',
  consent_id uuid references user_consents(id), handled_at timestamptz,
  created_at timestamptz not null default now()
);
create table audit_logs (                     -- append-only; no update/delete grants
  id bigserial primary key,
  actor_id uuid references users(id), actor_role text not null,
  action text not null, entity text not null, entity_id text,
  ip inet, meta jsonb, created_at timestamptz not null default now()
);
create index on audit_logs (created_at desc);
create table analytics_daily (day date, event text, count integer not null default 0, primary key (day, event));  -- aggregated only

-- updated_at triggers
do $$ declare t text; begin
  foreach t in array array['users','profiles','faculties','educational_programs','university_pages','news','alumni_profiles','alumni_applications'] loop
    execute format('create trigger %I_touch before update on %I for each row execute function touch_updated_at()', t, t);
  end loop; end $$;

-- Demo cleanup helper: removes every synthetic record in one call
create or replace function purge_demo_data() returns void language sql as $$
  delete from mentorship_requests where is_demo; delete from vacancies where is_demo; delete from employers where is_demo;
  delete from alumni_applications where is_demo; delete from alumni_stories where is_demo; delete from alumni_clubs where is_demo;
  delete from alumni_profiles where is_demo; delete from events where is_demo; delete from news where is_demo;
  delete from research_projects where is_demo; delete from international_partners where is_demo; delete from support_projects where is_demo;
  delete from educational_programs where is_demo; delete from documents where is_demo; delete from departments where is_demo; delete from faculties where is_demo;
$$;
