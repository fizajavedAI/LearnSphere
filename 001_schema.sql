-- LearnSphere Database Schema (PostgreSQL / Supabase)
-- Creates all 15 core educational tables + supporting operational tables,
-- indexes, updated_at triggers, auth profile trigger, and certificate verification RPC.

create extension if not exists "pgcrypto";

-- ============================================================================
-- UTILITY FUNCTIONS & TRIGGERS
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ============================================================================
-- 1. PROFILES
-- ============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  avatar_url text,
  bio text default '',
  headline text default '',
  role text not null default 'student' check (role in ('student', 'instructor', 'admin')),
  instructor_status text not null default 'none' check (instructor_status in ('none', 'pending', 'approved', 'rejected')),
  learning_interests text[] not null default '{}',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_instructor_status on public.profiles(instructor_status);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create profile on Supabase Auth signup.
-- Never trusts client-supplied 'admin' role; instructor requests enter 'pending' approval.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_role text;
  v_instructor_status text := 'none';
begin
  requested_role := coalesce(new.raw_user_meta_data->>'requested_role', 'student');
  if requested_role = 'instructor' then
    v_instructor_status := 'pending';
  end if;

  insert into public.profiles (id, full_name, email, role, instructor_status)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    'student',
    v_instructor_status
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 2. CATEGORIES
-- ============================================================================

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  icon text not null default 'BookOpen',
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_categories_slug on public.categories(slug);

create trigger trg_categories_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 3. COURSES
-- ============================================================================

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  instructor_id uuid references public.profiles(id) on delete set null,
  instructor_display_name text not null default 'LearnSphere Faculty',
  category_id uuid references public.categories(id) on delete set null,
  title text not null,
  slug text not null unique,
  subtitle text not null default '',
  description text not null,
  thumbnail_url text not null default '',
  difficulty text not null default 'Beginner' check (difficulty in ('Beginner', 'Intermediate', 'Advanced')),
  price numeric(10, 2) not null default 0 check (price >= 0),
  is_free boolean not null default true,
  duration_minutes integer not null default 0 check (duration_minutes >= 0),
  learning_objectives text[] not null default '{}',
  prerequisites text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  rating_avg numeric(3, 2) not null default 0,
  rating_count integer not null default 0,
  enrollment_count integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_courses_slug on public.courses(slug);
create index if not exists idx_courses_category on public.courses(category_id);
create index if not exists idx_courses_instructor on public.courses(instructor_id);
create index if not exists idx_courses_status on public.courses(status);

create trigger trg_courses_updated_at
  before update on public.courses
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 4. LESSONS
-- ============================================================================

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  module_title text not null default 'Module 1: Getting Started',
  title text not null,
  slug text not null,
  description text not null default '',
  video_url text not null default '',
  duration_seconds integer not null default 300 check (duration_seconds >= 0),
  position integer not null default 1,
  is_preview boolean not null default false,
  resources jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (course_id, slug)
);

create index if not exists idx_lessons_course_pos on public.lessons(course_id, position);

create trigger trg_lessons_updated_at
  before update on public.lessons
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 5. ENROLLMENTS
-- ============================================================================

create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'completed', 'dropped')),
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  last_lesson_id uuid references public.lessons(id) on delete set null,
  enrolled_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (student_id, course_id)
);

create index if not exists idx_enrollments_student on public.enrollments(student_id);
create index if not exists idx_enrollments_course on public.enrollments(course_id);

create trigger trg_enrollments_updated_at
  before update on public.enrollments
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 6. LESSON PROGRESS
-- ============================================================================

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed boolean not null default false,
  watched_seconds integer not null default 0 check (watched_seconds >= 0),
  notes text not null default '',
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (student_id, lesson_id)
);

create index if not exists idx_lesson_progress_student_course on public.lesson_progress(student_id, course_id);

create trigger trg_lesson_progress_updated_at
  before update on public.lesson_progress
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 7. QUIZZES
-- ============================================================================

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  description text not null default '',
  time_limit_minutes integer not null default 15 check (time_limit_minutes > 0),
  passing_score integer not null default 70 check (passing_score between 0 and 100),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_quizzes_course on public.quizzes(course_id);

create trigger trg_quizzes_updated_at
  before update on public.quizzes
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 8. QUIZ QUESTIONS
-- ============================================================================

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  question_text text not null,
  question_type text not null default 'multiple_choice' check (question_type in ('multiple_choice', 'true_false')),
  options jsonb not null default '[]'::jsonb,
  correct_answer text not null,
  explanation text not null default '',
  points integer not null default 1 check (points > 0),
  position integer not null default 1,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_quiz_questions_quiz on public.quiz_questions(quiz_id, position);

create trigger trg_quiz_questions_updated_at
  before update on public.quiz_questions
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 9. QUIZ ATTEMPTS
-- ============================================================================

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  answers jsonb not null default '{}'::jsonb,
  score_percent integer not null default 0 check (score_percent between 0 and 100),
  earned_points integer not null default 0,
  total_points integer not null default 0,
  passed boolean not null default false,
  started_at timestamptz not null default timezone('utc', now()),
  submitted_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_quiz_attempts_student_quiz on public.quiz_attempts(student_id, quiz_id);

create trigger trg_quiz_attempts_updated_at
  before update on public.quiz_attempts
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 10. ASSIGNMENTS
-- ============================================================================

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  title text not null,
  description text not null,
  due_days integer not null default 7 check (due_days > 0),
  max_points integer not null default 100 check (max_points > 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_assignments_course on public.assignments(course_id);

create trigger trg_assignments_updated_at
  before update on public.assignments
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 11. ASSIGNMENT SUBMISSIONS
-- ============================================================================

create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  submission_text text not null default '',
  attachment_url text,
  status text not null default 'submitted' check (status in ('submitted', 'graded', 'needs_revision')),
  grade integer check (grade >= 0),
  feedback text not null default '',
  submitted_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (assignment_id, student_id)
);

