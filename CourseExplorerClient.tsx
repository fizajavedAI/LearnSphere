"use client";

import React, { useMemo, useState } from "react";
import { Search, SlidersHorizontal, BookOpen, RotateCcw } from "lucide-react";
import type { Category, Course } from "@/types/database";
import { CourseCard } from "@/components/courses/CourseCard";
import { EmptyState } from "@/components/ui/EmptyState";

const PAGE_SIZE = 6;

export function CourseExplorerClient({
  initialCourses,
  categories,
  initialCategory = "all",
}: {
  initialCourses: Course[];
  categories: Category[];
  initialCategory?: string;
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [difficulty, setDifficulty] = useState("All");
  const [price, setPrice] = useState("all");
  const [sort, setSort] = useState("popular");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialCourses.filter((c) => {
      if (q) {
        const hay = `${c.title} ${c.subtitle} ${c.description} ${c.instructor_display_name}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (category !== "all" && c.category?.slug !== category) return false;
      if (difficulty !== "All" && c.difficulty !== difficulty) return false;
      if (price === "free" && !c.is_free) return false;
      if (price === "paid" && c.is_free) return false;
      return true;
    });

    if (sort === "newest") {
      return [...list].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
    if (sort === "rating") {
      return [...list].sort((a, b) => b.rating_avg - a.rating_avg);
    }
    return [...list].sort((a, b) => b.enrollment_count - a.enrollment_count);
  }, [initialCourses, search, category, difficulty, price, sort]);

  const visibleCourses = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setDifficulty("All");
    setPrice("all");
    setSort("popular");
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="space-y-8">
      {/* Search & Filter Controls */}
      <div className="surface-card p-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-4 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search courses, skills, or instructors..."
              aria-label="Search courses"
              className="input-field pl-10"
            />
          </div>

          <div className="lg:col-span-2">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by category"
              className="input-field"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={difficulty}
              onChange={(e) => {
                setDifficulty(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by difficulty"
              className="input-field"
            >
              <option value="All">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Filter by price"
              className="input-field"
            >
              <option value="all">All Prices</option>
              <option value="free">Free Courses</option>
              <option value="paid">Paid Courses</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort courses"
              className="input-field"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-brand-blue" />
            Showing <strong className="text-slate-800 dark:text-slate-200">{visibleCourses.length}</strong> of{" "}
            <strong className="text-slate-800 dark:text-slate-200">{filtered.length}</strong> courses
          </span>
          {(search || category !== "all" || difficulty !== "All" || price !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-medium text-brand-blue hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses match your filters"
          description="Try broadening your search keywords or resetting the category and difficulty filters."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="btn-secondary px-7 py-3"
              >
                Load More Courses ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
