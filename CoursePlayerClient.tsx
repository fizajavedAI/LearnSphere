"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Download,
  FileText,
  Loader2,
  Pause,
  Play,
  Save,
  StickyNote,
} from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import { formatSeconds } from "@/lib/utils";
import type {
  Assignment,
  AssignmentSubmission,
  Certificate,
  Course,
  Lesson,
  LessonProgress,
  Quiz,
} from "@/types/database";

type ActiveTab = "overview" | "resources" | "notes" | "assignments";

export function CoursePlayerClient({
  course,
  lessons,
  quizzes,
  assignments,
  initialProgress,
  initialSubmissions,
  initialCertificate,
  initialLessonId,
  passedQuizIds,
}: {
  course: Course;
  lessons: Lesson[];
  quizzes: Quiz[];
  assignments: Assignment[];
  initialProgress: LessonProgress[];
  initialSubmissions: AssignmentSubmission[];
  initialCertificate: Certificate | null;
  initialLessonId?: string;
  passedQuizIds: string[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);

  const [currentLessonId, setCurrentLessonId] = useState<string>(
    initialLessonId && lessons.some((l) => l.id === initialLessonId)
      ? initialLessonId
      : lessons[0]?.id ?? ""
  );
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>(() =>
    Object.fromEntries(initialProgress.map((p) => [p.lesson_id, p]))
  );
  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [isPlaying, setIsPlaying] = useState(false);
  const [savingProgress, setSavingProgress] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesDraft, setNotesDraft] = useState<string>(
    progressMap[currentLessonId]?.notes ?? ""
  );
  const [assignmentText, setAssignmentText] = useState<Record<string, string>>(() =>
    Object.fromEntries(initialSubmissions.map((s) => [s.assignment_id, s.submission_text]))
  );
  const [submittingAssignmentId, setSubmittingAssignmentId] = useState<string | null>(null);
  const [claimingCert, setClaimingCert] = useState(false);
  const [certificate, setCertificate] = useState<Certificate | null>(initialCertificate);

  const currentIndex = Math.max(
    0,
    lessons.findIndex((l) => l.id === currentLessonId)
  );
  const currentLesson = lessons[currentIndex];
  const prevLesson = currentIndex > 0 ? lessons[currentIndex - 1] : null;
  const nextLesson = currentIndex < lessons.length - 1 ? lessons[currentIndex + 1] : null;

  const completedCount = useMemo(
    () => lessons.filter((l) => progressMap[l.id]?.completed).length,
    [lessons, progressMap]
  );
  const progressPercent = lessons.length > 0 ? Math.round((completedCount / lessons.length) * 100) : 0;

  const selectLesson = (lesson: Lesson) => {
    setCurrentLessonId(lesson.id);
    setNotesDraft(progressMap[lesson.id]?.notes ?? "");
    setIsPlaying(false);
  };

  const togglePlayPause = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play();
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleLessonComplete = async () => {
    if (!currentLesson) return;
    const nextCompleted = !progressMap[currentLesson.id]?.completed;
    setSavingProgress(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          lessonId: currentLesson.id,
          completed: nextCompleted,
          watchedSeconds: currentLesson.duration_seconds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Save failed", description: data.error });
        return;
      }
      setProgressMap((prev) => ({
        ...prev,
        [currentLesson.id]: {
          id: prev[currentLesson.id]?.id ?? currentLesson.id,
          student_id: prev[currentLesson.id]?.student_id ?? "",
          course_id: course.id,
          lesson_id: currentLesson.id,
          completed: nextCompleted,
          watched_seconds: currentLesson.duration_seconds,
          notes: prev[currentLesson.id]?.notes ?? notesDraft,
          completed_at: nextCompleted ? new Date().toISOString() : null,
        },
      }));
      toast({ type: "success", title: data.message });
    } finally {
      setSavingProgress(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!currentLesson) return;
    setSavingNotes(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: course.id,
          lessonId: currentLesson.id,
          notes: notesDraft,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Notes failed to save", description: data.error });
      } else {
        setProgressMap((prev) => ({
          ...prev,
          [currentLesson.id]: {
            ...(prev[currentLesson.id] ?? {
              id: currentLesson.id,
              student_id: "",
              course_id: course.id,
              lesson_id: currentLesson.id,
              completed: false,
              watched_seconds: 0,
              completed_at: null,
            }),
            notes: notesDraft,
          },
        }));
        toast({ type: "success", title: "Notes saved" });
      }
    } finally {
      setSavingNotes(false);
    }
  };

  const handleAssignmentSubmit = async (assignmentId: string) => {
    setSubmittingAssignmentId(assignmentId);
    try {
      const res = await fetch("/api/assignments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId,
          submissionText: assignmentText[assignmentId] ?? "",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Submission failed", description: data.error });
      } else {
        toast({ type: "success", title: "Submitted!", description: data.message });
        router.refresh();
      }
    } finally {
      setSubmittingAssignmentId(null);
    }
  };

  const handleClaimCertificate = async () => {
    setClaimingCert(true);
    try {
      const res = await fetch("/api/certificates/issue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId: course.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Requirements Incomplete", description: data.error });
      } else {
        setCertificate(data.certificate);
        toast({ type: "success", title: "Certificate Earned!", description: "View it in Certificates." });
        router.refresh();
      }
    } finally {
      setClaimingCert(false);
    }
  };

  const modules = lessons.reduce<Record<string, Lesson[]>>((acc, lesson) => {
    if (!acc[lesson.module_title]) acc[lesson.module_title] = [];
    acc[lesson.module_title].push(lesson);
    return acc;
  }, {});

  const currentCompleted = currentLesson ? Boolean(progressMap[currentLesson.id]?.completed) : false;

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg dark:bg-slate-950">
      {/* Top Learning Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
          <h1 className="text-sm sm:text-base font-bold text-brand-navy dark:text-white truncate">
            {course.title}
          </h1>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden sm:flex items-center gap-2.5 text-xs">
            <span className="text-slate-500">Progress:</span>
            <div className="w-28 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-brand-success rounded-full transition-all" style={{ width: `${progressPercent}%` }} />
            </div>
            <span className="font-bold text-slate-900 dark:text-white">{progressPercent}%</span>
          </div>

          {certificate ? (
            <Link href="/dashboard/certificates" className="btn-primary px-3.5 py-2 text-xs bg-brand-success hover:bg-emerald-700">
              <Award className="h-3.5 w-3.5" />
              View Certificate
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleClaimCertificate}
              disabled={claimingCert}
              className="btn-secondary px-3.5 py-2 text-xs"
            >
              {claimingCert ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Award className="h-3.5 w-3.5 text-brand-violet" />}
              Claim Certificate
            </button>
          )}
        </div>
      </header>

      {/* Main Split Workspace */}
      <div className="flex-1 mx-auto max-w-[1440px] w-full p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Video Player + Controls + Details */}
        <div className="lg:col-span-8 space-y-5">
          <div className="surface-card overflow-hidden">
            <div className="aspect-video bg-slate-950 relative">
              {currentLesson ? (
                <video
                  key={currentLesson.id}
                  ref={videoRef}
                  controls
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  className="h-full w-full"
                  src={currentLesson.video_url}
                >
                  Your browser does not support HTML5 video playback.
                </video>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                  No lessons available in this course yet.
                </div>
              )}
            </div>

            {/* Player Action Strip */}
            {currentLesson && (
              <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button type="button" onClick={togglePlayPause} className="btn-secondary px-3.5 py-2 text-xs">
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                    {isPlaying ? "Pause" : "Play"}
                  </button>

                  <button
                    type="button"
                    onClick={toggleLessonComplete}
                    disabled={savingProgress}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                      currentCompleted
                        ? "bg-brand-success text-white hover:bg-emerald-700"
                        : "bg-brand-navy text-white hover:bg-blue-950 dark:bg-brand-blue"
                    }`}
                  >
                    {savingProgress ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    {currentCompleted ? "Completed" : "Mark as Complete"}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!prevLesson}
                    onClick={() => prevLesson && selectLesson(prevLesson)}
                    className="btn-secondary px-3 py-2 text-xs"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={!nextLesson}
                    onClick={() => nextLesson && selectLesson(nextLesson)}
                    className="btn-secondary px-3 py-2 text-xs"
                  >
                    Next
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Lesson Title & Tabs */}
          {currentLesson && (
            <div className="surface-card p-5 sm:p-6 space-y-5">
              <div>
                <p className="text-xs font-semibold text-brand-blue">{currentLesson.module_title}</p>
                <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                  {currentLesson.position}. {currentLesson.title}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                {[
                  { key: "overview", label: "Lesson Info", icon: FileText },
                  { key: "resources", label: `Resources (${currentLesson.resources?.length ?? 0})`, icon: Download },
                  { key: "notes", label: "My Notes", icon: StickyNote },
                  { key: "assignments", label: `Assignments (${assignments.length})`, icon: ClipboardCheck },
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setActiveTab(t.key as ActiveTab)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                        activeTab === t.key
                          ? "bg-brand-navy text-white dark:bg-brand-blue"
                          : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {activeTab === "overview" && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentLesson.description}
                  </p>
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-2">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Related Resources &amp; Assessments</p>
                    <div className="flex flex-wrap gap-2">
                      {quizzes.map((quiz) => (
                        <Link
                          key={quiz.id}
                          href={`/learn/${course.slug}/quiz/${quiz.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-brand-blue hover:border-brand-blue"
                        >
                          <ClipboardCheck className="h-3.5 w-3.5" />
                          {quiz.title} {passedQuizIds.includes(quiz.id) && "✓"}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "resources" && (
                <div className="space-y-2.5">
                  {(!currentLesson.resources || currentLesson.resources.length === 0) ? (
                    <p className="text-xs text-slate-500">No downloadable materials attached to this lesson.</p>
                  ) : (
                    currentLesson.resources.map((res) => (
                      <a
                        key={res.name}
                        href={res.url}
                        download
                        className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 hover:border-brand-blue transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="h-4 w-4 text-brand-blue" />
                          <div>
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">{res.name}</p>
                            <p className="text-[11px] text-slate-500">{res.size}</p>
                          </div>
                        </div>
                        <Download className="h-4 w-4 text-slate-500" />
                      </a>
                    ))
                  )}
                </div>
              )}

              {activeTab === "notes" && (
                <div className="space-y-3">
                  <textarea
                    rows={6}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Write personal notes, timestamps, or key takeaways for this lesson..."
                    className="input-field"
                  />
                  <button type="button" onClick={handleSaveNotes} disabled={savingNotes} className="btn-primary text-xs">
                    {savingNotes ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    {savingNotes ? "Saving..." : "Save Notes"}
                  </button>
                </div>
              )}

              {activeTab === "assignments" && (
                <div className="space-y-4">
                  {assignments.length === 0 ? (
                    <p className="text-xs text-slate-500">No assignments for this course.</p>
                  ) : (
                    assignments.map((assign) => (
                      <div key={assign.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{assign.title}</h3>
                          <span className="text-xs font-medium text-slate-500">{assign.max_points} pts</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">{assign.description}</p>
                        <textarea
                          rows={3}
                          value={assignmentText[assign.id] ?? ""}
                          onChange={(e) =>
                            setAssignmentText((prev) => ({ ...prev, [assign.id]: e.target.value }))
                          }
                          placeholder="Paste your reflection, code link, or solution summary..."
                          className="input-field text-xs"
                        />
                        <button
                          type="button"
                          disabled={submittingAssignmentId === assign.id}
                          onClick={() => handleAssignmentSubmit(assign.id)}
                          className="btn-primary text-xs"
                        >
                          {submittingAssignmentId === assign.id ? "Submitting..." : "Submit Assignment"}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Course Curriculum & Quizzes Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="surface-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-brand-navy dark:text-white">Course Curriculum</h2>
              <span className="text-xs font-semibold text-slate-500">
                {completedCount}/{lessons.length} done
              </span>
            </div>

            <div className="space-y-4 max-h-[540px] overflow-y-auto pr-1">
              {Object.entries(modules).map(([modTitle, modLessons]) => (
                <div key={modTitle} className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-1">
                    {modTitle}
                  </p>
                  {modLessons.map((lesson) => {
                    const active = lesson.id === currentLessonId;
                    const done = Boolean(progressMap[lesson.id]?.completed);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => selectLesson(lesson)}
                        className={`w-full flex items-start gap-2.5 rounded-xl p-3 text-left transition-colors ${
                          active
                            ? "bg-blue-50 dark:bg-blue-950/50 border border-brand-blue/40"
                            : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 text-brand-success shrink-0 mt-0.5" />
                        ) : (
                          <Circle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white line-clamp-2">
                            {lesson.position}. {lesson.title}
                          </p>
                          <p className="text-[11px] text-slate-500 mt-0.5 font-mono">
                            {formatSeconds(lesson.duration_seconds)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Quizzes Box */}
          <div className="surface-card p-5 space-y-3">
            <h3 className="text-sm font-bold text-brand-navy dark:text-white">Course Assessments</h3>
            {quizzes.length === 0 ? (
              <p className="text-xs text-slate-500">No quizzes configured yet.</p>
            ) : (
              <div className="space-y-2.5">
                {quizzes.map((q) => {
                  const passed = passedQuizIds.includes(q.id);
                  return (
                    <Link
                      key={q.id}
                      href={`/learn/${course.slug}/quiz/${q.id}`}
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-700 p-3 hover:border-brand-blue transition-colors"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{q.title}</p>
                        <p className="text-[11px] text-slate-500">
                          {q.time_limit_minutes} min · Pass ≥ {q.passing_score}%
                        </p>
                      </div>
                      <span
                        className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                          passed
                            ? "bg-emerald-50 text-brand-success dark:bg-emerald-950/60"
                            : "bg-blue-50 text-brand-blue dark:bg-blue-950/60"
                        }`}
                      >
                        {passed ? "Passed" : "Take Quiz"}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
