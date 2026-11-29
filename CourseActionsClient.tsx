"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  CheckCircle2,
  Flag,
  Loader2,
  Play,
  Star,
} from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export function CourseEnrollWidget({
  courseId,
  courseSlug,
  isEnrolled,
  isWishlisted,
  isAuthenticated,
  isDemoFallback,
}: {
  courseId: string;
  courseSlug: string;
  isEnrolled: boolean;
  isWishlisted: boolean;
  isAuthenticated: boolean;
  isDemoFallback: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [enrolled, setEnrolled] = useState(isEnrolled);
  const [saved, setSaved] = useState(isWishlisted);
  const [enrolling, setEnrolling] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("Broken video or resource");
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=/courses/${courseSlug}`);
      return;
    }
    if (isDemoFallback) {
      toast({
        type: "info",
        title: "Database Seed Required",
        description: "Run supabase/seed.sql so this course exists in PostgreSQL for live enrollment.",
      });
      return;
    }

    setEnrolling(true);
    try {
      const res = await fetch("/api/enrollments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Enrollment failed", description: data.error });
      } else {
        setEnrolled(true);
        toast({ type: "success", title: "Enrolled!", description: data.message });
        router.refresh();
      }
    } catch {
      toast({ type: "error", title: "Network error", description: "Please try again." });
    } finally {
      setEnrolling(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=/courses/${courseSlug}`);
      return;
    }
    if (isDemoFallback) {
      toast({
        type: "info",
        title: "Database Seed Required",
        description: "Seed courses into Supabase to save them to your wishlist.",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Action failed", description: data.error });
      } else {
        setSaved(data.saved);
        toast({ type: "success", title: data.saved ? "Saved" : "Removed", description: data.message });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      router.push(`/auth/login?redirect=/courses/${courseSlug}`);
      return;
    }
    setReporting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, reason: reportReason, details: reportDetails }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Report failed", description: data.error });
      } else {
        toast({ type: "success", title: "Report sent", description: data.message });
        setReportOpen(false);
        setReportDetails("");
      }
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="space-y-3">
      {enrolled ? (
        <Link href={`/learn/${courseSlug}`} className="btn-primary w-full py-3.5">
          <Play className="h-4 w-4" />
          Continue Learning
        </Link>
      ) : (
        <button type="button" onClick={handleEnroll} disabled={enrolling} className="btn-primary w-full py-3.5">
          {enrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
          {enrolling ? "Enrolling..." : "Enroll Now"}
        </button>
      )}

      <button type="button" onClick={handleWishlist} disabled={saving} className="btn-secondary w-full">
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Bookmark className={`h-4 w-4 ${saved ? "fill-brand-blue text-brand-blue" : ""}`} />
        )}
        {saved ? "Saved in Wishlist" : "Save to Wishlist"}
      </button>

      {isAuthenticated && !isDemoFallback && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setReportOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600 transition-colors"
          >
            <Flag className="h-3.5 w-3.5" />
            Report an issue with this course
          </button>

          {reportOpen && (
            <form onSubmit={handleReport} className="mt-3 rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 space-y-2.5">
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="input-field text-xs"
              >
                <option value="Broken video or resource">Broken video or resource</option>
                <option value="Inaccurate content">Inaccurate content</option>
                <option value="Inappropriate material">Inappropriate material</option>
              </select>
              <textarea
                rows={2}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Optional details for administrators..."
                className="input-field text-xs"
              />
              <button type="submit" disabled={reporting} className="btn-secondary w-full py-2 text-xs">
                {reporting ? "Submitting..." : "Submit Report"}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

export function CourseReviewForm({
  courseId,
  canReview,
}: {
  courseId: string;
  canReview: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!canReview) {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Enroll in this course to leave a verified student review.
      </p>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Could not submit review", description: data.error });
      } else {
        toast({ type: "success", title: "Review posted!", description: data.message });
        setComment("");
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="surface-card p-5 space-y-3">
      <h3 className="text-sm font-bold text-slate-900 dark:text-white">Write a Review</h3>
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => setRating(star)}
            aria-label={`Rate ${star} stars`}
            className="p-0.5"
          >
            <Star
              className={`h-5 w-5 ${
                star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300 dark:text-slate-600"
              }`}
            />
          </button>
        ))}
      </div>
      <textarea
        rows={3}
        required
        minLength={10}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share how this course helped you..."
        className="input-field"
      />
      <button type="submit" disabled={submitting} className="btn-primary text-xs">
        {submitting ? "Posting..." : "Post Review"}
      </button>
    </form>
  );
}
