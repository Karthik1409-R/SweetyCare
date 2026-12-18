import { lazy, Suspense, useEffect, useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Download,
} from "lucide-react";
import ReadingTable from "../components/ReadingTable.jsx";
import StatCard from "../components/StatCard.jsx";
import { readingsService } from "../services/readingsService.js";
import { timeSlotLabels } from "../utils/readingLabels.js";

const GlucoseChart = lazy(() => import("../components/GlucoseChart.jsx"));

const reportTypes = [
  { value: "daily", label: "Daily" },
  { value: "month-to-date", label: "Month-to-date" },
  { value: "monthly", label: "Monthly (previous calendar month)" },
];

const reportTitles = {
  daily: "Daily report",
  "month-to-date": "Month-to-date report",
  monthly: "Monthly report",
};

function getLocalToday() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function csvEscape(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export default function Reports() {
  const [reportType, setReportType] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(getLocalToday);
  const [reportResult, setReportResult] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  const today = getLocalToday();
  const requestKey = `${reportType}:${selectedDate}:${retryCount}`;

  useEffect(() => {
    let active = true;

    readingsService.getReport(reportType, selectedDate)
      .then((result) => {
        if (active) setReportResult({ key: requestKey, report: result, error: "" });
      })
      .catch((requestError) => {
        if (active) {
          setReportResult({
            key: requestKey,
            report: null,
            error: requestError.response?.data?.message ||
              "Could not load your report. Please try again.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [reportType, selectedDate, retryCount, requestKey]);

  const currentResult = reportResult?.key === requestKey ? reportResult : null;
  const report = currentResult?.report || null;
  const error = currentResult?.error || "";
  const loading = currentResult === null;

  function downloadReport() {
    const rows = [
      ["Date", "Time slot", "Glucose (mg/dL)"],
      ...report.readings.map((reading) => [
        reading.reading_date,
        timeSlotLabels[reading.time_slot] || reading.time_slot,
        reading.value,
      ]),
    ];
    const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `sweetycare-${reportType}-${selectedDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const rangeLabel = report
    ? report.startDate === report.endDate
      ? formatDate(report.startDate)
      : `${formatDate(report.startDate)} – ${formatDate(report.endDate)}`
    : formatDate(selectedDate);

  return (
    <div className="space-y-6">
      <section className="space-y-5">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-sweety-primary">
            Your data, clearly presented
          </p>
          <h1 className="mb-2 font-display text-2xl font-extrabold text-sweety-forest">
            Glucose reports
          </h1>
          <p className="m-0 text-sm text-sweety-muted">
            Review your glucose readings and statistics for a date range.
          </p>
        </div>

        <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(170px,0.8fr)_minmax(220px,1.2fr)_auto]">
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-sweety-muted" htmlFor="report-date">
            Report date
            <input
              className="h-11 w-full rounded-xl border border-sweety-border bg-white px-3 text-sm font-medium text-sweety-forest outline-none transition focus:border-sweety-primary focus:ring-4 focus:ring-sweety-primary/10"
              id="report-date"
              max={today}
              onChange={(event) => {
                if (event.target.value && event.target.value <= today) {
                  setSelectedDate(event.target.value);
                }
              }}
              type="date"
              value={selectedDate}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-semibold text-sweety-muted" htmlFor="report-type">
            Report type
            <select
              className="h-11 w-full rounded-xl border border-sweety-border bg-white px-3 text-sm font-medium text-sweety-forest outline-none transition focus:border-sweety-primary focus:ring-4 focus:ring-sweety-primary/10"
              id="report-type"
              onChange={(event) => setReportType(event.target.value)}
              value={reportType}
            >
              {reportTypes.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>

          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sweety-accent px-4 text-sm font-bold text-white shadow-sm shadow-[#f28c28]/25 transition hover:bg-sweety-accent-deep disabled:cursor-not-allowed disabled:opacity-50"
            disabled={loading || !report?.readings.length}
            onClick={downloadReport}
            type="button"
          >
            <Download size={17} /> Download CSV
          </button>
        </div>
      </section>

      <section className="flex flex-col justify-between gap-3 rounded-2xl border border-sweety-border bg-white p-5 shadow-[0_4px_16px_rgba(15,92,69,0.04)] sm:flex-row sm:items-center sm:p-6">
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-sweety-primary">
            {reportTitles[reportType]}
          </p>
          <h2 className="m-0 font-display text-lg font-bold text-sweety-forest">{rangeLabel}</h2>
        </div>
        <p className="m-0 rounded-full bg-sweety-soft px-3 py-1 text-xs font-bold text-sweety-primary">
          {report ? `${report.statistics.total} ${report.statistics.total === 1 ? "reading" : "readings"}` : "Selected reporting period"}
        </p>
      </section>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sweety-accent-border bg-sweety-accent-soft px-4 py-3 text-sm text-[#9a4408]" role="alert">
          <span>{error}</span>
          <button
            className="font-semibold underline"
            onClick={() => setRetryCount((count) => count + 1)}
            type="button"
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid min-h-48 place-items-center rounded-2xl border border-sweety-border bg-white text-sm text-sweety-muted" role="status">
          Preparing your report…
        </div>
      ) : report && (
        <>
          <section aria-label="Report statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={ArrowUpRight}
              label="Highest reading"
              value={report.statistics.highest}
              note="mg/dL"
              tone="primary"
            />
            <StatCard
              icon={ArrowDownRight}
              label="Lowest reading"
              value={report.statistics.lowest}
              note="mg/dL"
              tone="sage"
            />
            <StatCard
              icon={Activity}
              label="Average reading"
              value={report.statistics.average === null ? null : report.statistics.average.toFixed(1)}
              note="mg/dL"
              tone="light"
            />
            <StatCard
              icon={CalendarDays}
              label="Total readings"
              value={report.statistics.total}
              note="in this period"
              tone="forest"
            />
          </section>

          {report.readings.length > 0 && (
            <Suspense fallback={<div className="grid min-h-[300px] place-items-center rounded-2xl border border-sweety-border bg-white text-sm text-sweety-muted">Loading chart…</div>}>
              <GlucoseChart
                readings={report.readings}
                period="month"
                showPeriodFilter={false}
              />
            </Suspense>
          )}

          <section className="space-y-3">
            <div>
              <h2 className="m-0 font-display text-lg font-bold text-sweety-forest">Reading details</h2>
              <p className="mb-0 mt-1 text-xs text-sweety-muted">
                Every reading recorded during this report period.
              </p>
            </div>
            <ReadingTable
              readings={report.readings}
              emptyTitle="No readings found for this period"
              emptyMessage="Start tracking your glucose levels!"
            />
          </section>
        </>
      )}
    </div>
  );
}
