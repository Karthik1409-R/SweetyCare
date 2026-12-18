import { useEffect } from "react";
import { AlertTriangle, Trash2, X } from "lucide-react";
import { formatReadingDate, timeSlotLabels } from "../utils/readingLabels.js";

export default function DeleteConfirmDialog({
  reading,
  pending = false,
  error = "",
  onCancel,
  onConfirm,
}) {
  useEffect(() => {
    if (!reading) return undefined;

    function handleKeyDown(event) {
      if (event.key === "Escape" && !pending) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [reading, pending, onCancel]);

  if (!reading) return null;

  const slotLabel = timeSlotLabels[reading.time_slot] || reading.time_slot;
  const dateLabel = formatReadingDate(reading.reading_date);

  return (
    <div
      aria-labelledby="delete-reading-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-sweety-overlay p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) {
          onCancel();
        }
      }}
      role="dialog"
    >
      <div className="w-full max-w-md rounded-2xl border border-sweety-border bg-white p-5 shadow-2xl sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sweety-accent-soft text-sweety-accent">
              <AlertTriangle size={19} />
            </span>
            <div>
              <h2 className="m-0 font-display text-lg font-extrabold text-sweety-forest" id="delete-reading-title">
                Delete reading?
              </h2>
              <p className="mb-0 mt-0.5 text-xs text-sweety-muted">
                This action cannot be undone.
              </p>
            </div>
          </div>
          <button
            aria-label="Close delete confirmation"
            className="grid size-9 place-items-center rounded-lg text-sweety-muted transition hover:bg-sweety-soft hover:text-sweety-primary disabled:opacity-50"
            disabled={pending}
            onClick={onCancel}
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-4 rounded-xl border border-sweety-border bg-sweety-surface p-3.5 text-xs text-sweety-forest">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-sweety-muted">{dateLabel}</span>
            <span className="font-bold text-sweety-forest">
              {reading.value} <span className="font-normal text-sweety-muted">mg/dL</span>
            </span>
          </div>
          <p className="mb-0 mt-1 font-semibold text-sweety-primary">{slotLabel}</p>
        </div>

        <p className="mb-4 text-xs leading-5 text-sweety-muted">
          Are you sure you want to delete this glucose reading from your health history?
        </p>

        {error && (
          <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs leading-5 text-rose-800" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2.5 border-t border-sweety-border pt-4 sm:flex-row sm:justify-end">
          <button
            className="inline-flex min-h-10 items-center justify-center rounded-xl border border-sweety-border px-4 text-sm font-bold text-sweety-muted transition hover:bg-sweety-soft disabled:opacity-50"
            disabled={pending}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-sweety-accent px-4 text-sm font-bold text-white shadow-sm transition hover:bg-sweety-accent-deep disabled:cursor-wait disabled:opacity-60"
            disabled={pending}
            onClick={onConfirm}
            type="button"
          >
            {pending ? "Deleting…" : <><Trash2 size={15} /> Delete</>}
          </button>
        </div>
      </div>
    </div>
  );
}
