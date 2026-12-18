import { CalendarDays, Pencil, Trash2 } from "lucide-react";
import { formatReadingDate, timeSlotLabels } from "../utils/readingLabels.js";

export default function ReadingTable({
  readings,
  onEdit,
  onDelete,
  deletingId,
  emptyTitle = "No readings yet",
  emptyMessage = "Your saved glucose readings will appear here.",
  emptyAction = null,
  footer = null,
}) {
  const showActions = Boolean(onEdit || onDelete);

  if (readings.length === 0) {
    return (
      <div className="grid min-h-52 place-items-center rounded-2xl border border-dashed border-sweety-border bg-white px-5 py-8 text-center">
        <div>
          <span className="mx-auto mb-3 grid size-11 place-items-center rounded-2xl bg-sweety-mint text-sweety-primary">
            <CalendarDays size={20} />
          </span>
          <p className="mb-1 font-semibold text-sweety-forest">{emptyTitle}</p>
          <p className="m-0 text-xs text-sweety-muted">{emptyMessage}</p>
          {emptyAction && <div className="mt-4">{emptyAction}</div>}
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-sweety-border bg-white shadow-[0_4px_16px_rgba(15,92,69,0.04)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[540px] border-collapse text-left">
          <thead className="bg-sweety-soft">
            <tr className="text-[10px] font-bold uppercase tracking-wider text-sweety-primary">
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5">Time slot</th>
              <th className="px-5 py-3.5">Glucose</th>
              {showActions && <th className="px-5 py-3.5 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-sweety-border">
            {readings.map((reading) => {
              const slotLabel = timeSlotLabels[reading.time_slot] || reading.time_slot;
              const dateLabel = formatReadingDate(reading.reading_date);

              return (
                <tr
                  className="text-sm text-sweety-forest transition hover:bg-sweety-surface"
                  data-reading-id={reading.id}
                  key={reading.id}
                >
                  <td className="whitespace-nowrap px-5 py-4 text-xs text-sweety-muted">{dateLabel}</td>
                  <td className="whitespace-nowrap px-5 py-4 text-xs font-semibold">{slotLabel}</td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="font-display font-bold text-sweety-forest">{reading.value}</span>
                    <span className="ml-1 text-[10px] text-sweety-muted">mg/dL</span>
                  </td>
                  {showActions && (
                    <td className="whitespace-nowrap px-5 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {onEdit && (
                          <button
                            aria-label={`Edit ${slotLabel} from ${dateLabel}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sweety-border bg-white px-2.5 text-xs font-semibold text-sweety-primary transition hover:border-sweety-primary/40 hover:bg-sweety-mint"
                            onClick={() => onEdit(reading)}
                            type="button"
                          >
                            <Pencil size={13} />
                            <span>Edit</span>
                          </button>
                        )}
                        {onDelete && (
                          <button
                            aria-label={`Delete ${slotLabel} from ${dateLabel}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sweety-accent-border bg-white px-2.5 text-xs font-semibold text-[#b8580e] transition hover:bg-sweety-accent-soft disabled:opacity-50"
                            disabled={deletingId === reading.id}
                            onClick={() => onDelete(reading)}
                            type="button"
                          >
                            <Trash2 size={13} className="text-sweety-accent" />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {footer}
    </div>
  );
}
