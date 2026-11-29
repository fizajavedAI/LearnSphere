"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import type { Quiz, QuizAttempt, QuizQuestion } from "@/types/database";

interface GradingBreakdownItem {
  questionId: string;
  questionText: string;
  selectedAnswer: string;
  correctAnswer: string;
  explanation: string;
  isCorrect: boolean;
}

export function QuizRunnerClient({
  courseSlug,
  courseTitle,
  quiz,
  questions,
  initialAttempts,
}: {
  courseSlug: string;
  courseTitle: string;
  quiz: Quiz;
  questions: QuizQuestion[];
  initialAttempts: QuizAttempt[];
}) {
  const { toast } = useToast();
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(quiz.time_limit_minutes * 60);
  const [submitting, setSubmitting] = useState(false);
  const [attempts, setAttempts] = useState<QuizAttempt[]>(initialAttempts);
  const [result, setResult] = useState<{
    scorePercent: number;
    earnedPoints: number;
    totalPoints: number;
    passed: boolean;
    breakdown: GradingBreakdownItem[];
  } | null>(null);

  useEffect(() => {
    if (result) return;
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [result, secondsLeft]);

  const currentQuestion = questions[currentIdx];

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/quizzes/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: quiz.id, answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Submission failed", description: data.error });
        return;
      }
      setResult({
        scorePercent: data.scorePercent,
        earnedPoints: data.earnedPoints,
        totalPoints: data.totalPoints,
        passed: data.passed,
        breakdown: data.breakdown,
      });
      if (data.attempt) {
        setAttempts((prev) => [data.attempt, ...prev]);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const retake = () => {
    setAnswers({});
    setCurrentIdx(0);
    setResult(null);
    setSecondsLeft(quiz.time_limit_minutes * 60);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="min-h-screen bg-brand-bg dark:bg-slate-950 py-8 px-4 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Top Bar */}
        <div className="surface-card p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <Link
              href={`/learn/${courseSlug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-blue hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to {courseTitle}
            </Link>
            <h1 className="text-xl font-bold text-brand-navy dark:text-white">{quiz.title}</h1>
          </div>

          {!result && (
            <div className="inline-flex items-center gap-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 px-4 py-2 text-sm font-mono font-bold text-brand-navy dark:text-blue-200">
              <Clock className="h-4 w-4 text-brand-blue" />
              {mins}:{secs.toString().padStart(2, "0")}
            </div>
          )}
        </div>

        {/* Quiz Result View */}
        {result ? (
          <div className="space-y-6">
            <div className="surface-card p-8 text-center space-y-4">
              {result.passed ? (
                <CheckCircle2 className="h-14 w-14 text-brand-success mx-auto" />
              ) : (
                <XCircle className="h-14 w-14 text-red-500 mx-auto" />
              )}
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {result.passed ? "Assessment Passed!" : "Keep Practicing"}
              </h2>
              <p className="text-4xl font-extrabold text-brand-blue">{result.scorePercent}%</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                You scored {result.earnedPoints} out of {result.totalPoints} points (Passing threshold: {quiz.passing_score}%).
              </p>

              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={retake} className="btn-secondary">
                  <RotateCcw className="h-4 w-4" />
                  Retake Quiz
                </button>
                <Link href={`/learn/${courseSlug}`} className="btn-primary">
                  Return to Course
                </Link>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Answer Breakdown</h3>
              {result.breakdown.map((item, idx) => (
                <div
                  key={item.questionId}
                  className={`surface-card p-5 border-l-4 ${
                    item.isCorrect ? "border-l-brand-success" : "border-l-red-500"
                  } space-y-2`}
                >
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {idx + 1}. {item.questionText}
                  </p>
                  <p className="text-xs">
                    Your answer:{" "}
                    <strong className={item.isCorrect ? "text-brand-success" : "text-red-500"}>
                      {item.selectedAnswer || "Unanswered"}
                    </strong>
                  </p>
                  {!item.isCorrect && (
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      Correct answer: <strong className="text-brand-success">{item.correctAnswer}</strong>
                    </p>
                  )}
                  {item.explanation && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">{item.explanation}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : currentQuestion ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-8 surface-card p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  Question {currentIdx + 1} of {questions.length}
                </span>
                <span className="capitalize">{currentQuestion.question_type.replace("_", " ")}</span>
              </div>

              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {currentQuestion.question_text}
              </h2>

              <div className="space-y-3">
                {currentQuestion.options.map((opt) => {
                  const selected = answers[currentQuestion.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt }))}
                      className={`w-full text-left rounded-xl border p-4 text-sm transition-all ${
                        selected
                          ? "border-brand-blue bg-blue-50/80 dark:bg-blue-950/50 text-brand-navy dark:text-white font-semibold"
                          : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="btn-secondary text-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Previous
                </button>

                {currentIdx < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                    className="btn-primary text-xs"
                  >
                    Next Question
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button type="button" onClick={handleSubmit} disabled={submitting} className="btn-primary text-xs">
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {submitting ? "Grading..." : "Submit Quiz"}
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-4 space-y-5">
              <div className="surface-card p-5 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Question Navigator</h3>
                <div className="grid grid-cols-5 gap-2">
                  {questions.map((q, idx) => {
                    const answered = Boolean(answers[q.id]);
                    const active = idx === currentIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`h-9 rounded-lg text-xs font-bold transition ${
                          active
                            ? "bg-brand-navy text-white dark:bg-brand-blue"
                            : answered
                            ? "bg-emerald-50 text-brand-success border border-emerald-200 dark:bg-emerald-950/60 dark:border-emerald-800"
                            : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {attempts.length > 0 && (
                <div className="surface-card p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">Score History</h3>
                  <ul className="space-y-2 text-xs">
                    {attempts.slice(0, 5).map((att) => (
                      <li key={att.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2 last:border-0">
                        <span className="text-slate-500">{new Date(att.submitted_at).toLocaleDateString()}</span>
                        <span className={`font-bold ${att.passed ? "text-brand-success" : "text-red-500"}`}>
                          {att.score_percent}% ({att.passed ? "Pass" : "Fail"})
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="surface-card p-8 text-center text-sm text-slate-500">
            This quiz has no questions yet.
          </div>
        )}
      </div>
    </div>
  );
}
