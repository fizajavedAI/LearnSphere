"use client";

import React, { useState } from "react";
import { Loader2, Mail, CheckCircle2 } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);
    setLoading(true);

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", message: data.error || "Subscription failed." });
      } else {
        setStatus({ type: "success", message: data.message });
        setEmail("");
      }
    } catch {
      setStatus({ type: "error", message: "Network error. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md space-y-2.5">
      <div className="flex flex-col sm:flex-row gap-2.5">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email address"
          className="input-field flex-1 bg-white dark:bg-slate-900"
        />
        <button type="submit" disabled={loading} className="btn-primary whitespace-nowrap">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
          Subscribe
        </button>
      </div>
      {status && (
        <p
          className={`flex items-center gap-1.5 text-xs ${
            status.type === "success" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
          }`}
        >
          {status.type === "success" && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
          {status.message}
        </p>
      )}
    </form>
  );
}
