import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <div className="min-h-screen bg-stone-950 text-white grain">
      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-stone-950/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <span className="font-display text-xl font-bold tracking-tight text-white">
            Mini AI-HRMS
          </span>
          <nav className="flex items-center gap-4">
            <Link
              to="/login"
              className="text-sm font-semibold text-stone-400 transition-colors hover:text-white"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-primary-500 px-4 py-2.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-primary-400 hover:shadow-soft-hover active:scale-[0.98]"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-28 pb-24 sm:px-6 sm:pt-36 sm:pb-32 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(16,185,129,0.18),transparent)]" />
        <div className="relative mx-auto max-w-4xl text-center">
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl animate-fade-in-up">
            HR that runs on
            <span className="bg-gradient-to-r from-primary-400 to-emerald-300 bg-clip-text text-transparent">
              {' '}AI & blockchain
            </span>
          </h1>
          <p className="mt-6 text-lg text-stone-400 sm:text-xl animate-fade-in-up stagger-1 opacity-0 [animation-fill-mode:forwards]">
            Manage employees, tasks, and productivity in one place. Optional on-chain logging for transparency.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4 animate-fade-in-up stagger-2 opacity-0 [animation-fill-mode:forwards]">
            <Link
              to="/register"
              className="rounded-full bg-primary-500 px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-primary-400 hover:shadow-soft-hover active:scale-[0.98]"
            >
              Create organization
            </Link>
            <Link
              to="/login"
              className="rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/5"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-white/10 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-display text-center text-2xl font-bold tracking-tight sm:text-3xl">
            Everything you need to run your team
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-stone-400">
            One dashboard for admins and a simple experience for employees.
          </p>
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: 'Dashboard & analytics',
                desc: 'See completion rates, productivity scores, and top performers at a glance.',
                icon: '▣',
              },
              {
                title: 'Employees & roles',
                desc: 'Add team members, assign roles and departments, link optional wallet addresses.',
                icon: '◇',
              },
              {
                title: 'Tasks & priorities',
                desc: 'Create tasks, assign to employees, track status. Optional blockchain logging.',
                icon: '◎',
              },
            ].map((f, i) => (
              <div
                key={f.title}
                className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-all duration-200 hover:border-primary-500/30 hover:bg-white/[0.08] hover:shadow-soft"
                style={{ animationDelay: `${0.1 + i * 0.05}s` }}
              >
                <span className="text-2xl text-primary-400">{f.icon}</span>
                <h3 className="mt-4 font-display text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-white/10 px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl rounded-3xl border border-primary-500/20 bg-gradient-to-br from-primary-500/15 to-emerald-500/10 p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Ready to get started?
          </h2>
          <p className="mt-3 text-stone-400">
            Create your organization in seconds. No credit card required.
          </p>
          <Link
            to="/register"
            className="mt-6 inline-block rounded-full bg-primary-500 px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-all hover:bg-primary-400 hover:shadow-soft-hover active:scale-[0.98]"
          >
            Register your organization
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-sm text-stone-500">Mini AI-HRMS</span>
          <div className="flex gap-6">
            <Link to="/login" className="text-sm text-stone-500 transition-colors hover:text-white">
              Sign in
            </Link>
            <Link to="/register" className="text-sm text-stone-500 transition-colors hover:text-white">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
