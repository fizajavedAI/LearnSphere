import Link from "next/link";
import { Compass, HeartHandshake, Lightbulb, ShieldCheck, Target, Users } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { getCurrentUserProfile } from "@/lib/data";

const VALUES = [
  {
    icon: Target,
    title: "Structured Mastery",
    description: "Every course follows clear learning objectives, progressive modules, and verified assessments.",
  },
  {
    icon: Lightbulb,
    title: "Active Practice",
    description: "Learners retain more by building projects, solving quizzes, and writing notes alongside lessons.",
  },
  {
    icon: ShieldCheck,
    title: "Earned Credibility",
    description: "Certificates are only awarded when required lessons and assessments are genuinely completed.",
  },
  {
    icon: HeartHandshake,
    title: "Accessible Education",
    description: "High-contrast typography, light/dark modes, and responsive layouts across every device.",
  },
];

const TEAM = [
  { name: "Dr. Elena Vance (Demo Profile)", role: "Head of Curriculum & CS", focus: "Programming & Systems" },
  { name: "Prof. Marcus Chen (Demo Profile)", role: "AI Research Lead", focus: "Machine Learning & Ethics" },
  { name: "Maya Lin (Demo Profile)", role: "Principal Design Educator", focus: "UI/UX & Accessibility" },
];

export default async function AboutPage() {
  const { profile } = await getCurrentUserProfile();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar profile={profile} />
      <main className="flex-1">
        <section className="py-16 sm:py-20 bg-white dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3.5 py-1 text-xs font-semibold text-brand-blue">
              <Compass className="h-3.5 w-3.5" />
              About LearnSphere
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-navy dark:text-white">
              Empowering Modern Learners With Clarity and Structure
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              LearnSphere was designed around a simple belief: online education works best when curated video instruction, practical checkpoints, and measurable outcomes live together in one calm workspace.
            </p>
          </div>
        </section>

        <section className="py-16 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="surface-card p-8 space-y-3">
            <h2 className="text-xl font-bold text-brand-navy dark:text-white">Our Mission</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              To make high-rigor technical, analytical, and creative education accessible to learners everywhere through thoughtfully structured digital classrooms and verifiable achievement credentials.
            </p>
          </div>
          <div className="surface-card p-8 space-y-3">
            <h2 className="text-xl font-bold text-brand-navy dark:text-white">Our Vision</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              A world where every motivated student—regardless of geography—can build demonstrable competence, collaborate with passionate instructors, and lead tomorrow&apos;s innovations.
            </p>
          </div>
        </section>

        <section className="py-12 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-brand-navy dark:text-white mb-6">
            Core Values &amp; Learning Philosophy
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUES.map((v) => {
              const Icon = v.icon;
              return (
                <div key={v.title} className="surface-card p-6 space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-brand-blue">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">{v.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{v.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="py-14 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 mb-6">
            <Users className="h-5 w-5 text-brand-violet" />
            <h2 className="text-2xl font-bold text-brand-navy dark:text-white">
              Academic Leadership (Demo Team)
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TEAM.map((member) => (
              <div key={member.name} className="surface-card p-6 space-y-2">
                <div className="h-12 w-12 rounded-2xl bg-brand-navy dark:bg-brand-blue text-white flex items-center justify-center font-bold text-sm">
                  {member.name.slice(0, 2).toUpperCase()}
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white pt-2">{member.name}</h3>
                <p className="text-xs font-semibold text-brand-blue">{member.role}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Focus: {member.focus}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link href="/courses" className="btn-primary">
              Browse the Course Catalog
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
