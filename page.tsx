import Link from "next/link";
import { Award, CheckCircle2, Search, XCircle } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getCertificateByCode, getCurrentUserProfile } from "@/lib/data";

export default async function VerifyCertificatePage({
  params,
  searchParams,
}: {
  params: Promise<{ certificateId: string }>;
  searchParams: Promise<{ code?: string }>;
}) {
  const { certificateId } = await params;
  const sp = await searchParams;
  const lookupCode = (sp.code || (certificateId !== "demo" ? certificateId : "")).trim().toUpperCase();

  const [{ profile }, certificate] = await Promise.all([
    getCurrentUserProfile(),
    lookupCode ? getCertificateByCode(lookupCode) : Promise.resolve(null),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar profile={profile} />
      <main className="flex-1 py-14 sm:py-20">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-brand-blue">
              <Award className="h-7 w-7" />
            </div>
            <h1 className="text-3xl font-extrabold text-brand-navy dark:text-white">
              Certificate Verification
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Verify the authenticity of any LearnSphere course completion certificate by entering its unique ID.
            </p>
          </div>

          <form method="GET" action="/verify/lookup" className="surface-card p-4 flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              name="code"
              defaultValue={lookupCode}
              placeholder="Enter Certificate ID (e.g. LS-2026-A1B2C3D4)"
              className="input-field font-mono flex-1"
              required
            />
            <button type="submit" className="btn-primary whitespace-nowrap">
              <Search className="h-4 w-4" />
              Verify ID
            </button>
          </form>

          {lookupCode ? (
            certificate ? (
              <div className="surface-card p-8 border-emerald-200 dark:border-emerald-800 space-y-6">
                <div className="flex items-center gap-3 text-brand-success">
                  <CheckCircle2 className="h-7 w-7 shrink-0" />
                  <div>
                    <h2 className="text-lg font-bold">Valid LearnSphere Certificate</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Issued after verified lesson and quiz completion.
                    </p>
                  </div>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-sm">
                  <div>
                    <dt className="text-xs text-slate-500">Certificate ID</dt>
                    <dd className="font-mono font-bold text-slate-900 dark:text-white mt-0.5">
                      {certificate.certificate_code}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Issued Date</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {new Date(certificate.issued_at).toLocaleDateString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Recipient</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {certificate.student_name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Instructor</dt>
                    <dd className="font-semibold text-slate-900 dark:text-white mt-0.5">
                      {certificate.instructor_name}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs text-slate-500">Course Completed</dt>
                    <dd className="text-base font-bold text-brand-navy dark:text-blue-300 mt-0.5">
                      {certificate.course_title}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="surface-card p-8 text-center space-y-3">
                <XCircle className="h-10 w-10 text-red-500 mx-auto" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Certificate Not Found
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No verified certificate matched ID <span className="font-mono font-semibold">{lookupCode}</span>.
                </p>
              </div>
            )
          ) : (
            <div className="surface-card p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              Enter a certificate code above or open a verification link from your{" "}
              <Link href="/dashboard/certificates" className="text-brand-blue hover:underline">
                Certificates Dashboard
              </Link>
              .
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