create index if not exists idx_assignment_submissions_student on public.assignment_submissions(student_id);

create trigger trg_assignment_submissions_updated_at
  before update on public.assignment_submissions
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 12. REVIEWS
-- ============================================================================

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete set null,
  reviewer_name text not null default 'LearnSphere Learner',
  rating integer not null check (rating between 1 and 5),
  comment text not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_reviews_course on public.reviews(course_id);

create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 13. CERTIFICATES
-- ============================================================================

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  certificate_code text not null unique,
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  student_name text not null,
  course_title text not null,
  instructor_name text not null,
  issued_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (student_id, course_id)
);

create index if not exists idx_certificates_code on public.certificates(certificate_code);
create index if not exists idx_certificates_student on public.certificates(student_id);

create trigger trg_certificates_updated_at
  before update on public.certificates
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 14. NOTIFICATIONS
-- ============================================================================

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'info' check (type in ('info', 'success', 'warning', 'achievement')),
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_notifications_user_read on public.notifications(user_id, is_read);

create trigger trg_notifications_updated_at
  before update on public.notifications
  for each row execute function public.set_updated_at();

-- ============================================================================
-- 15. WISHLISTS
-- ============================================================================

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (student_id, course_id)
);

create index if not exists idx_wishlists_student on public.wishlists(student_id);

create trigger trg_wishlists_updated_at
  before update on public.wishlists
  for each row execute function public.set_updated_at();

-- ============================================================================
-- SUPPORTING PLATFORM TABLES (CONTACT, NEWSLETTER, REPORTS, SETTINGS)
-- ============================================================================

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_contact_messages_updated_at
  before update on public.contact_messages
  for each row execute function public.set_updated_at();

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_newsletter_updated_at
  before update on public.newsletter_subscribers
  for each row execute function public.set_updated_at();

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  course_id uuid references public.courses(id) on delete cascade,
  reason text not null,
  details text not null default '',
  status text not null default 'open' check (status in ('open', 'dismissed', 'resolved')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_content_reports_updated_at
  before update on public.content_reports
  for each row execute function public.set_updated_at();

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_platform_settings_updated_at
  before update on public.platform_settings
  for each row execute function public.set_updated_at();

-- ============================================================================
-- DOMAIN RPC: VERIFIED CERTIFICATE ISSUANCE
-- Only issues a certificate when all lessons are completed AND all course quizzes passed.
-- ============================================================================

create or replace function public.issue_course_certificate(p_course_id uuid)
returns public.certificates
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_existing public.certificates;
  v_total_lessons integer;
  v_completed_lessons integer;
  v_total_quizzes integer;
  v_passed_quizzes integer;
  v_student_name text;
  v_course_title text;
  v_instructor_name text;
  v_cert_code text;
  v_created public.certificates;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select * into v_existing
  from public.certificates
  where student_id = v_user_id and course_id = p_course_id;

  if found then
    return v_existing;
  end if;

  if not exists (
    select 1 from public.enrollments
    where student_id = v_user_id and course_id = p_course_id
  ) then
    raise exception 'You must be enrolled in this course to earn a certificate';
  end if;

  select count(*) into v_total_lessons
  from public.lessons where course_id = p_course_id;

  if v_total_lessons = 0 then
    raise exception 'This course has no lessons configured yet';
  end if;

  select count(*) into v_completed_lessons
  from public.lesson_progress
  where student_id = v_user_id and course_id = p_course_id and completed = true;

  if v_completed_lessons < v_total_lessons then
    raise exception 'Complete all % lessons before claiming your certificate (% completed)', v_total_lessons, v_completed_lessons;
  end if;

  select count(*) into v_total_quizzes
  from public.quizzes where course_id = p_course_id;

  if v_total_quizzes > 0 then
    select count(distinct q.id) into v_passed_quizzes
    from public.quizzes q
    join public.quiz_attempts qa on qa.quiz_id = q.id
    where q.course_id = p_course_id
      and qa.student_id = v_user_id
      and qa.passed = true;

    if v_passed_quizzes < v_total_quizzes then
      raise exception 'Pass all required course quizzes before claiming your certificate (% of % passed)', v_passed_quizzes, v_total_quizzes;
    end if;
  end if;

  select full_name into v_student_name from public.profiles where id = v_user_id;
  select title, instructor_display_name into v_course_title, v_instructor_name from public.courses where id = p_course_id;

  v_cert_code := 'LS-' || to_char(timezone('utc', now()), 'YYYY') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));

  insert into public.certificates (certificate_code, student_id, course_id, student_name, course_title, instructor_name)
  values (v_cert_code, v_user_id, p_course_id, coalesce(v_student_name, 'LearnSphere Graduate'), v_course_title, v_instructor_name)
  returning * into v_created;

  update public.enrollments
  set status = 'completed', progress_percent = 100, completed_at = coalesce(completed_at, timezone('utc', now()))
  where student_id = v_user_id and course_id = p_course_id;

  insert into public.notifications (user_id, title, message, type, link)
  values (
    v_user_id,
    'Certificate Earned!',
    'Congratulations! Your certificate for "' || v_course_title || '" is ready to download and verify.',
    'achievement',
    '/dashboard/certificates'
  );

  return v_created;
end;
$$;
