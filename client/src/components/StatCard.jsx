export default function StatCard({ icon: Icon, label, value, note, tone }) {
  const styles = {
    primary: "bg-sweety-mint text-sweety-primary",
    sage: "bg-sweety-soft text-sweety-deep",
    forest: "bg-[#e6f0e9] text-sweety-forest",
    light: "bg-[#f0f7f1] text-[#4f805b]",
  };

  return (
    <article className="rounded-2xl border border-sweety-border bg-white p-4 shadow-[0_3px_14px_rgba(22,58,42,0.04)] transition hover:-translate-y-0.5 hover:border-[#cce4d1] hover:shadow-[0_10px_24px_rgba(22,58,42,0.08)] sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <p className="m-0 text-xs font-semibold text-sweety-muted">{label}</p>
        <span className={`grid size-9 place-items-center rounded-xl ${styles[tone]}`}>
          <Icon size={18} />
        </span>
      </div>
      <p className="m-0 font-display text-2xl font-extrabold tracking-tight text-sweety-forest">
        {value ?? "—"}
        {value !== null && value !== undefined && note === "mg/dL" && (
          <span className="ml-1.5 text-[10px] font-semibold tracking-normal text-sweety-subtle">mg/dL</span>
        )}
      </p>
      <p className="mb-0 mt-1 text-[10px] text-sweety-subtle">
        {note === "mg/dL" ? "Recorded values" : note}
      </p>
    </article>
  );
}
