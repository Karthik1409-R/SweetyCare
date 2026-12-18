import { useState } from "react";
import { Activity, ArrowLeft, CalendarDays, CheckCircle2 } from "lucide-react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { readingsService } from "../services/readingsService.js";
import {
  getLocalToday,
  timeSlots,
  validateReadingForm,
} from "../utils/readingLabels.js";

export default function AddReading() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const returnTo = location.state?.from === "/readings" ? "/readings" : "/dashboard";
  const requestedSlot = searchParams.get("slot");
  const initialSlot = timeSlots.some((slot) => slot.value === requestedSlot)
    ? requestedSlot
    : timeSlots[0].value;
  const [form, setForm] = useState({
    reading_date: getLocalToday(),
    time_slot: initialSlot,
    value: "",
  });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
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
      const result = await readingsService.create(payload);
      navigate(returnTo, {
        replace: true,
        state: { notice: result.message || "Reading saved successfully." },
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not save your reading. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link className="inline-flex items-center gap-2 text-xs font-bold text-sweety-primary transition hover:text-sweety-accent" to={returnTo}>
        <ArrowLeft size={16} /> {returnTo === "/readings" ? "Back to readings" : "Back to dashboard"}
      </Link>
      <section className="rounded-3xl border border-sweety-border bg-gradient-to-br from-sweety-soft via-white to-sweety-accent-soft/60 p-6 sm:p-8">
        <span className="mb-4 grid size-11 place-items-center rounded-2xl bg-sweety-primary text-white shadow-sm">
          <Activity size={21} />
        </span>
        <h1 className="mb-2 font-display text-2xl font-extrabold text-sweety-forest">Add a glucose reading</h1>
        <p className="m-0 max-w-lg text-sm leading-6 text-sweety-muted">
          Record a reading to keep your personal health history up to date.
        </p>
      </section>

      <form className="space-y-5 rounded-2xl border border-sweety-border bg-white p-5 shadow-[0_4px_16px_rgba(15,92,69,0.04)] sm:p-7" noValidate onSubmit={handleSubmit}>
        <div>
          <label className="mb-2 block text-xs font-bold text-sweety-forest" htmlFor="reading-date">Reading date</label>
          <div className="flex items-center gap-3 rounded-xl border border-sweety-border bg-sweety-soft px-3.5 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
            <CalendarDays aria-hidden="true" className="text-sweety-subtle" size={18} />
            <input
              className="h-12 min-w-0 flex-1 bg-transparent text-sm text-sweety-forest outline-none"
              disabled={pending}
              id="reading-date"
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
          <label className="mb-2 block text-xs font-bold text-sweety-forest" htmlFor="reading-slot">Time slot</label>
          <select
            className="h-12 w-full rounded-xl border border-sweety-border bg-sweety-soft px-3.5 text-sm text-sweety-forest outline-none transition focus:border-sweety-primary focus:bg-white focus-within:ring-4 focus:ring-sweety-primary/10"
            disabled={pending}
            id="reading-slot"
            name="time_slot"
            onChange={updateField}
            required
            value={form.time_slot}
          >
            {timeSlots.map((slot) => <option key={slot.value} value={slot.value}>{slot.label}</option>)}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-xs font-bold text-sweety-forest" htmlFor="reading-value">Glucose value</label>
          <div className="flex items-center rounded-xl border border-sweety-border bg-sweety-soft pr-4 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
            <input
              className="h-12 min-w-0 flex-1 bg-transparent px-3.5 text-sm text-sweety-forest outline-none"
              disabled={pending}
              id="reading-value"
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
          <p className="mb-0 mt-1.5 text-[11px] text-sweety-subtle">Enter a whole number between 40 and 600 mg/dL.</p>
        </div>

        {error && <p className="m-0 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs leading-5 text-rose-800" role="alert">{error}</p>}

        <div className="flex flex-col-reverse gap-3 border-t border-sweety-border pt-5 sm:flex-row sm:justify-end">
          <Link className="inline-flex min-h-11 items-center justify-center rounded-xl border border-sweety-border px-5 text-sm font-bold text-sweety-muted transition hover:bg-sweety-soft" to={returnTo}>
            Cancel
          </Link>
          <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sweety-accent px-5 text-sm font-bold text-white shadow-sm shadow-[#f28c28]/25 transition hover:bg-sweety-accent-deep disabled:cursor-wait disabled:opacity-60" disabled={pending} type="submit">
            {pending ? "Saving…" : <><CheckCircle2 size={17} /> Save reading</>}
          </button>
        </div>
      </form>
    </div>
  );
}
