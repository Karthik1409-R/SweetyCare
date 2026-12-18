import { CalendarDays } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const timeSlots = [
  { key: "morning_fasting", label: "Morning fasting", color: "var(--theme-chart-line-one)" },
  { key: "after_breakfast", label: "After breakfast", color: "var(--theme-chart-line-two)" },
  { key: "after_lunch", label: "After lunch", color: "var(--theme-chart-line-three)" },
  { key: "after_dinner", label: "After dinner", color: "var(--theme-chart-line-four)" },
];

const slotOrder = new Map(timeSlots.map((slot, index) => [slot.key, index]));

const monthOptions = Array.from({ length: 12 }, (_, index) => {
  const monthNumber = index + 1;
  const label = new Intl.DateTimeFormat(undefined, { month: "long" }).format(
    new Date(2026, index, 1),
  );
  return { value: monthNumber, label };
});

function formatDay(value) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(
    new Date(`${value}T12:00:00`),
  );
}

function formatFullDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

function CustomChartTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const row = payload[0]?.payload;
  const sortedEntries = [...payload]
    .filter((entry) => entry.value !== undefined && entry.value !== null)
    .sort(
      (a, b) =>
        (slotOrder.get(a.dataKey) ?? 99) - (slotOrder.get(b.dataKey) ?? 99),
    );

  return (
    <div className="min-w-[190px] rounded-xl border border-sweety-border bg-white/95 p-3 shadow-lg backdrop-blur-sm">
      <p className="mb-2 border-b border-sweety-border pb-1.5 text-xs font-bold text-sweety-forest">
        {row?.fullDate || row?.label}
      </p>
      <ul className="m-0 list-none space-y-1.5 p-0">
        {sortedEntries.map((entry) => (
          <li
            className="flex items-center justify-between gap-4 text-xs"
            key={entry.dataKey}
          >
            <span className="flex items-center gap-2 font-medium text-sweety-muted">
              <span
                aria-hidden="true"
                className="size-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-display font-bold text-sweety-forest">
              {entry.value}{" "}
              <span className="font-sans text-[10px] font-medium text-sweety-subtle">
                mg/dL
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function GlucoseChart({
  readings = [],
  period,
  onPeriodChange,
  showPeriodFilter = true,
  showMonthYearFilter = false,
  selectedMonth,
  selectedYear,
  onMonthChange,
  onYearChange,
  yearOptions = [],
  loading = false,
  error = "",
  onRetry,
  title = "Glucose trends",
  subtitle = "Your recorded readings over time",
}) {
  const groupedReadings = new Map();
  readings.forEach((reading) => {
    const current = groupedReadings.get(reading.reading_date) || {
      date: reading.reading_date,
      label: formatDay(reading.reading_date),
      fullDate: formatFullDate(reading.reading_date),
    };
    current[reading.time_slot] = Number(reading.value);
    groupedReadings.set(reading.reading_date, current);
  });

  const chartData = [...groupedReadings.values()].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : 0,
  );

  const selectedMonthLabel =
    monthOptions.find((option) => option.value === selectedMonth)?.label || "";

  return (
    <section className="rounded-2xl border border-sweety-border bg-white p-4 shadow-[0_4px_16px_rgba(15,92,69,0.04)] sm:p-6">
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div>
          <h2 className="m-0 font-display text-base font-bold text-sweety-forest">
            {title}
          </h2>
          <p className="mb-0 mt-1 text-xs text-sweety-muted">{subtitle}</p>
        </div>

        {showMonthYearFilter ? (
          <div className="flex flex-wrap items-center gap-2" aria-label="Chart month and year filter">
            <label className="sr-only" htmlFor="chart-month-select">
              Month
            </label>
            <select
              aria-label="Select month"
              className="h-9 rounded-xl border border-sweety-border bg-sweety-surface px-3 text-xs font-semibold text-sweety-forest outline-none transition focus:border-sweety-primary focus:bg-white focus:ring-4 focus:ring-sweety-primary/10"
              id="chart-month-select"
              onChange={(event) => onMonthChange?.(Number(event.target.value))}
              value={selectedMonth}
            >
              {monthOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="chart-year-select">
              Year
            </label>
            <select
              aria-label="Select year"
              className="h-9 rounded-xl border border-sweety-border bg-sweety-surface px-3 text-xs font-semibold text-sweety-forest outline-none transition focus:border-sweety-primary focus:bg-white focus:ring-4 focus:ring-sweety-primary/10"
              id="chart-year-select"
              onChange={(event) => onYearChange?.(Number(event.target.value))}
              value={selectedYear}
            >
              {yearOptions.map((yearOption) => (
                <option key={yearOption} value={yearOption}>
                  {yearOption}
                </option>
              ))}
            </select>
          </div>
        ) : (
          showPeriodFilter && (
            <div className="flex rounded-xl bg-sweety-soft p-1" aria-label="Chart period">
              {["week", "month"].map((option) => (
                <button
                  aria-pressed={period === option}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    period === option
                      ? "bg-sweety-primary text-white shadow-sm"
                      : "text-sweety-muted hover:text-sweety-primary"
                  }`}
                  key={option}
                  onClick={() => onPeriodChange(option)}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
          )
        )}
      </div>

      {loading ? (
        <div
          className="flex min-h-[280px] flex-col items-center justify-center gap-2.5 rounded-xl bg-sweety-surface text-xs text-sweety-muted sm:min-h-[320px]"
          role="status"
        >
          <span
            aria-hidden="true"
            className="size-6 animate-spin rounded-full border-2 border-sweety-mint border-t-sweety-primary border-r-sweety-accent"
          />
          <span>Loading glucose chart…</span>
        </div>
      ) : error ? (
        <div
          className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-xl border border-sweety-accent-border bg-sweety-accent-soft/70 px-5 text-center sm:min-h-[320px]"
          role="alert"
        >
          <p className="m-0 text-sm font-semibold text-sweety-accent-text">{error}</p>
          {onRetry && (
            <button
              className="inline-flex min-h-9 items-center rounded-xl border border-sweety-accent-border bg-white px-4 text-xs font-bold text-sweety-accent transition hover:bg-sweety-accent-soft"
              onClick={onRetry}
              type="button"
            >
              Try again
            </button>
          )}
        </div>
      ) : chartData.length === 0 ? (
        <div className="grid min-h-[280px] place-items-center rounded-xl border border-dashed border-sweety-border bg-sweety-surface/70 px-5 text-center sm:min-h-[320px]">
          <div>
            <span className="mx-auto mb-3 grid size-10 place-items-center rounded-xl bg-sweety-mint text-sweety-primary">
              <CalendarDays size={19} />
            </span>
            <p className="mb-1 font-semibold text-sweety-forest">
              {showMonthYearFilter && selectedMonthLabel && selectedYear
                ? `No readings for ${selectedMonthLabel} ${selectedYear}`
                : "No readings for this period yet"}
            </p>
            <p className="m-0 text-xs text-sweety-muted">
              {showMonthYearFilter
                ? "Choose another month or add a reading to see your glucose trends."
                : "Add a reading to start seeing your trends."}
            </p>
          </div>
        </div>
      ) : (
        <div className="h-[280px] w-full sm:h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 14, bottom: 4, left: -10 }}>
              <CartesianGrid stroke="var(--theme-chart-grid)" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                interval="preserveStartEnd"
                minTickGap={18}
                tick={{ fill: "var(--theme-chart-text)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                width={50}
                tick={{ fill: "var(--theme-chart-text)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                domain={[
                  (dataMin) => Math.max(0, Math.floor((dataMin - 15) / 10) * 10),
                  (dataMax) => Math.ceil((dataMax + 15) / 10) * 10,
                ]}
                label={{
                  value: "mg/dL",
                  angle: -90,
                  position: "insideLeft",
                  fill: "var(--theme-chart-text)",
                  fontSize: 10,
                }}
              />
              <Tooltip content={<CustomChartTooltip />} cursor={{ stroke: "var(--theme-chart-grid)" }} />
              <Legend
                verticalAlign="bottom"
                height={38}
                iconType="circle"
                wrapperStyle={{ fontSize: 11, color: "var(--theme-chart-text)" }}
              />
              {timeSlots.map((slot) => (
                <Line
                  key={slot.key}
                  type="monotone"
                  dataKey={slot.key}
                  name={slot.label}
                  stroke={slot.color}
                  strokeWidth={2.5}
                  dot={{ r: 3.5, strokeWidth: 0, fill: slot.color }}
                  activeDot={{ r: 5.5, strokeWidth: 2, stroke: "var(--theme-card)" }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
