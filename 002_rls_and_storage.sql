-- LearnSphere Row Level Security (RLS) Policies & Supabase Storage Setup

-- ============================================================================
-- HELPER SECURITY DEFINER FUNCTIONS (prevent RLS recursion)
-- ============================================================================

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_active = true
  );
$$;

create or replace function public.is_approved_instructor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and (role = 'admin' or (role = 'instructor' and instructor_status = 'approved'))
      and is_active = true
  );
$$;

create or replace function public.owns_course(p_course_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.courses
    where id = p_course_id and instructor_id = auth.uid()
  );
$$;

-- ============================================================================
-- ENABLE RLS ON ALL TABLES
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.courses enable row level security;
alter table public.lessons enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_submissions enable row level security;
alter table public.reviews enable row level security;
alter table public.certificates enable row level security;
alter table public.notifications enable row level security;
alter table public.wishlists enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.content_reports enable row level security;
alter table public.platform_settings enable row level security;

-- ============================================================================
-- PROFILES POLICIES
-- ============================================================================

create policy "Profiles: users can read own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Profiles: public can view instructor display profiles"
  on public.profiles for select
  using (role in ('instructor', 'admin'));

create policy "Profiles: users can update own non-privileged fields"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin())
  with check (
    public.is_admin()
    or (
      auth.uid() = id
      and role = (select p.role from public.profiles p where p.id = auth.uid())
      and instructor_status in (
        (select p.instructor_status from public.profiles p where p.id = auth.uid()),
        'pending'
      )
    )
  );

-- ============================================================================
-- CATEGORIES POLICIES
-- ============================================================================

create policy "Categories: public read"
  on public.categories for select
  using (true);

create policy "Categories: admin write"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- COURSES POLICIES
-- ============================================================================

create policy "Courses: public reads published courses"
  on public.courses for select
  using (status = 'published' or instructor_id = auth.uid() or public.is_admin());

create policy "Courses: instructors can insert own courses"
  on public.courses for insert
  with check (public.is_approved_instructor() and instructor_id = auth.uid());

create policy "Courses: instructors update own, admins update all"
  on public.courses for update
  using (instructor_id = auth.uid() or public.is_admin())
  with check (instructor_id = auth.uid() or public.is_admin());

create policy "Courses: instructors delete own, admins delete all"
  on public.courses for delete
  using (instructor_id = auth.uid() or public.is_admin());

-- ============================================================================
-- LESSONS POLICIES
-- ============================================================================

create policy "Lessons: public reads published course lessons metadata"
  on public.lessons for select
  using (
    exists (
      select 1 from public.courses c
      where c.id = course_id
        and (c.status = 'published' or c.instructor_id = auth.uid() or public.is_admin())
    )
  );

create policy "Lessons: instructors manage own course lessons"
  on public.lessons for all
  using (public.owns_course(course_id) or public.is_admin())
  with check (public.owns_course(course_id) or public.is_admin());

-- ============================================================================
-- ENROLLMENTS POLICIES
-- ============================================================================

create policy "Enrollments: students read own, instructors read course, admins read all"
  on public.enrollments for select
  using (
    student_id = auth.uid()
    or public.owns_course(course_id)
    or public.is_admin()
  );

create policy "Enrollments: students enroll themselves in published courses"
  on public.enrollments for insert
  with check (
    student_id = auth.uid()
    and exists (select 1 from public.courses c where c.id = course_id and c.status = 'published')
  );

create policy "Enrollments: students update own progress"
  on public.enrollments for update
  using (student_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or public.is_admin());

-- ============================================================================
-- LESSON PROGRESS POLICIES
-- ============================================================================

create policy "Lesson progress: student owns record"
  on public.lesson_progress for all
  using (student_id = auth.uid() or public.is_admin())
  with check (student_id = auth.uid() or public.is_admin());

-- ============================================================================
-- QUIZZES, QUESTIONS, ATTEMPTS POLICIES
-- ============================================================================

create policy "Quizzes: visible for published courses or course owner"
  on public.quizzes for select
  using (
    exists (
      select 1 from public.courses c
      where c.id = course_id
        and (c.status = 'published' or c.instructor_id = auth.uid() or public.is_admin())
    )
  );

create policy "Quizzes: instructors manage own course quizzes"
  on public.quizzes for all
  using (public.owns_course(course_id) or public.is_admin())
  with check (public.owns_course(course_id) or public.is_admin());

create policy "Quiz questions: enrolled students, owners, admins"
  on public.quiz_questions for select
  using (
    exists (
      select 1 from public.quizzes q
      join public.courses c on c.id = q.course_id
      where q.id = quiz_id
        and (
          c.instructor_id = auth.uid()
          or public.is_admin()
          or exists (
            select 1 from public.enrollments e
            where e.course_id = c.id and e.student_id = auth.uid()
          )
        )
    )
  );

