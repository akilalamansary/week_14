import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

const FEATURES = [
  {
    icon: ShieldCheck,
    title: 'Firebase Authentication',
    description:
      'Email/Password registration with profile updates, Google Sign-In popup, password reset emails, and persistent sessions via onAuthStateChanged.',
  },
  {
    icon: CheckCircle2,
    title: 'Controlled Forms & Validation',
    description:
      'Every input is React-controlled with touched-state tracking, email/course-code regex checks, password strength metering, and accessible error alerts.',
  },
  {
    icon: Lock,
    title: 'Protected SPA Routes',
    description:
      'PrivateRoute guards /dashboard and /profile, handles auth loading cleanly, and returns you to your intended route right after login.',
  },
]

export function LandingPage() {
  const { user, isFirebaseConfigured, enterDemoMode } = useAuth()

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            Week 14 Challenge • React + Vite + Tailwind + Firebase Auth
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Organize every course,{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              master every deadline.
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            StudyFlow is a single-page study planner and course tracker powered by
            Firebase Authentication, strictly controlled React forms, real-time
            validation, and protected user workspaces.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-500"
              >
                Open My Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-500"
                >
                  Create Free Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/login"
                  className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
                >
                  Sign In
                </Link>
                {!isFirebaseConfigured && (
                  <button
                    type="button"
                    onClick={() => enterDemoMode('Classroom Demo')}
                    className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm font-semibold text-amber-300 transition hover:bg-amber-500/20"
                  >
                    Try Demo Preview
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* Visual Preview Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl shadow-indigo-500/10">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Live Workspace Snapshot
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                <Flame className="h-3.5 w-3.5" />
                75% On Track
              </span>
            </div>

            <div className="space-y-3">
              {[
                {
                  course: 'WEB 401',
                  title: 'Implement Firebase Auth & Protected Routes',
                  badge: 'High Priority',
                  badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
                },
                {
                  course: 'CSE 305',
                  title: 'Dynamic Programming Practice Set',
                  badge: 'In Progress',
                  badgeClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
                },
                {
                  course: 'CSE 220',
                  title: 'Review BCNF & Indexing Slides',
                  badge: 'Completed',
                  badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
                },
              ].map((item) => (
                <div
                  key={item.course}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold text-cyan-400">
                      {item.course}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${item.badgeClass}`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-100">{item.title}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon
          return (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-6 transition hover:border-indigo-500/40"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mb-2 text-lg font-semibold text-white">
                {feature.title}
              </h2>
              <p className="text-sm leading-relaxed text-slate-400">
                {feature.description}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
