import { useState } from "react";
import { Activity, ArrowLeft, CalendarDays, CheckCircle2 } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { readingsService } from "../services/readingsService.js";

const timeSlots = [
  { value: "morning_fasting", label: "Morning fasting" },
  { value: "after_breakfast", label: "After breakfast" },
  { value: "after_lunch", label: "After lunch" },
  { value: "after_dinner", label: "After dinner" },
];

function getToday() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

export default function AddReading() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const requestedSlot = searchParams.get("slot");
  const initialSlot = timeSlots.some((slot) => slot.value === requestedSlot)
    ? requestedSlot
    : timeSlots[0].value;
  const [form, setForm] = useState({
    reading_date: getToday(),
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
    setError("");
    setPending(true);
    try {
      const result = await readingsService.create({
        ...form,
        value: Number(form.value),
      });
      navigate("/dashboard", {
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
      <Link className="inline-flex items-center gap-2 text-xs font-bold text-sweety-muted transition hover:text-sweety-primary" to="/dashboard">
        <ArrowLeft size={16} /> Back to dashboard
      </Link>
      <section className="rounded-3xl border border-[#e0ece2] bg-gradient-to-br from-[#e7f4e9] via-[#f3f8f3] to-[#e6f1e8] p-6 sm:p-8">
        <span className="mb-4 grid size-11 place-items-center rounded-2xl bg-white/85 text-sweety-primary">
          <Activity size={21} />
        </span>
        <h1 className="mb-2 font-display text-2xl font-extrabold text-sweety-forest">Add a glucose reading</h1>
        <p className="m-0 max-w-lg text-sm leading-6 text-sweety-muted">
          Record a reading to keep your personal health history up to date.
        </p>
      </section>

      <form className="space-y-5 rounded-2xl border border-sweety-border bg-white p-5 shadow-[0_3px_14px_rgba(22,58,42,0.04)] sm:p-7" onSubmit={handleSubmit}>
        <div>
          <label className="mb-2 block text-xs font-bold text-sweety-forest" htmlFor="reading-date">Reading date</label>
          <div className="flex items-center gap-3 rounded-xl border border-sweety-border bg-sweety-background px-3.5 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
            <CalendarDays aria-hidden="true" className="text-sweety-subtle" size={18} />
            <input
              className="h-12 min-w-0 flex-1 bg-transparent text-sm text-sweety-forest outline-none"
              id="reading-date"
              max={getToday()}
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
            className="h-12 w-full rounded-xl border border-sweety-border bg-sweety-background px-3.5 text-sm text-sweety-forest outline-none transition focus:border-sweety-primary focus:bg-white focus:ring-4 focus:ring-sweety-primary/10"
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
          <div className="flex items-center rounded-xl border border-sweety-border bg-sweety-background pr-4 transition focus-within:border-sweety-primary focus-within:bg-white focus-within:ring-4 focus-within:ring-sweety-primary/10">
            <input
              className="h-12 min-w-0 flex-1 bg-transparent px-3.5 text-sm text-sweety-forest outline-none"
              id="reading-value"
              max="600"
              min="40"
              name="value"
              onChange={updateField}
              placeholder="For example, 105"
              required
              type="number"
              value={form.value}
            />
            <span className="text-xs font-semibold text-sweety-muted">mg/dL</span>
          </div>
          <p className="mb-0 mt-1.5 text-[11px] text-sweety-subtle">Enter a whole number between 40 and 600 mg/dL.</p>
        </div>

        {error && <p className="m-0 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs leading-5 text-rose-800" role="alert">{error}</p>}

        <div className="flex flex-col-reverse gap-3 border-t border-sweety-border pt-5 sm:flex-row sm:justify-end">
          <Link className="inline-flex min-h-11 items-center justify-center rounded-xl border border-sweety-border px-5 text-sm font-bold text-sweety-muted transition hover:bg-sweety-background" to="/readings">
            Cancel
          </Link>
          <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sweety-primary px-5 text-sm font-bold text-white shadow-sm shadow-emerald-900/10 transition hover:bg-sweety-deep disabled:cursor-wait disabled:opacity-60" disabled={pending} type="submit">
            {pending ? "Saving…" : <><CheckCircle2 size={17} /> Save reading</>}
          </button>
        </div>
      </form>
    </div>
  );
}
