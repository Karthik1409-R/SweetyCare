import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Pencil, X } from "lucide-react";
import {
  getLocalToday,
  timeSlots,
  validateReadingForm,
} from "../utils/readingLabels.js";

export default function EditReadingModal({ reading, onClose, onSave }) {
  const [form, setForm] = useState({
    reading_date: reading?.reading_date || getLocalToday(),
    time_slot: reading?.time_slot || timeSlots[0].value,
    value: reading?.value !== undefined && reading?.value !== null ? String(reading.value) : "",
  });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !pending) {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, pending]);

  if (!reading) return null;

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const { error: validationError, payload } = validateReadingForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setPending(true);
    try {
      await onSave(reading.id, payload);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not update this reading. Please try again.",
      );
      setPending(false);
    }
  }

  return (
    <div
      aria-labelledby="edit-reading-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-sweety-forest/40 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget && !pending) {
          onClose();
        }
      }}
      role="dialog"
    >
      <div className="w-full max-w-md rounded-2xl border border-sweety-border bg-white p-5 shadow-xl sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sweety-mint text-sweety-primary">
              <Pencil size={18} />
            </span>
            <div>
              <h2 className="m-0 font-display text-lg font-extrabold text-sweety-forest" id="edit-reading-title">
                Edit reading
              </h2>
              <p className="mb-0 mt-0.5 text-xs text-sweety-muted">
                Update the date, time slot, or glucose level.
              </p>
            </div>
          </div>
          <button
            aria-label="Close edit dialog"
            className="grid size-9 place-items-center rounded-lg text-sweety-muted transition hover:bg-sweety-soft hover:text-sweety-forest disabled:opacity-50"
            disabled={pending}
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        <form className="space-y-4" noValidate onSubmit={handleSubmit}>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-sweety-forest" htmlFor="edit-reading-date">
              Reading date
            </label>
            <div className="flex items-center gap-2.5 rounded-xl border border-sweety-border bg-sweety-background px-3.5 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
              <CalendarDays aria-hidden="true" className="text-sweety-subtle" size={17} />
              <input
                className="h-11 min-w-0 flex-1 bg-transparent text-sm text-sweety-forest outline-none"
                disabled={pending}
                id="edit-reading-date"
                max={getLocalToday()}
                name="reading_date"
                onChange={updateField}
                required
                type="date"
                value={form.reading_date}
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-sweety-forest" htmlFor="edit-reading-slot">
              Time slot
            </label>
            <select
              className="h-11 w-full rounded-xl border border-sweety-border bg-sweety-background px-3.5 text-sm text-sweety-forest outline-none transition focus:border-sweety-primary focus:bg-white focus:ring-4 focus:ring-sweety-primary/10"
              disabled={pending}
              id="edit-reading-slot"
              name="time_slot"
              onChange={updateField}
              required
              value={form.time_slot}
            >
              {timeSlots.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-sweety-forest" htmlFor="edit-reading-value">
              Glucose value
            </label>
            <div className="flex items-center rounded-xl border border-sweety-border bg-sweety-background pr-3.5 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
              <input
                className="h-11 min-w-0 flex-1 bg-transparent px-3.5 text-sm text-sweety-forest outline-none"
                disabled={pending}
                id="edit-reading-value"
                max="600"
                min="40"
                name="value"
                onChange={updateField}
                placeholder="For example, 105"
                required
                step="1"
                type="number"
                value={form.value}
              />
              <span className="text-xs font-semibold text-sweety-muted">mg/dL</span>
            </div>
            <p className="mb-0 mt-1.5 text-[11px] text-sweety-subtle">
              Enter a whole number between 40 and 600 mg/dL.
            </p>
          </div>

          {error && (
            <p className="m-0 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs leading-5 text-rose-800" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2.5 border-t border-sweety-border pt-4 sm:flex-row sm:justify-end">
            <button
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-sweety-border px-4 text-sm font-bold text-sweety-muted transition hover:bg-sweety-background disabled:opacity-50"
              disabled={pending}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-sweety-primary px-4 text-sm font-bold text-white shadow-sm shadow-emerald-900/10 transition hover:bg-sweety-deep disabled:cursor-wait disabled:opacity-60"
              disabled={pending}
              type="submit"
            >
              {pending ? "Saving…" : <><CheckCircle2 size={16} /> Save changes</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
