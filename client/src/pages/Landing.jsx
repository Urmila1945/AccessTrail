import { useNavigate } from "react-router-dom";

const features = [
  { icon: "🔐", title: "Access Control", desc: "Track who has access to which tool, approved by whom and until when." },
  { icon: "📋", title: "Audit Trail", desc: "Every action is logged. Full visibility into your access history." },
  { icon: "🚀", title: "Instant Approvals", desc: "Tool owners approve or reject requests in one click." },
  { icon: "⏰", title: "Expiry Alerts", desc: "Get notified before access expires. Never miss a renewal." },
  { icon: "🔄", title: "Offboarding", desc: "Structured offboarding checklist ensures zero access leaks." },
  { icon: "👥", title: "Role-Based", desc: "Admin, Owner, Employee — each sees exactly what they need." },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0F172A] text-white overflow-hidden">

      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">A</div>
          <span className="font-bold text-lg tracking-tight">AccessTrail</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/login")}
            className="px-4 py-2 text-sm text-slate-300 hover:text-white transition"
          >Sign in</button>
          <button
            onClick={() => navigate("/signup")}
            className="px-4 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 rounded-lg transition"
          >Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative flex flex-col items-center text-center px-6 pt-20 pb-32">
        {/* Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

        <span className="relative inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
          Access Governance, Simplified
        </span>

        <h1 className="relative text-5xl sm:text-6xl font-bold leading-tight max-w-3xl">
          Know{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
            who has access
          </span>{" "}
          to what — always.
        </h1>

        <p className="relative mt-6 text-lg text-slate-400 max-w-xl leading-relaxed">
          AccessTrail records every access request, approval, and revocation.
          Built for teams that take security seriously.
        </p>

        <div className="relative mt-10 flex flex-col sm:flex-row items-center gap-4">
          <button
            onClick={() => navigate("/signup")}
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-sm transition shadow-lg shadow-indigo-500/25"
          >
            Start for free →
          </button>
          <button
            onClick={() => navigate("/login")}
            className="px-8 py-3.5 border border-slate-700 hover:border-slate-500 rounded-xl font-semibold text-sm text-slate-300 hover:text-white transition"
          >
            Sign in to dashboard
          </button>
        </div>

        {/* Demo credentials pill */}
        <div className="relative mt-8 rounded-xl border border-slate-700/60 bg-slate-800/50 px-6 py-3 text-xs text-slate-400 backdrop-blur">
          Demo login: <span className="text-indigo-300 font-mono">admin@accesstrail.dev</span> / <span className="text-indigo-300 font-mono">Admin@123</span>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-slate-800 bg-slate-900/50 py-8">
        <div className="max-w-4xl mx-auto grid grid-cols-3 divide-x divide-slate-800 text-center">
          {[["5 Roles", "Granular access control"], ["100% Audited", "Every action logged"], ["Real-time", "Instant status updates"]].map(([val, label]) => (
            <div key={val} className="px-8">
              <p className="text-2xl font-bold text-white">{val}</p>
              <p className="mt-1 text-xs text-slate-500">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold">Everything you need to govern access</h2>
          <p className="mt-3 text-slate-400 text-sm">One platform. Full visibility. Zero surprises.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-slate-800 bg-slate-900/60 p-6 hover:border-indigo-500/50 hover:bg-slate-800/60 transition-all"
            >
              <span className="text-3xl">{f.icon}</span>
              <h3 className="mt-4 font-semibold text-white">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative px-6 py-24 text-center">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[500px] h-[300px] bg-indigo-600/15 rounded-full blur-3xl" />
        </div>
        <h2 className="relative text-3xl font-bold">Ready to take control?</h2>
        <p className="relative mt-3 text-slate-400 text-sm">Set up in minutes. No credit card required.</p>
        <button
          onClick={() => navigate("/signup")}
          className="relative mt-8 px-10 py-4 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold transition shadow-xl shadow-indigo-500/20"
        >
          Create your account →
        </button>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8 text-center text-xs text-slate-600">
        © {new Date().getFullYear()} AccessTrail. Built for secure teams.
      </footer>
    </div>
  );
}
