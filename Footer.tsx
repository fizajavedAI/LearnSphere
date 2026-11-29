import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo />
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              A modern online learning platform built for structured skill mastery, hands-on projects, and verified achievement.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/courses" className="hover:text-brand-blue transition-colors">Explore Courses</Link></li>
              <li><Link href="/#categories" className="hover:text-brand-blue transition-colors">Categories</Link></li>
              <li><Link href="/dashboard" className="hover:text-brand-blue transition-colors">Student Dashboard</Link></li>
              <li><Link href="/instructor" className="hover:text-brand-blue transition-colors">Instructor Studio</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Company</h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/about" className="hover:text-brand-blue transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-brand-blue transition-colors">Contact Support</Link></li>
              <li><Link href="/auth/signup?role=instructor" className="hover:text-brand-blue transition-colors">Become an Instructor</Link></li>
              <li><Link href="/verify/demo" className="hover:text-brand-blue transition-colors">Verify a Certificate</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Account</h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link href="/auth/login" className="hover:text-brand-blue transition-colors">Sign In</Link></li>
              <li><Link href="/auth/signup" className="hover:text-brand-blue transition-colors">Create Free Account</Link></li>
              <li><Link href="/auth/forgot-password" className="hover:text-brand-blue transition-colors">Reset Password</Link></li>
              <li><Link href="/dashboard/certificates" className="hover:text-brand-blue transition-colors">My Certificates</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} LearnSphere. Learn Today. Lead Tomorrow.</p>
          <p>Built with Next.js, TypeScript, Tailwind CSS &amp; Supabase.</p>
        </div>
      </div>
    </footer>
  );
}
