# LearnSphere — Online Learning Platform

**Tagline:** *Learn Today. Lead Tomorrow.*

LearnSphere is a full-stack online education platform built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, and **Supabase** (Auth, PostgreSQL, Row Level Security, and Storage).

---

## Key Features

- **Public Experience:** Landing page with clearly labeled demonstration metrics, Course Explorer with search/category/difficulty/price filters and sorting, dedicated Course Details pages with lesson previews, About Us, Contact form, and Public Certificate Verification (`/verify/[certificateId]`).
- **Authentication & RBAC:** Sign Up (Student or Instructor application), Login, Forgot Password, Reset Password, Email Verification, and cookie-based middleware route protection.
- **Student Workspace:** Personalized Dashboard with weekly activity chart, Continue Learning, My Courses (All / In Progress / Completed / Saved), Profile & Avatar Upload, Video Learning Player with lesson completion & notes, Interactive Timed Quizzes with server-side grading, Assignments, and downloadable PDF Certificates.
- **Instructor Studio:** Course analytics, course builder (thumbnails, modules, video lessons, learning materials, quizzes, assignments), and student feedback view.
- **Admin Console:** Platform KPIs, user management & instructor application approvals, course moderation, content reports queue, category management, and platform settings.

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.local.example` to `.env.local`:
```bash
cp .env.local.example .env.local
```
Fill in your Supabase project credentials:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-side only; never expose to client code)
- `NEXT_PUBLIC_APP_URL` (e.g. `http://localhost:3000`)

### 3. Run Database Migrations & Seed Data
In your Supabase Dashboard → **SQL Editor**, run in order:
1. `supabase/migrations/001_schema.sql` (15 core tables + supporting tables + `issue_course_certificate` RPC)
2. `supabase/migrations/002_rls_and_storage.sql` (Row Level Security policies & Storage buckets)
3. `supabase/seed.sql` (7 categories + 7 flagship demonstration courses, lessons, quizzes, assignments, and demo reviews)

In Supabase Dashboard → **Authentication → URL Configuration**:
- Set **Site URL** to `http://localhost:3000`
- Add `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/reset-password` to **Redirect URLs**.

### 4. Promote Your First Admin Account
After signing up via `/auth/signup`, promote your account in Supabase SQL Editor:
```sql
update public.profiles
set role = 'admin', instructor_status = 'approved'
where email = 'your-email@example.com';
```

### 5. Run Development Server
```bash
npm run dev
```
Open `http://localhost:3000`.

---

## Production Build & Deployment (Vercel)

1. Push the repository to GitHub/GitLab.
2. Import the project in **Vercel**.
3. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `NEXT_PUBLIC_APP_URL` in Vercel Environment Variables.
4. Update Supabase Auth **Site URL** and **Redirect URLs** to match your production domain.
5. Deploy.
