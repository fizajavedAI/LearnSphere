"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  ClipboardCheck,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/providers/ToastProvider";
import type { Category, Course } from "@/types/database";

export function InstructorStudioClient({
  userId,
  initialCourses,
  categories,
}: {
  userId: string;
  initialCourses: Course[];
  categories: Category[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourses[0]?.id ?? "");

  // New Course State
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [difficulty, setDifficulty] = useState<"Beginner" | "Intermediate" | "Advanced">("Beginner");
  const [isFree, setIsFree] = useState(true);
  const [price, setPrice] = useState("29");
  const [durationMinutes, setDurationMinutes] = useState("180");
  const [objectivesText, setObjectivesText] = useState("Build practical fluency\nApply concepts in a capstone project");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [creatingCourse, setCreatingCourse] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  // Add Lesson State
  const [moduleTitle, setModuleTitle] = useState("Module 1: Introduction");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonDesc, setLessonDesc] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [materialUrl, setMaterialUrl] = useState("");
  const [materialName, setMaterialName] = useState("");
  const [lessonDuration, setLessonDuration] = useState("420");
  const [lessonPos, setLessonPos] = useState("1");
  const [isPreview, setIsPreview] = useState(true);
  const [addingLesson, setAddingLesson] = useState(false);

  // Add Quiz State
  const [quizTitle, setQuizTitle] = useState("");
  const [questionText, setQuestionText] = useState("");
  const [questionType, setQuestionType] = useState<"multiple_choice" | "true_false">("multiple_choice");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [addingQuiz, setAddingQuiz] = useState(false);

  // Add Assignment State
  const [assignTitle, setAssignTitle] = useState("");
  const [assignDesc, setAssignDesc] = useState("");
  const [addingAssign, setAddingAssign] = useState(false);

  const uploadToBucket = async (bucket: string, file: File) => {
    const supabase = createClient();
    if (!supabase) return null;
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const path = `${userId}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true });
    if (error) {
      toast({ type: "error", title: "Upload failed", description: error.message });
      return null;
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  };

  const handleThumbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingThumb(true);
    const url = await uploadToBucket("course-thumbnails", file);
    setUploadingThumb(false);
    if (url) {
      setThumbnailUrl(url);
      toast({ type: "success", title: "Thumbnail uploaded" });
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadToBucket("lesson-videos", file);
    if (url) {
      setVideoUrl(url);
      toast({ type: "success", title: "Lesson video uploaded" });
    }
  };

  const handleMaterialUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await uploadToBucket("learning-materials", file);
    if (url) {
      setMaterialUrl(url);
      setMaterialName(file.name);
      toast({ type: "success", title: "Learning material uploaded" });
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingCourse(true);
    try {
      const objectives = objectivesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await fetch("/api/instructor/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subtitle,
          description,
          category_id: categoryId,
          difficulty,
          is_free: isFree,
          price: isFree ? 0 : Number(price),
          duration_minutes: Number(durationMinutes),
          thumbnail_url: thumbnailUrl,
          learning_objectives: objectives,
          prerequisites: [],
          status: "published",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Could not create course", description: data.error });
        return;
      }
      setCourses((prev) => [data.course, ...prev]);
      setSelectedCourseId(data.course.id);
      setTitle("");
      setSubtitle("");
      setDescription("");
      toast({ type: "success", title: "Course created!", description: data.message });
      router.refresh();
    } finally {
      setCreatingCourse(false);
    }
  };

  const handleToggleStatus = async (course: Course) => {
    const nextStatus = course.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/instructor/courses/${course.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (res.ok) {
      setCourses((prev) => prev.map((c) => (c.id === course.id ? { ...c, status: nextStatus } : c)));
      toast({ type: "success", title: `Course set to ${nextStatus}` });
    } else {
      toast({ type: "error", title: "Update failed", description: data.error });
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    const res = await fetch(`/api/instructor/courses/${courseId}`, { method: "DELETE" });
    if (res.ok) {
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      toast({ type: "success", title: "Course deleted" });
    } else {
      const data = await res.json();
      toast({ type: "error", title: "Delete failed", description: data.error });
    }
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    setAddingLesson(true);
    try {
      const res = await fetch("/api/instructor/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_id: selectedCourseId,
          module_title: moduleTitle,
          title: lessonTitle,
          description: lessonDesc,
          video_url: videoUrl,
          duration_seconds: Number(lessonDuration),
          position: Number(lessonPos),
          is_preview: isPreview,
          resources: materialUrl ? [{ name: materialName || "Lesson Resource", url: materialUrl, size: "Uploaded" }] : [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Failed to add lesson", description: data.error });
      } else {
        setLessonTitle("");
        setLessonDesc("");
        setVideoUrl("");
        setMaterialUrl("");
        toast({ type: "success", title: "Lesson added!" });
        router.refresh();
      }
    } finally {
      setAddingLesson(false);
    }
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    setAddingQuiz(true);
    try {
      const options =
        questionType === "true_false"
          ? ["True", "False"]
          : [optA, optB, optC].map((s) => s.trim()).filter(Boolean);

      const res = await fetch("/api/instructor/quizzes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_id: selectedCourseId,
          title: quizTitle,
          description: "Instructor-authored mastery check",
          time_limit_minutes: 15,
          passing_score: 70,
          questions: [
            {
              question_text: questionText,
              question_type: questionType,
              options,
              correct_answer: questionType === "true_false" ? correctAnswer || "True" : correctAnswer || options[0],
              explanation: "Verified by course instructor.",
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Quiz creation failed", description: data.error });
      } else {
        setQuizTitle("");
        setQuestionText("");
        toast({ type: "success", title: "Quiz published!" });
        router.refresh();
      }
    } finally {
      setAddingQuiz(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) return;
    setAddingAssign(true);
    try {
      const res = await fetch("/api/instructor/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          course_id: selectedCourseId,
          title: assignTitle,
          description: assignDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Failed", description: data.error });
      } else {
        setAssignTitle("");
        setAssignDesc("");
        toast({ type: "success", title: "Assignment created!" });
      }
    } finally {
      setAddingAssign(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Existing Courses List */}
      <div className="surface-card p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Your Courses ({courses.length})</h2>
        {courses.length === 0 ? (
          <p className="text-xs text-slate-500">Create your first course below.</p>
        ) : (
          <div className="space-y-3">
            {courses.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 p-4"
              >
                <div>
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{c.title}</p>
                  <p className="text-xs text-slate-500">
                    {c.difficulty} · {c.is_free ? "Free" : `$${c.price}`} · Status:{" "}
                    <span className="font-semibold capitalize">{c.status}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCourseId(c.id)}
                    className={`btn-secondary px-3 py-1.5 text-xs ${
                      selectedCourseId === c.id ? "border-brand-blue text-brand-blue" : ""
                    }`}
                  >
                    Select for Editing
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(c)}
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    {c.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(c.id)}
                    aria-label={`Delete ${c.title}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create New Course Form */}
      <form onSubmit={handleCreateCourse} className="surface-card p-6 sm:p-8 space-y-5">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-brand-blue" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Create New Course</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium mb-1">Course Title</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" placeholder="e.g. Modern TypeScript Systems" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Category</label>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="input-field">
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">Subtitle</label>
            <input required value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="input-field" placeholder="Concise summary shown on course cards" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">Full Description</label>
            <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Difficulty</label>
            <select value={difficulty} onChange={(e) => setDifficulty(e.target.value as "Beginner" | "Intermediate" | "Advanced")} className="input-field">
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Duration (minutes)</label>
            <input type="number" min={10} value={durationMinutes} onChange={(e) => setDurationMinutes(e.target.value)} className="input-field" />
          </div>
          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium">
              <input type="checkbox" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} />
              Free Course
            </label>
            {!isFree && (
              <input type="number" min={1} value={price} onChange={(e) => setPrice(e.target.value)} className="input-field w-32" placeholder="Price ($)" />
            )}
          </div>
          <div>
            <label className="btn-secondary cursor-pointer text-xs">
              {uploadingThumb ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
              {thumbnailUrl ? "Thumbnail Uploaded ✓" : "Upload Thumbnail"}
              <input type="file" accept="image/*" onChange={handleThumbUpload} className="hidden" />
            </label>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium mb-1">Learning Objectives (one per line)</label>
            <textarea rows={2} value={objectivesText} onChange={(e) => setObjectivesText(e.target.value)} className="input-field" />
          </div>
        </div>

        <button type="submit" disabled={creatingCourse} className="btn-primary">
          {creatingCourse ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          {creatingCourse ? "Publishing..." : "Create & Publish Course"}
        </button>
      </form>

      {/* Curriculum, Quizzes & Assignments Builder */}
      {selectedCourseId && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={handleAddLesson} className="surface-card p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-brand-violet" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Lesson to Selected Course</h3>
            </div>
            <input required value={moduleTitle} onChange={(e) => setModuleTitle(e.target.value)} placeholder="Module title" className="input-field text-xs" />
            <input required value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)} placeholder="Lesson title" className="input-field text-xs" />
            <textarea required rows={2} value={lessonDesc} onChange={(e) => setLessonDesc(e.target.value)} placeholder="Lesson description" className="input-field text-xs" />
            <div className="grid grid-cols-2 gap-3">
              <input type="number" min={1} value={lessonPos} onChange={(e) => setLessonPos(e.target.value)} placeholder="Position" className="input-field text-xs" />
              <input type="number" min={30} value={lessonDuration} onChange={(e) => setLessonDuration(e.target.value)} placeholder="Duration (sec)" className="input-field text-xs" />
            </div>
            <div className="flex flex-wrap gap-2">
              <label className="btn-secondary cursor-pointer text-xs">
                <Upload className="h-3.5 w-3.5" />
                {videoUrl ? "Video Ready ✓" : "Upload Video"}
                <input type="file" accept="video/*" onChange={handleVideoUpload} className="hidden" />
              </label>
              <label className="btn-secondary cursor-pointer text-xs">
                <Upload className="h-3.5 w-3.5" />
                {materialUrl ? "Material Ready ✓" : "Upload Material"}
                <input type="file" onChange={handleMaterialUpload} className="hidden" />
              </label>
            </div>
            <label className="inline-flex items-center gap-2 text-xs">
              <input type="checkbox" checked={isPreview} onChange={(e) => setIsPreview(e.target.checked)} />
              Allow free lesson preview
            </label>
            <button type="submit" disabled={addingLesson} className="btn-primary w-full text-xs">
              {addingLesson ? "Adding..." : "Add Lesson"}
            </button>
          </form>

          <div className="space-y-6">
            <form onSubmit={handleCreateQuiz} className="surface-card p-6 space-y-3.5">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-brand-blue" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Create Quiz</h3>
              </div>
              <input required value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} placeholder="Quiz title" className="input-field text-xs" />
              <select value={questionType} onChange={(e) => setQuestionType(e.target.value as "multiple_choice" | "true_false")} className="input-field text-xs">
                <option value="multiple_choice">Multiple Choice</option>
                <option value="true_false">True / False</option>
              </select>
              <input required value={questionText} onChange={(e) => setQuestionText(e.target.value)} placeholder="Question text" className="input-field text-xs" />
              {questionType === "multiple_choice" ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input required value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="input-field text-xs" />
                  <input required value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="input-field text-xs" />
                  <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="input-field text-xs" />
                </div>
              ) : null}
              <input
                required
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
                placeholder={questionType === "true_false" ? "Correct answer: True or False" : "Exact text of correct option"}
                className="input-field text-xs"
              />
              <button type="submit" disabled={addingQuiz} className="btn-primary w-full text-xs">
                {addingQuiz ? "Saving Quiz..." : "Publish Quiz"}
              </button>
            </form>

            <form onSubmit={handleCreateAssignment} className="surface-card p-6 space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Add Assignment</h3>
              <input required value={assignTitle} onChange={(e) => setAssignTitle(e.target.value)} placeholder="Assignment title" className="input-field text-xs" />
              <textarea required rows={2} value={assignDesc} onChange={(e) => setAssignDesc(e.target.value)} placeholder="Instructions for students" className="input-field text-xs" />
              <button type="submit" disabled={addingAssign} className="btn-secondary w-full text-xs">
                {addingAssign ? "Adding..." : "Add Assignment"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
