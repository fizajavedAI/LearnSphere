import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  DEMO_CATEGORIES,
  DEMO_COURSES,
  buildDemoAssignment,
  buildDemoLessons,
  buildDemoQuiz,
  buildDemoReviews,
} from "@/lib/demo-catalog";
import type {
  Assignment,
  Category,
  Certificate,
  Course,
  Lesson,
  Profile,
  Quiz,
  Review,
} from "@/types/database";

export async function getCurrentUserProfile(): Promise<{
  user: { id: string; email: string } | null;
  profile: Profile | null;
  supabaseReady: boolean;
}> {
  if (!isSupabaseConfigured()) {
    return { user: null, profile: null, supabaseReady: false };
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return { user: null, profile: null, supabaseReady: false };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null, supabaseReady: true };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return {
    user: { id: user.id, email: user.email ?? "" },
    profile: (profile as Profile | null) ?? null,
    supabaseReady: true,
  };
}

export async function getCategories(): Promise<{ categories: Category[]; isDemoFallback: boolean }> {
  if (!isSupabaseConfigured()) {
    return { categories: DEMO_CATEGORIES, isDemoFallback: true };
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return { categories: DEMO_CATEGORIES, isDemoFallback: true };
  }

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("display_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return { categories: DEMO_CATEGORIES, isDemoFallback: true };
  }

  return { categories: data as Category[], isDemoFallback: false };
}

export async function getPublishedCourses(filters?: {
  search?: string;
  category?: string;
  difficulty?: string;
  price?: string;
  sort?: string;
}): Promise<{ courses: Course[]; isDemoFallback: boolean }> {
  let courses: Course[] = [];
  let isDemoFallback = true;

  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("courses")
        .select("*, category:categories(*), lessons(count)")
        .eq("status", "published")
        .order("is_featured", { ascending: false })
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        courses = data.map((row: Record<string, unknown>) => ({
          ...(row as unknown as Course),
          price: Number(row.price ?? 0),
          rating_avg: Number(row.rating_avg ?? 0),
          lessons_count: Array.isArray(row.lessons) && row.lessons[0]
            ? Number((row.lessons[0] as { count: number }).count)
            : 0,
        }));
        isDemoFallback = false;
      }
    }
  }

  if (courses.length === 0) {
    courses = DEMO_COURSES;
    isDemoFallback = true;
  }

  const q = filters?.search?.trim().toLowerCase() ?? "";
  const categorySlug = filters?.category?.trim().toLowerCase() ?? "";
  const difficulty = filters?.difficulty?.trim() ?? "";
  const price = filters?.price?.trim() ?? "";
  const sort = filters?.sort?.trim() ?? "popular";

  let filtered = courses.filter((course) => {
    if (q) {
      const haystack = `${course.title} ${course.subtitle} ${course.description} ${course.instructor_display_name}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (categorySlug && categorySlug !== "all") {
      if (course.category?.slug !== categorySlug) return false;
    }
    if (difficulty && difficulty !== "All") {
      if (course.difficulty !== difficulty) return false;
    }
    if (price === "free" && !course.is_free) return false;
    if (price === "paid" && course.is_free) return false;
    return true;
  });

  if (sort === "newest") {
    filtered = [...filtered].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } else if (sort === "rating") {
    filtered = [...filtered].sort((a, b) => b.rating_avg - a.rating_avg);
  } else {
    filtered = [...filtered].sort((a, b) => b.enrollment_count - a.enrollment_count);
  }

  return { courses: filtered, isDemoFallback };
}

export async function getCourseBySlug(slug: string): Promise<{
  course: Course | null;
  lessons: Lesson[];
  quizzes: Quiz[];
  assignments: Assignment[];
  reviews: Review[];
  isDemoFallback: boolean;
}> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    if (supabase) {
      const { data: courseRow } = await supabase
        .from("courses")
        .select("*, category:categories(*)")
        .eq("slug", slug)
        .single();

      if (courseRow) {
        const [{ data: lessons }, { data: quizzes }, { data: assignments }, { data: reviews }] =
          await Promise.all([
            supabase.from("lessons").select("*").eq("course_id", courseRow.id).order("position", { ascending: true }),
            supabase.from("quizzes").select("*").eq("course_id", courseRow.id),
            supabase.from("assignments").select("*").eq("course_id", courseRow.id),
            supabase.from("reviews").select("*").eq("course_id", courseRow.id).order("created_at", { ascending: false }),
          ]);

        return {
          course: {
            ...(courseRow as Course),
            price: Number(courseRow.price ?? 0),
            rating_avg: Number(courseRow.rating_avg ?? 0),
            lessons_count: lessons?.length ?? 0,
          },
          lessons: (lessons as Lesson[]) ?? [],
          quizzes: (quizzes as Quiz[]) ?? [],
          assignments: (assignments as Assignment[]) ?? [],
          reviews: (reviews as Review[]) ?? [],
          isDemoFallback: false,
        };
      }
    }
  }

  const demoCourse = DEMO_COURSES.find((c) => c.slug === slug) ?? null;
  if (!demoCourse) {
    return {
      course: null,
      lessons: [],
      quizzes: [],
      assignments: [],
      reviews: [],
      isDemoFallback: true,
    };
  }

  return {
    course: demoCourse,
    lessons: buildDemoLessons(demoCourse),
    quizzes: [buildDemoQuiz(demoCourse)],
    assignments: [buildDemoAssignment(demoCourse)],
    reviews: buildDemoReviews(demoCourse),
    isDemoFallback: true,
  };
}

export async function getCertificateByCode(code: string): Promise<Certificate | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createServerSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from("certificates")
    .select("*")
    .eq("certificate_code", code)
    .single();

  return (data as Certificate | null) ?? null;
}
