import { AlertTriangle } from "lucide-react";

export function SetupBanner({
  title = "Supabase Backend Not Yet Configured",
  description = "You are currently viewing clearly labeled demonstration catalog data. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local and run the SQL migrations in supabase/migrations to enable live authentication, database persistence, and storage uploads.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="rounded-xl border border-amber-300/80 dark:border-amber-700/60 bg-amber-50/90 dark:bg-amber-950/40 px-4 py-3 text-amber-950 dark:text-amber-100">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm leading-relaxed">
          <p className="font-semibold">{title}</p>
          <p className="text-amber-800 dark:text-amber-200/90 mt-0.5">{description}</p>
        </div>
      </div>
    </div>
  );
}
