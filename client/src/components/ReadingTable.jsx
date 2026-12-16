import { CalendarDays, Trash2 } from "lucide-react";
import { timeSlotLabels } from "../utils/readingLabels.js";

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

export default function ReadingTable({
  readings,
  onDelete,
  deletingId,
  emptyTitle = "No readings yet",
  emptyMessage = "Your saved glucose readings will appear here.",
}) {
  if (readings.length === 0) {
    return (
      <div className="grid min-h-52 place-items-center rounded-2xl border border-dashed border-[#cce4d1] bg-white px-5 text-center">
        <div>
          <span className="mx-auto mb-3 grid size-11 place-items-center rounded-2xl bg-sweety-soft text-sweety-primary">
            <CalendarDays size={20} />
          </span>
          <p className="mb-1 font-semibold text-sweety-forest">{emptyTitle}</p>
          <p className="m-0 text-xs text-sweety-muted">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-sweety-border bg-white shadow-[0_3px_14px_rgba(22,58,42,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead className="bg-sweety-soft">
            <tr className="text-[10px] font-bold uppercase tracking-wider text-sweety-muted">
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5">Time slot</th>
              <th className="px-5 py-3.5">Glucose</th>
              {onDelete && <th className="px-5 py-3.5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-sweety-border">
            {readings.map((reading) => (
              <tr className="text-sm text-sweety-forest transition hover:bg-sweety-background" key={reading.id}>
                <td className="whitespace-nowrap px-5 py-4 text-xs text-sweety-muted">{formatDate(reading.reading_date)}</td>
                <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold">{timeSlotLabels[reading.time_slot] || reading.time_slot}</td>
                <td className="whitespace-nowrap px-5 py-4">
                  <span className="font-display font-bold text-sweety-forest">{reading.value}</span>
                  <span className="ml-1 text-[10px] text-sweety-muted">mg/dL</span>
                </td>
                {onDelete && (
                  <td className="px-5 py-3 text-right">
                    <button
                      aria-label={`Delete ${timeSlotLabels[reading.time_slot] || "reading"} from ${formatDate(reading.reading_date)}`}
                      className="inline-grid size-9 place-items-center rounded-lg text-sweety-subtle transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                      disabled={deletingId === reading.id}
                      onClick={() => onDelete(reading.id)}
                      type="button"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
