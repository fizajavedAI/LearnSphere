export type UserRole = "student" | "instructor" | "admin";
export type InstructorStatus = "none" | "pending" | "approved" | "rejected";
export type CourseDifficulty = "Beginner" | "Intermediate" | "Advanced";
export type CourseStatus = "draft" | "published" | "archived";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  bio: string;
  headline: string;
  role: UserRole;
  instructor_status: InstructorStatus;
  learning_interests: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  display_order: number;
}

export interface LessonResource {
  name: string;
  url: string;
  size: string;
}

export interface Lesson {
  id: string;
  course_id: string;
  module_title: string;
  title: string;
  slug: string;
  description: string;
  video_url: string;
  duration_seconds: number;
  position: number;
  is_preview: boolean;
  resources: LessonResource[];
}

export interface Course {
  id: string;
  instructor_id: string | null;
  instructor_display_name: string;
  category_id: string | null;
  category?: Category | null;
  title: string;
  slug: string;
  subtitle: string;
  description: string;
  thumbnail_url: string;
  difficulty: CourseDifficulty;
  price: number;
  is_free: boolean;
  duration_minutes: number;
  learning_objectives: string[];
  prerequisites: string[];
  status: CourseStatus;
  is_featured: boolean;
  is_demo: boolean;
  rating_avg: number;
  rating_count: number;
  enrollment_count: number;
  lessons_count?: number;
  created_at: string;
  updated_at: string;
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  status: "active" | "completed" | "dropped";
  progress_percent: number;
  last_lesson_id: string | null;
  enrolled_at: string;
  completed_at: string | null;
  course?: Course;
}

export interface LessonProgress {
  id: string;
  student_id: string;
  course_id: string;
  lesson_id: string;
  completed: boolean;
  watched_seconds: number;
  notes: string;
  completed_at: string | null;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  question_text: string;
  question_type: "multiple_choice" | "true_false";
  options: string[];
  correct_answer?: string;
  explanation?: string;
  points: number;
  position: number;
}

export interface Quiz {
  id: string;
  course_id: string;
  lesson_id: string | null;
  title: string;
  description: string;
  time_limit_minutes: number;
  passing_score: number;
  questions?: QuizQuestion[];
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  answers: Record<string, string>;
  score_percent: number;
  earned_points: number;
  total_points: number;
  passed: boolean;
  started_at: string;
  submitted_at: string;
}

export interface Assignment {
  id: string;
  course_id: string;
  lesson_id: string | null;
  title: string;
  description: string;
  due_days: number;
  max_points: number;
}

export interface AssignmentSubmission {
  id: string;
  assignment_id: string;
  student_id: string;
  submission_text: string;
  attachment_url: string | null;
  status: "submitted" | "graded" | "needs_revision";
  grade: number | null;
  feedback: string;
  submitted_at: string;
}

export interface Review {
  id: string;
  course_id: string;
  student_id: string | null;
  reviewer_name: string;
  rating: number;
  comment: string;
  is_demo: boolean;
  created_at: string;
}

export interface Certificate {
  id: string;
  certificate_code: string;
  student_id: string;
  course_id: string;
  student_name: string;
  course_title: string;
  instructor_name: string;
  issued_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "achievement";
  link: string | null;
  is_read: boolean;
  created_at: string;
}
