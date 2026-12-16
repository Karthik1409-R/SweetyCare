import { lazy, Suspense, useEffect, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Plus,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import ReadingTable from "../components/ReadingTable.jsx";
import StatCard from "../components/StatCard.jsx";
import { useAuth } from "../context/authContext.js";
import { readingsService } from "../services/readingsService.js";

const GlucoseChart = lazy(() => import("../components/GlucoseChart.jsx"));

const quickSlots = [
  { label: "Morning fasting", slot: "morning_fasting", style: "bg-sweety-mint text-sweety-primary" },
  { label: "After breakfast", slot: "after_breakfast", style: "bg-sweety-soft text-sweety-deep" },
  { label: "After lunch", slot: "after_lunch", style: "bg-[#e6f0e9] text-sweety-forest" },
  { label: "After dinner", slot: "after_dinner", style: "bg-[#f0f7f1] text-[#4f805b]" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const [period, setPeriod] = useState("week");
  const [summary, setSummary] = useState(null);
  const [chartReadings, setChartReadings] = useState([]);
  const [recentReadings, setRecentReadings] = useState([]);
  const [loadedPeriod, setLoadedPeriod] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      readingsService.getSummary(period),
      readingsService.list(period),
      readingsService.recent(5),
    ])
      .then(([nextSummary, nextChartReadings, nextRecentReadings]) => {
        if (!active) return;
        setSummary(nextSummary);
        setChartReadings(nextChartReadings);
        setRecentReadings(nextRecentReadings);
        setError("");
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError.response?.data?.message ||
              "Could not load your readings. Please try again.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadedPeriod(period);
      });

    return () => {
      active = false;
    };
  }, [period]);

  async function handleDelete(id) {
    setDeletingId(id);
    setError("");
    try {
      await readingsService.remove(id);
      const [nextSummary, nextChartReadings, nextRecentReadings] = await Promise.all([
        readingsService.getSummary(period),
        readingsService.list(period),
        readingsService.recent(5),
      ]);
      setSummary(nextSummary);
      setChartReadings(nextChartReadings);
      setRecentReadings(nextRecentReadings);
      setNotice("Reading deleted.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not delete this reading. Please try again.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  function handlePeriodChange(nextPeriod) {
    setError("");
    setPeriod(nextPeriod);
  }

  const loading = loadedPeriod !== period;
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date());
  const hasReadings = (summary?.average !== null && summary?.average !== undefined)
    || recentReadings.length > 0;
  const summaryNote = hasReadings ? `${period === "week" ? "Last 7" : "Last 30"} days` : "No readings yet";

  return (
    <div className="space-y-7">
      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss message" className="text-emerald-700" onClick={() => setNotice("")} type="button">×</button>
        </div>
      )}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">
          <span>{error}</span>
          <button className="font-semibold underline" onClick={() => window.location.reload()} type="button">Retry</button>
        </div>
      )}

      <section className="flex flex-col justify-between gap-5 rounded-3xl border border-[#e0ece2] bg-gradient-to-br from-[#e7f4e9] via-[#f3f8f3] to-[#e6f1e8] p-5 sm:flex-row sm:items-center sm:p-7 lg:p-8">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-sweety-primary">
            <CalendarDays size={15} /> {today}
          </p>
          <h1 className="mb-2 font-display text-2xl font-extrabold tracking-tight text-sweety-forest sm:text-3xl">
            Welcome back, {user?.name}!
          </h1>
          <p className="m-0 text-sm text-sweety-muted">Take control of your health, one reading at a time.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sweety-primary px-4 text-sm font-bold text-white shadow-md shadow-emerald-900/15 transition hover:-translate-y-0.5 hover:bg-sweety-deep" to="/readings/add">
            <Plus size={18} /> Add New Reading
          </Link>
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#cfe2d2] bg-white/85 px-4 text-sm font-bold text-sweety-deep transition hover:bg-white" to="/reports">
            <Activity size={17} /> View Reports
          </Link>
        </div>
      </section>

      <section aria-label="Glucose summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarDays} label="Today's Readings" value={summary?.today_count ?? null} note={hasReadings ? "Readings today" : "No readings yet"} tone="primary" />
        <StatCard icon={Activity} label={`Average Glucose · ${period}`} value={summary?.average ?? null} note={summaryNote} tone="sage" />
        <StatCard icon={ArrowUpRight} label="Highest Reading" value={summary?.highest ?? null} note={summaryNote} tone="light" />
        <StatCard icon={ArrowDownRight} label="Lowest Reading" value={summary?.lowest ?? null} note={summaryNote} tone="forest" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(260px,0.8fr)]">
        <div className="min-w-0">
          {loading ? (
            <div className="grid min-h-[350px] place-items-center rounded-2xl border border-sweety-border bg-white text-sm text-sweety-muted">
              Loading glucose trends…
            </div>
          ) : (
            <Suspense fallback={<div className="grid min-h-[350px] place-items-center rounded-2xl border border-sweety-border bg-white text-sm text-sweety-muted">Loading chart…</div>}>
              <GlucoseChart readings={chartReadings} period={period} onPeriodChange={handlePeriodChange} />
            </Suspense>
          )}
        </div>
        <section className="rounded-2xl border border-sweety-border bg-white p-5 shadow-[0_3px_14px_rgba(22,58,42,0.04)]">
          <div className="mb-4">
            <h2 className="m-0 font-display text-base font-bold text-sweety-forest">Quick actions</h2>
            <p className="mb-0 mt-1 text-xs text-sweety-muted">Log a reading for a time slot</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {quickSlots.map((item) => (
              <Link
                className="flex items-center gap-3 rounded-xl border border-sweety-border p-3 text-xs font-semibold text-sweety-forest transition hover:border-[#cce4d1] hover:bg-sweety-background"
                key={item.slot}
                to={`/readings/add?slot=${item.slot}`}
              >
                <span className={`grid size-9 place-items-center rounded-xl ${item.style}`}>
                  <Clock3 size={17} />
                </span>
                <span>{item.label}</span>
                <Plus className="ml-auto text-sweety-subtle" size={16} />
              </Link>
            ))}
            <Link className="flex items-center justify-center gap-2 rounded-xl bg-sweety-background p-3 text-xs font-bold text-sweety-muted transition hover:bg-sweety-mint hover:text-sweety-primary" to="/readings">
              View all readings
            </Link>
            <Link className="flex items-center justify-center gap-2 rounded-xl bg-sweety-background p-3 text-xs font-bold text-sweety-muted transition hover:bg-sweety-mint hover:text-sweety-primary" to="/reports">
              <Activity size={16} /> Generate reports
            </Link>
          </div>
        </section>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="m-0 font-display text-lg font-bold text-sweety-forest">Recent readings</h2>
            <p className="mb-0 mt-1 text-xs text-sweety-muted">Your latest five entries</p>
          </div>
          <Link className="shrink-0 text-xs font-bold text-sweety-primary transition hover:text-sweety-deep" to="/readings">
            View all
          </Link>
        </div>
        {loading ? (
          <div className="grid min-h-40 place-items-center rounded-2xl border border-sweety-border bg-white text-sm text-sweety-muted">
            Loading readings…
          </div>
        ) : (
          <ReadingTable
            readings={recentReadings}
            onDelete={handleDelete}
            deletingId={deletingId}
            emptyTitle="Your reading history starts here"
            emptyMessage="Add your first glucose reading to see it in this list."
          />
        )}
      </section>
    </div>
  );
}
