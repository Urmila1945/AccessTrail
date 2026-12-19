import { Link } from "react-router-dom";

const ROLES = [
  { value: "employee", label: "Employee", desc: "Request and view access" },
  { value: "owner", label: "Tool Owner", desc: "Approve requests for your tools" },
  { value: "admin", label: "Admin", desc: "Full governance control" },
];

export default function Signup() {
  return (
    <div className="min-h-screen bg-[#0F172A] flex">

      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-600/20 via-indigo-600/10 to-transparent" />
        <div className="absolute top-1/2 left-0 w-80 h-80 bg-violet-600/20 rounded-full blur-3xl" />

        <Link to="/login" className="relative flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center font-bold text-white">A</div>
          <span className="font-bold text-xl text-white tracking-tight">AccessTrail</span>
        </Link>

        <div className="relative">
          <h2 className="text-4xl font-bold text-white leading-snug">
            Join your team on{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">
              AccessTrail
            </span>
          </h2>
          <p className="mt-4 text-slate-400 text-sm leading-relaxed max-w-sm">
            Request access to the tools you need, track approvals in real time, and stay compliant — all in one place.
          </p>

          <div className="mt-10 flex flex-col gap-3">
            {ROLES.map((r) => (
              <div key={r.value} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3">
                <div className="w-2 h-2 rounded-full bg-indigo-400 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-white">{r.label}</p>
                  <p className="text-xs text-slate-500">{r.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-slate-600">© {new Date().getFullYear()} AccessTrail</p>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">

          <Link to="/login" className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center font-bold text-white text-sm">A</div>
            <span className="font-bold text-white">AccessTrail</span>
          </Link>

          {/* Info box explaining admin-provisioned accounts */}
          <div className="rounded-2xl border border-slate-700 bg-slate-800/50 p-8">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center mb-5">
              <svg className="w-6 h-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>

            <h1 className="text-2xl font-bold text-white">Account access</h1>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              AccessTrail accounts are provisioned by your organization's admin. Self-registration is disabled to maintain access governance.
            </p>

            <div className="mt-6 rounded-xl border border-slate-700 bg-slate-900/60 p-4 flex flex-col gap-3">
              {[
                { step: "1", text: "Contact your IT admin or team lead" },
                { step: "2", text: "They create your account via the admin panel" },
                { step: "3", text: "Sign in with the credentials they provide" },
              ].map((item) => (
                <div key={item.step} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-400 flex-shrink-0">
                    {item.step}
                  </div>
                  <p className="text-sm text-slate-300">{item.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3">
              <p className="text-xs text-amber-400/80">
                <span className="font-semibold text-amber-400">Demo?</span> Use the quick-login buttons on the sign-in page to try any role instantly.
              </p>
            </div>

            <Link
              to="/login"
              className="mt-6 flex w-full items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 text-sm font-semibold text-white transition shadow-lg shadow-indigo-500/20"
            >
              Go to Sign in →
            </Link>
          </div>

          <p className="mt-6 text-center text-xs text-slate-600">
            © {new Date().getFullYear()} AccessTrail — Access Governance Platform
          </p>
        </div>
      </div>
    </div>
  );
}
