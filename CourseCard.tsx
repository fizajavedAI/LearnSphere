import Link from "next/link";
import { Star, Clock, BookOpen, Users, ArrowRight } from "lucide-react";
import type { Course } from "@/types/database";
import { formatDuration, formatPrice } from "@/lib/utils";

export function CourseCard({ course }: { course: Course }) {
  const difficultyColors = {
    Beginner: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
    Intermediate: "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800",
    Advanced: "bg-violet-50 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300 border-violet-200 dark:border-violet-800",
  };

  return (
    <article className="surface-card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-elevated">
      <Link href={`/courses/${course.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={course.thumbnail_url || "/images/courses/python-programming.svg"}
          alt={course.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {course.category && (
            <span className="rounded-lg bg-white/95 dark:bg-slate-900/95 px-2.5 py-1 text-[11px] font-semibold text-brand-navy dark:text-slate-100 shadow-sm">
              {course.category.name}
            </span>
          )}
          {course.is_demo && (
            <span className="rounded-lg bg-slate-900/80 px-2 py-1 text-[10px] font-medium text-slate-200">
              Demo Course
            </span>
          )}
        </div>
        <span
          className={`absolute top-3 right-3 rounded-lg px-2.5 py-1 text-xs font-bold shadow-sm ${
            course.is_free || course.price <= 0
              ? "bg-brand-success text-white"
              : "bg-brand-navy text-white dark:bg-brand-blue"
          }`}
        >
          {formatPrice(course.price, course.is_free)}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
              difficultyColors[course.difficulty]
            }`}
          >
            {course.difficulty}
          </span>
          <div className="flex items-center gap-1 text-xs font-semibold text-amber-500">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{course.rating_avg.toFixed(1)}</span>
            <span className="text-slate-400 font-normal">({course.rating_count})</span>
          </div>
        </div>

        <Link href={`/courses/${course.slug}`} className="group/title">
          <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover/title:text-brand-blue transition-colors line-clamp-2">
            {course.title}
          </h3>
        </Link>

        <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 flex-1">
          {course.subtitle}
        </p>

        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
          By {course.instructor_display_name}
        </p>

        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-brand-blue" />
            {formatDuration(course.duration_minutes)}
          </span>
          <span className="inline-flex items-center gap-1">
            <BookOpen className="h-3.5 w-3.5 text-brand-violet" />
            {course.lessons_count ?? 4} lessons
          </span>
          <span className="inline-flex items-center gap-1">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            {course.enrollment_count.toLocaleString()}
          </span>
        </div>

        <Link
          href={`/courses/${course.slug}`}
          className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:bg-brand-navy hover:text-white hover:border-brand-navy dark:hover:bg-brand-blue dark:hover:border-brand-blue py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 transition-colors"
        >
          View Course
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}
