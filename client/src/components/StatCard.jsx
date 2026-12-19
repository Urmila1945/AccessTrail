export default function StatCard({ label, value, color = "indigo" }) {
  const colors = {
    indigo: "bg-indigo-500/10 border-indigo-500/20 text-indigo-300",
    green:  "bg-emerald-500/10 border-emerald-500/20 text-emerald-300",
    amber:  "bg-amber-500/10 border-amber-500/20 text-amber-300",
    red:    "bg-rose-500/10 border-rose-500/20 text-rose-300",
    slate:  "bg-slate-800 border-slate-700 text-slate-300",
  };
  return (
    <div className={`rounded-xl border p-5 ${colors[color]} transition hover:-translate-y-0.5`}>
      <p className="text-xs font-medium opacity-70">{label}</p>
      <p className="mt-1 text-3xl font-semibold">{value ?? "—"}</p>
    </div>
  );
}
