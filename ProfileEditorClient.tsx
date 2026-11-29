"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/providers/ToastProvider";
import type { Profile } from "@/types/database";

const INTEREST_OPTIONS = [
  "Programming",
  "Artificial Intelligence",
  "Web Development",
  "UI/UX Design",
  "Data Science",
  "Business",
  "Mathematics",
];

export function ProfileEditorClient({ profile }: { profile: Profile }) {
  const router = useRouter();
  const { toast } = useToast();
  const [fullName, setFullName] = useState(profile.full_name);
  const [headline, setHeadline] = useState(profile.headline || "");
  const [bio, setBio] = useState(profile.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || "");
  const [interests, setInterests] = useState<string[]>(profile.learning_interests || []);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const toggleInterest = (topic: string) => {
    setInterests((prev) =>
      prev.includes(topic) ? prev.filter((item) => item !== topic) : [...prev, topic]
    );
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast({ type: "error", title: "Invalid file", description: "Please upload an image file." });
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast({ type: "error", title: "File too large", description: "Maximum avatar size is 3MB." });
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setUploading(true);
    const ext = file.name.split(".").pop() || "png";
    const filePath = `${profile.id}/avatar-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(filePath, file, { upsert: true });

    if (error) {
      setUploading(false);
      toast({ type: "error", title: "Upload failed", description: error.message });
      return;
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
    setAvatarUrl(data.publicUrl);
    setUploading(false);
    toast({ type: "success", title: "Avatar uploaded", description: "Click Save Profile to confirm." });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          headline,
          bio,
          learning_interests: interests,
          avatar_url: avatarUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ type: "error", title: "Update failed", description: data.error });
      } else {
        toast({ type: "success", title: "Profile updated", description: data.message });
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="surface-card p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
        <div className="relative h-20 w-20 rounded-2xl bg-brand-navy dark:bg-brand-blue text-white flex items-center justify-center text-xl font-bold overflow-hidden shrink-0">
          {avatarUrl ? (
            <img src={avatarUrl} alt={fullName} className="h-full w-full object-cover" />
          ) : (
            fullName.slice(0, 2).toUpperCase()
          )}
        </div>
        <div className="space-y-2">
          <label className="btn-secondary cursor-pointer text-xs">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
            {uploading ? "Uploading..." : "Change Profile Photo"}
            <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </label>
          <p className="text-[11px] text-slate-500">PNG, JPG, or WebP up to 3MB.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="profile-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="input-field"
          />
        </div>
        <div>
          <label htmlFor="profile-email" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
            Email Address
          </label>
          <input
            id="profile-email"
            type="email"
            disabled
            value={profile.email}
            className="input-field opacity-70 cursor-not-allowed"
          />
        </div>
      </div>

      <div>
        <label htmlFor="profile-headline" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
          Headline
        </label>
        <input
          id="profile-headline"
          type="text"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          placeholder="e.g. Computer Science Undergraduate · Aspiring ML Engineer"
          className="input-field"
        />
      </div>

      <div>
        <label htmlFor="profile-bio" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
          Bio
        </label>
        <textarea
          id="profile-bio"
          rows={4}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell instructors and peers about your learning goals..."
          className="input-field"
        />
      </div>

      <div>
        <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
          Learning Interests
        </p>
        <div className="flex flex-wrap gap-2">
          {INTEREST_OPTIONS.map((topic) => {
            const active = interests.includes(topic);
            return (
              <button
                key={topic}
                type="button"
                onClick={() => toggleInterest(topic)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                  active
                    ? "border-brand-blue bg-blue-50 dark:bg-blue-950/60 text-brand-blue"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      </div>

      <button type="submit" disabled={saving} className="btn-primary">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {saving ? "Saving..." : "Save Profile"}
      </button>
    </form>
  );
}
