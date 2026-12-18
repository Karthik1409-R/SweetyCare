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
import DeleteConfirmDialog from "../components/DeleteConfirmDialog.jsx";
import EditReadingModal from "../components/EditReadingModal.jsx";
import ReadingTable from "../components/ReadingTable.jsx";
import StatCard from "../components/StatCard.jsx";
import { useAuth } from "../context/authContext.js";
import { readingsService } from "../services/readingsService.js";

const GlucoseChart = lazy(() => import("../components/GlucoseChart.jsx"));

const quickSlots = [
  { label: "Morning fasting", slot: "morning_fasting", style: "bg-sweety-mint text-sweety-primary" },
  { label: "After breakfast", slot: "after_breakfast", style: "bg-sweety-soft text-sweety-deep" },
  { label: "After lunch", slot: "after_lunch", style: "bg-sweety-accent-soft text-sweety-accent" },
  { label: "After dinner", slot: "after_dinner", style: "bg-sweety-primary text-white" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const now = new Date();
  const currentYear = now.getFullYear();
  const yearOptions = Array.from({ length: 6 }, (_, index) => currentYear - index);

  const [period, setPeriod] = useState("week");
  const [selectedMonth, setSelectedMonth] = useState(() => now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [refreshCount, setRefreshCount] = useState(0);
  const [chartRetryCount, setChartRetryCount] = useState(0);

  const [dashboardState, setDashboardState] = useState({
    key: "",
    summary: null,
    recentReadings: [],
    error: "",
  });

  const [chartState, setChartState] = useState({
    key: "",
    readings: [],
    error: "",
  });

  const [notice, setNotice] = useState(location.state?.notice || "");
  const [editingReading, setEditingReading] = useState(null);
  const [deletingReading, setDeletingReading] = useState(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const requestKey = `${period}:${refreshCount}`;
  const chartRequestKey = `${selectedMonth}:${selectedYear}:${refreshCount}:${chartRetryCount}`;

  useEffect(() => {
    let active = true;
    Promise.all([
      readingsService.getSummary(period),
      readingsService.recent(5),
    ])
      .then(([nextSummary, nextRecentReadings]) => {
        if (!active) return;
        setDashboardState({
          key: requestKey,
          summary: nextSummary,
          recentReadings: nextRecentReadings,
          error: "",
        });
      })
      .catch((requestError) => {
        if (active) {
          setDashboardState((current) => ({
            ...current,
            key: requestKey,
            error:
              requestError.response?.data?.message ||
              "Could not load your readings. Please try again.",
          }));
        }
      });

    return () => {
      active = false;
    };
  }, [period, refreshCount, requestKey]);

  useEffect(() => {
    let active = true;
    readingsService
      .list({
        month: selectedMonth,
        year: selectedYear,
        limit: 200,
      })
      .then((readings) => {
        if (!active) return;
        setChartState({
          key: chartRequestKey,
          readings,
          error: "",
        });
      })
      .catch((requestError) => {
        if (active) {
          setChartState((current) => ({
            ...current,
            key: chartRequestKey,
            error:
              requestError.response?.data?.message ||
              "Could not load monthly chart readings.",
          }));
        }
      });

    return () => {
      active = false;
    };
  }, [selectedMonth, selectedYear, refreshCount, chartRetryCount, chartRequestKey]);

  async function handleSaveEdit(id, payload) {
    const result = await readingsService.update(id, payload);
    setEditingReading(null);
    setNotice(result.message || "Reading updated successfully.");
    setRefreshCount((count) => count + 1);
  }

  async function handleConfirmDelete() {
    if (!deletingReading) return;
    setDeletePending(true);
    setDeleteError("");
    try {
      const result = await readingsService.remove(deletingReading.id);
      setDeletingReading(null);
      setNotice(result.message || "Reading deleted successfully.");
      setRefreshCount((count) => count + 1);
    } catch (requestError) {
      setDeleteError(
        requestError.response?.data?.message ||
          "Could not delete this reading. Please try again.",
      );
    } finally {
      setDeletePending(false);
    }
  }

  const loading = dashboardState.key !== requestKey;
  const chartLoading = chartState.key !== chartRequestKey;
  const { summary, recentReadings, error } = dashboardState;
  const chartReadings = chartState.readings;
  const chartError = chartState.key === chartRequestKey ? chartState.error : "";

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
        <div className="flex items-center justify-between gap-3 rounded-xl border border-sweety-border bg-sweety-mint/60 px-4 py-3 text-sm font-medium text-sweety-primary" role="status">
          <span>{notice}</span>
          <button aria-label="Dismiss message" className="text-sweety-primary" onClick={() => setNotice("")} type="button">×</button>
        </div>
      )}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sweety-accent-border bg-sweety-accent-soft px-4 py-3 text-sm text-[#9a4408]" role="alert">
          <span>{error}</span>
          <button className="font-semibold underline" onClick={() => setRefreshCount((count) => count + 1)} type="button">Retry</button>
        </div>
      )}

      <section className="flex flex-col justify-between gap-5 rounded-3xl border border-sweety-border bg-gradient-to-br from-sweety-soft via-sweety-card to-sweety-accent-soft/60 p-5 shadow-[0_6px_22px_rgba(15,92,69,0.05)] sm:flex-row sm:items-center sm:p-7 lg:p-8">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-sweety-primary">
            <CalendarDays className="text-sweety-accent" size={15} /> {today}
          </p>
          <h1 className="mb-2 font-display text-2xl font-extrabold tracking-tight text-sweety-forest sm:text-3xl">
            Welcome back, {user?.name}!
          </h1>
          <p className="m-0 text-sm text-sweety-muted">Take control of your health, one reading at a time.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sweety-accent px-4 text-sm font-bold text-white shadow-md shadow-[#f28c28]/25 transition hover:-translate-y-0.5 hover:bg-sweety-accent-deep" to="/readings/add">
            <Plus size={18} /> Add New Reading
          </Link>
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-sweety-primary/25 bg-white px-4 text-sm font-bold text-sweety-primary transition hover:border-sweety-primary hover:bg-sweety-soft" to="/reports">
            <Activity size={17} /> View Reports
          </Link>
        </div>
      </section>

      <section aria-label="Glucose summary" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 font-display text-sm font-bold text-sweety-forest">Summary overview</h2>
          <div className="flex rounded-xl border border-sweety-border bg-white p-1" aria-label="Summary period">
            {["week", "month"].map((option) => (
              <button
                aria-pressed={period === option}
                className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                  period === option
                    ? "bg-sweety-primary text-white shadow-sm"
                    : "text-sweety-muted hover:text-sweety-primary"
                }`}
                key={option}
                onClick={() => setPeriod(option)}
                type="button"
              >
                {option === "week" ? "7 days" : "30 days"}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard icon={CalendarDays} label="Today's Readings" value={summary?.today_count ?? null} note={hasReadings ? "Readings today" : "No readings yet"} tone="primary" />
          <StatCard icon={Activity} label={`Average Glucose · ${period}`} value={summary?.average ?? null} note={summaryNote} tone="sage" />
          <StatCard icon={ArrowUpRight} label="Highest Reading" value={summary?.highest ?? null} note={summaryNote} tone="light" />
          <StatCard icon={ArrowDownRight} label="Lowest Reading" value={summary?.lowest ?? null} note={summaryNote} tone="forest" />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(260px,0.8fr)]">
        <div className="min-w-0">
          <Suspense fallback={<div className="grid min-h-[380px] place-items-center rounded-2xl border border-sweety-border bg-white text-sm text-sweety-muted">Loading chart…</div>}>
            <GlucoseChart
              error={chartError}
              loading={chartLoading}
              onMonthChange={setSelectedMonth}
              onRetry={() => setChartRetryCount((count) => count + 1)}
              onYearChange={setSelectedYear}
              readings={chartReadings}
              selectedMonth={selectedMonth}
              selectedYear={selectedYear}
              showMonthYearFilter
              subtitle="Recorded readings by date for the selected month"
              title="Monthly glucose trends"
              yearOptions={yearOptions}
            />
          </Suspense>
        </div>
        <section className="rounded-2xl border border-sweety-border bg-white p-5 shadow-[0_4px_16px_rgba(15,92,69,0.04)]">
          <div className="mb-4">
            <h2 className="m-0 font-display text-base font-bold text-sweety-forest">Quick actions</h2>
            <p className="mb-0 mt-1 text-xs text-sweety-muted">Log a reading for a time slot</p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {quickSlots.map((item) => (
              <Link
                className="flex items-center gap-3 rounded-xl border border-sweety-border p-3 text-xs font-semibold text-sweety-forest transition hover:border-sweety-primary/35 hover:bg-sweety-surface"
                key={item.slot}
                to={`/readings/add?slot=${item.slot}`}
              >
                <span className={`grid size-9 place-items-center rounded-xl ${item.style}`}>
                  <Clock3 size={17} />
                </span>
                <span>{item.label}</span>
                <Plus className="ml-auto text-sweety-accent" size={16} />
              </Link>
            ))}
            <Link className="flex items-center justify-center gap-2 rounded-xl bg-sweety-soft p-3 text-xs font-bold text-sweety-primary transition hover:bg-sweety-mint" to="/readings">
              View all readings
            </Link>
            <Link className="flex items-center justify-center gap-2 rounded-xl bg-sweety-soft p-3 text-xs font-bold text-sweety-primary transition hover:bg-sweety-mint" to="/reports">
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
            onEdit={(reading) => {
              setNotice("");
              setEditingReading(reading);
            }}
            onDelete={(reading) => {
              setDeleteError("");
              setDeletingReading(reading);
            }}
            deletingId={deletePending ? deletingReading?.id : null}
            emptyTitle="Your reading history starts here"
            emptyMessage="Add your first glucose reading to see it in this list."
          />
        )}
      </section>

      {editingReading && (
        <EditReadingModal
          key={editingReading.id}
          reading={editingReading}
          onClose={() => setEditingReading(null)}
          onSave={handleSaveEdit}
        />
      )}

      <DeleteConfirmDialog
        reading={deletingReading}
        pending={deletePending}
        error={deleteError}
        onCancel={() => {
          if (!deletePending) {
            setDeleteError("");
            setDeletingReading(null);
          }
        }}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
