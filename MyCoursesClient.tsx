"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Bookmark, CheckCircle2, Play, Search } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Course, Enrollment } from "@/types/database";

type TabKey = "all" | "in_progress" | "completed" | "saved";

export function MyCoursesClient({
  enrollments,
  savedCourses,
}: {
  enrollments: Array<Enrollment & { course: Course }>;
  savedCourses: Course[];
}) {
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");

  const filteredEnrollments = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enrollments.filter((e) => {
      if (tab === "in_progress" && (e.progress_percent >= 100 || e.status === "completed")) return false;
      if (tab === "completed" && e.progress_percent < 100 && e.status !== "completed") return false;
      if (q && !e.course?.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [enrollments, tab, query]);

  const filteredSaved = useMemo(() => {
    const q = query.trim().toLowerCase();
    return savedCourses.filter((c) => !q || c.title.toLowerCase().includes(q));
  }, [savedCourses, query]);

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "all", label: `All Courses (${enrollments.length})` },
    {
      key: "in_progress",
      label: `In Progress (${enrollments.filter((e) => e.progress_percent < 100 && e.status !== "completed").length})`,
    },
    {
      key: "completed",
      label: `Completed (${enrollments.filter((e) => e.progress_percent === 100 || e.status === "completed").length})`,
    },
    { key: "saved", label: `Saved Courses (${savedCourses.length})` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                tab === t.key
                  ? "bg-brand-navy text-white dark:bg-brand-blue"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter your courses..."
            className="input-field pl-9 py-2 text-xs"
          />
        </div>
      </div>

      {tab === "saved" ? (
        filteredSaved.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No saved courses"
            description="Bookmark courses you want to revisit later while exploring the catalog."
            actionLabel="Explore Courses"
            actionHref="/courses"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSaved.map((course) => (
              <div key={course.id} className="surface-card overflow-hidden flex flex-col">
                <img
                  src={course.thumbnail_url || "/images/courses/python-programming.svg"}
                  alt={course.title}
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{course.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{course.instructor_display_name}</p>
                  </div>
                  <Link href={`/courses/${course.slug}`} className="btn-primary w-full text-xs">
                    View Course
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )
      ) : filteredEnrollments.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses in this view"
          description="Enroll in a course from the LearnSphere catalog to begin learning."
          actionLabel="Explore Courses"
          actionHref="/courses"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEnrollments.map((enr) => (
            <div key={enr.id} className="surface-card overflow-hidden flex flex-col">
              <img
                src={enr.course?.thumbnail_url || "/images/courses/python-programming.svg"}
                alt={enr.course?.title}
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-brand-blue">{enr.course?.difficulty}</span>
                    {enr.progress_percent === 100 ? (
                      <span className="inline-flex items-center gap-1 text-brand-success font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Completed
                      </span>
                    ) : (
                      <span className="text-slate-500">{enr.progress_percent}%</span>
                    )}
                  </div>
                  <h3 className="mt-2 font-bold text-slate-900 dark:text-white">{enr.course?.title}</h3>
                  <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-blue"
                      style={{ width: `${enr.progress_percent}%` }}
                    />
                  </div>
                </div>
                <Link href={`/learn/${enr.course?.slug}`} className="btn-primary w-full text-xs">
                  <Play className="h-3.5 w-3.5" />
                  {enr.progress_percent === 100 ? "Review Course" : "Continue Learning"}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
