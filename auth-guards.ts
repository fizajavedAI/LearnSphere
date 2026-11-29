import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Profile } from "@/types/database";

export async function requireAuthenticatedProfile() {
  if (!isSupabaseConfigured()) {
    return {
      errorResponse: NextResponse.json(
        { error: "Supabase is not configured. Add credentials to .env.local first." },
        { status: 503 }
      ),
      supabase: null,
      profile: null,
    };
  }

  const supabase = await createServerSupabase();
  if (!supabase) {
    return {
      errorResponse: NextResponse.json({ error: "Database client unavailable." }, { status: 503 }),
      supabase: null,
      profile: null,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      errorResponse: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
      supabase: null,
      profile: null,
    };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || !profile.is_active) {
    return {
      errorResponse: NextResponse.json({ error: "Account is inactive or missing." }, { status: 403 }),
      supabase: null,
      profile: null,
    };
  }

  return { errorResponse: null, supabase, profile: profile as Profile };
}

export async function requireInstructorOrAdmin() {
  const res = await requireAuthenticatedProfile();
  if (res.errorResponse || !res.profile) return res;

  const allowed =
    res.profile.role === "admin" ||
    (res.profile.role === "instructor" && res.profile.instructor_status === "approved");

  if (!allowed) {
    return {
      errorResponse: NextResponse.json(
        { error: "Approved instructor or administrator permissions required." },
        { status: 403 }
      ),
      supabase: null,
      profile: null,
    };
  }
  return res;
}

export async function requireAdmin() {
  const res = await requireAuthenticatedProfile();
  if (res.errorResponse || !res.profile) return res;

  if (res.profile.role !== "admin") {
    return {
      errorResponse: NextResponse.json(
        { error: "Administrator permissions required." },
        { status: 403 }
      ),
      supabase: null,
      profile: null,
    };
  }
  return res;
}
