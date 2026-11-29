"use client";

import React, { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  Flag,
  FolderPlus,
  Settings,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import type { Category, Course, Profile } from "@/types/database";

type AdminTab = "users" | "courses" | "reports" | "categories" | "settings";

interface ContentReport {
  id: string;
  reason: string;
  details: string;
  status: "open" | "dismissed" | "resolved";
  created_at: string;
  course?: { title?: string };
}

export function AdminConsoleClient({
  initialUsers,
  initialCourses,
  initialCategories,
  initialReports,
  initialSettings,
}: {
  initialUsers: Profile[];
  initialCourses: Course[];
  initialCategories: Category[];
  initialReports: ContentReport[];
  initialSettings: Record<string, unknown>;
}) {
  const { toast } = useToast();
  const [tab, setTab] = useState<AdminTab>("users");
  const [users, setUsers] = useState<Profile[]>(initialUsers);
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [reports, setReports] = useState<ContentReport[]>(initialReports);

  // Category creation
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");

  // Settings
  const [platformName, setPlatformName] = useState(String(initialSettings.platformName ?? "LearnSphere"));
  const [tagline, setTagline] = useState(String(initialSettings.tagline ?? "Learn Today. Lead Tomorrow."));
  const [allowApplications, setAllowApplications] = useState(
    Boolean(initialSettings.allowInstructorApplications ?? true)
  );
  const [maintenanceMode, setMaintenanceMode] = useState(Boolean(initialSettings.maintenanceMode ?? false));

  const updateUser = async (
    userId: string,
    payload: { role?: Profile["role"]; instructor_status?: Profile["instructor_status"]; is_active?: boolean }
  ) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...payload }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Action failed", description: data.error });
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === userId ? data.profile : u)));
    toast({ type: "success", title: "User updated" });
  };

  const updateCourseStatus = async (courseId: string, status: Course["status"]) => {
    const res = await fetch("/api/admin/courses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Update failed", description: data.error });
      return;
    }
    setCourses((prev) => prev.map((c) => (c.id === courseId ? { ...c, status } : c)));
    toast({ type: "success", title: `Course ${status}` });
  };

  const deleteCourse = async (courseId: string) => {
    const res = await fetch(`/api/admin/courses?id=${courseId}`, { method: "DELETE" });
    if (res.ok) {
      setCourses((prev) => prev.filter((c) => c.id !== courseId));
      toast({ type: "success", title: "Course deleted" });
    }
  };

  const updateReport = async (reportId: string, status: ContentReport["status"]) => {
    const res = await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reportId, status }),
    });
    if (res.ok) {
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
      toast({ type: "success", title: `Report ${status}` });
    }
  };

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: catName, description: catDesc }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ type: "error", title: "Could not add category", description: data.error });
      return;
    }
    setCategories((prev) => [...prev, data.category]);
    setCatName("");
    setCatDesc("");
    toast({ type: "success", title: "Category added" });
  };

  const deleteCategory = async (id: string) => {
    const res = await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast({ type: "success", title: "Category deleted" });
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        platformName,
        tagline,
        allowInstructorApplications: allowApplications,
        maintenanceMode,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      toast({ type: "success", title: "Settings saved", description: data.message });
    } else {
      toast({ type: "error", title: "Save failed", description: data.error });
    }
  };

  const pendingInstructors = users.filter((u) => u.instructor_status === "pending");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { key: "users", label: `Users & Approvals (${pendingInstructors.length} pending)`, icon: Users },
          { key: "courses", label: `Courses (${courses.length})`, icon: BookOpen },
          { key: "reports", label: `Reported Content (${reports.filter((r) => r.status === "open").length})`, icon: Flag },
          { key: "categories", label: `Categories (${categories.length})`, icon: FolderPlus },
          { key: "settings", label: "Platform Settings", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as AdminTab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                tab === t.key
                  ? "bg-brand-navy text-white dark:bg-brand-blue"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "users" && (
        <div className="surface-card p-6 space-y-4 overflow-x-auto">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Students, Instructors &amp; Applications
          </h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2.5 pr-4">User</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Instructor Status</th>
                <th className="py-2.5 pr-4">State</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-slate-900 dark:text-white">{u.full_name}</p>
                    <p className="text-slate-500">{u.email}</p>
                  </td>
                  <td className="py-3 pr-4 capitalize">{u.role}</td>
                  <td className="py-3 pr-4 capitalize">{u.instructor_status}</td>
                  <td className="py-3 pr-4">
                    <span className={u.is_active ? "text-brand-success font-semibold" : "text-red-500 font-semibold"}>
                      {u.is_active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td className="py-3 text-right space-x-2 whitespace-nowrap">
                    {u.instructor_status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateUser(u.id, { role: "instructor", instructor_status: "approved" })}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 font-semibold text-brand-success"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve Instructor
                        </button>
                        <button
                          type="button"
                          onClick={() => updateUser(u.id, { instructor_status: "rejected" })}
                          className="inline-flex items-center gap-1 rounded-lg bg-red-50 dark:bg-red-950/60 px-2.5 py-1 font-semibold text-red-600"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => updateUser(u.id, { is_active: !u.is_active })}
                      className="btn-secondary px-2.5 py-1 text-[11px]"
                    >
                      {u.is_active ? "Suspend" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "courses" && (
        <div className="surface-card p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Manage Platform Courses</h2>
          {courses.map((c) => (
            <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 dark:border-slate-800 p-3.5 text-xs">
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{c.title}</p>
                <p className="text-slate-500">
                  {c.instructor_display_name} · Status: <strong className="capitalize">{c.status}</strong>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateCourseStatus(c.id, c.status === "published" ? "archived" : "published")}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  {c.status === "published" ? "Archive" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteCourse(c.id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "reports" && (
        <div className="surface-card p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Reported Content Queue</h2>
          {reports.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">No content reports submitted.</p>
          ) : (
            reports.map((r) => (
              <div key={r.id} className="rounded-xl border border-slate-100 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">
                    {r.course?.title ?? "Course"} — {r.reason}
                  </p>
                  <p className="text-slate-500 mt-0.5">{r.details || "No extra details provided."}</p>
                  <span className="inline-block mt-1 font-semibold capitalize text-brand-blue">Status: {r.status}</span>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => updateReport(r.id, "resolved")} className="btn-primary px-3 py-1.5 text-xs">
                    Resolve
                  </button>
                  <button type="button" onClick={() => updateReport(r.id, "dismissed")} className="btn-secondary px-3 py-1.5 text-xs">
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "categories" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={addCategory} className="lg:col-span-5 surface-card p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Add Category</h2>
            <input required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Category name" className="input-field text-xs" />
            <textarea rows={2} value={catDesc} onChange={(e) => setCatDesc(e.target.value)} placeholder="Short description" className="input-field text-xs" />
            <button type="submit" className="btn-primary w-full text-xs">Add Category</button>
          </form>

          <div className="lg:col-span-7 surface-card p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Active Categories</h2>
            {categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between rounded-xl border border-slate-100 dark:border-slate-800 p-3 text-xs">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{cat.name}</p>
                  <p className="text-slate-500">{cat.description}</p>
                </div>
                <button type="button" onClick={() => deleteCategory(cat.id)} className="text-red-600 p-1.5 hover:bg-red-50 rounded-lg">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "settings" && (
        <form onSubmit={saveSettings} className="surface-card p-6 space-y-4 max-w-xl">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Platform Settings</h2>
          <div>
            <label className="block text-xs font-medium mb-1">Platform Name</label>
            <input value={platformName} onChange={(e) => setPlatformName(e.target.value)} className="input-field text-xs" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Tagline</label>
            <input value={tagline} onChange={(e) => setTagline(e.target.value)} className="input-field text-xs" />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={allowApplications} onChange={(e) => setAllowApplications(e.target.checked)} />
            Allow new instructor applications
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={maintenanceMode} onChange={(e) => setMaintenanceMode(e.target.checked)} />
            Enable maintenance banner
          </label>
          <button type="submit" className="btn-primary text-xs">Save Settings</button>
        </form>
      )}
    </div>
  );
}