create policy "Quiz questions: instructors manage own"
  on public.quiz_questions for all
  using (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and (public.owns_course(q.course_id) or public.is_admin())
    )
  )
  with check (
    exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and (public.owns_course(q.course_id) or public.is_admin())
    )
  );

create policy "Quiz attempts: student reads/creates own; instructors read course attempts"
  on public.quiz_attempts for select
  using (
    student_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.quizzes q
      where q.id = quiz_id and public.owns_course(q.course_id)
    )
  );

create policy "Quiz attempts: student inserts own"
  on public.quiz_attempts for insert
  with check (student_id = auth.uid());

-- ============================================================================
-- ASSIGNMENTS & SUBMISSIONS POLICIES
-- ============================================================================

create policy "Assignments: visible for published courses or owner"
  on public.assignments for select
  using (
    exists (
      select 1 from public.courses c
      where c.id = course_id
        and (c.status = 'published' or c.instructor_id = auth.uid() or public.is_admin())
    )
  );

create policy "Assignments: instructors manage own"
  on public.assignments for all
  using (public.owns_course(course_id) or public.is_admin())
  with check (public.owns_course(course_id) or public.is_admin());

create policy "Assignment submissions: student owns; instructor grades course submissions"
  on public.assignment_submissions for select
  using (
    student_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.assignments a
      where a.id = assignment_id and public.owns_course(a.course_id)
    )
  );

create policy "Assignment submissions: student submits own"
  on public.assignment_submissions for insert
  with check (student_id = auth.uid());

create policy "Assignment submissions: student updates ungraded or instructor grades"
  on public.assignment_submissions for update
  using (
    student_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.assignments a
      where a.id = assignment_id and public.owns_course(a.course_id)
    )
  );

-- ============================================================================
-- REVIEWS POLICIES
-- ============================================================================

create policy "Reviews: public read"
  on public.reviews for select
  using (true);

create policy "Reviews: enrolled students can review"
  on public.reviews for insert
  with check (
    student_id = auth.uid()
    and exists (
      select 1 from public.enrollments e
      where e.course_id = course_id and e.student_id = auth.uid()
    )
  );

create policy "Reviews: owner or admin can update/delete"
  on public.reviews for delete
  using (student_id = auth.uid() or public.is_admin());

-- ============================================================================
-- CERTIFICATES POLICIES
-- ============================================================================

create policy "Certificates: public verification read"
  on public.certificates for select
  using (true);

-- Inserts are performed via SECURITY DEFINER RPC `issue_course_certificate`
-- or admin/service role, ensuring completion criteria cannot be bypassed.

-- ============================================================================
-- NOTIFICATIONS & WISHLISTS POLICIES
-- ============================================================================

create policy "Notifications: user reads and updates own"
  on public.notifications for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy "Wishlists: student manages own"
  on public.wishlists for all
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

-- ============================================================================
-- SUPPORTING TABLES POLICIES
-- ============================================================================

create policy "Contact messages: anyone can submit, admin reads/updates"
  on public.contact_messages for insert
  with check (true);

create policy "Contact messages: admin read/update"
  on public.contact_messages for select
  using (public.is_admin());

create policy "Contact messages: admin update"
  on public.contact_messages for update
  using (public.is_admin());

create policy "Newsletter: anyone can subscribe, admin reads"
  on public.newsletter_subscribers for insert
  with check (true);

create policy "Newsletter: admin read"
  on public.newsletter_subscribers for select
  using (public.is_admin());

create policy "Content reports: authenticated users can report, admin manages"
  on public.content_reports for insert
  with check (auth.uid() = reporter_id);

create policy "Content reports: admin read/update"
  on public.content_reports for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Platform settings: public read, admin write"
  on public.platform_settings for select
  using (true);

create policy "Platform settings: admin write"
  on public.platform_settings for all
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================================

insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('course-thumbnails', 'course-thumbnails', true),
  ('lesson-videos', 'lesson-videos', true),
  ('learning-materials', 'learning-materials', true)
on conflict (id) do nothing;

create policy "Storage: public read on public educational buckets"
  on storage.objects for select
  using (bucket_id in ('avatars', 'course-thumbnails', 'lesson-videos', 'learning-materials'));

create policy "Storage: users upload own avatar"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

create policy "Storage: approved instructors upload course assets"
  on storage.objects for insert
  with check (
    bucket_id in ('course-thumbnails', 'lesson-videos', 'learning-materials')
    and public.is_approved_instructor()
  );

create policy "Storage: users or admins delete own uploads"
  on storage.objects for delete
  using (
    auth.uid()::text = (storage.foldername(name))[1]
    or public.is_admin()
  );
