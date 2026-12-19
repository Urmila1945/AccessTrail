const STATUS = {
  requested: { label: "Requested", cls: "bg-amber-500/15 text-amber-400 border-amber-500/30" },
  approved:  { label: "Approved",  cls: "bg-blue-500/15 text-blue-400 border-blue-500/30" },
  granted:   { label: "Granted",   cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" },
  revoked:   { label: "Revoked",   cls: "bg-slate-700 text-slate-400 border-slate-600" },
  rejected:  { label: "Rejected",  cls: "bg-rose-500/15 text-rose-400 border-rose-500/30" },
  overdue:   { label: "Overdue",   cls: "bg-rose-500/15 text-rose-400 border-rose-500/30 animate-pulse" },
};

export default function StatusBadge({ status, isOverdue }) {
  const key = isOverdue && status === "granted" ? "overdue" : status;
  const cfg = STATUS[key] || STATUS.requested;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}
