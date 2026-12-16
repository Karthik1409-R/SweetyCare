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
  { key: "morning_fasting", label: "Morning fasting", color: "#15803D" },
  { key: "after_breakfast", label: "After breakfast", color: "#557E5B" },
  { key: "after_lunch", label: "After lunch", color: "#367654" },
  { key: "after_dinner", label: "After dinner", color: "#5C8B66" },
];

function formatDay(value) {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" })
    .format(new Date(`${value}T12:00:00`));
}

export default function GlucoseChart({
  readings,
  period,
  onPeriodChange,
  showPeriodFilter = true,
}) {
  const groupedReadings = new Map();
  readings.forEach((reading) => {
    const current = groupedReadings.get(reading.reading_date) || {
      date: reading.reading_date,
      label: formatDay(reading.reading_date),
    };
    current[reading.time_slot] = Number(reading.value);
    groupedReadings.set(reading.reading_date, current);
  });
  const chartData = [...groupedReadings.values()];

  return (
    <section className="rounded-2xl border border-sweety-border bg-white p-4 shadow-[0_3px_14px_rgba(22,58,42,0.04)] sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="m-0 font-display text-base font-bold text-sweety-forest">Glucose trends</h2>
          <p className="mb-0 mt-1 text-xs text-sweety-muted">Your recorded readings over time</p>
        </div>
        {showPeriodFilter && (
          <div className="flex rounded-xl bg-sweety-soft p-1" aria-label="Chart period">
            {["week", "month"].map((option) => (
              <button
                aria-pressed={period === option}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  period === option ? "bg-white text-sweety-primary shadow-sm" : "text-sweety-muted hover:text-sweety-forest"
                }`}
                key={option}
                onClick={() => onPeriodChange(option)}
                type="button"
              >
                {option}
              </button>
            ))}
          </div>
        )}
      </div>

      {chartData.length === 0 ? (
        <div className="grid min-h-[260px] place-items-center rounded-xl bg-sweety-background px-5 text-center">
          <div>
            <p className="mb-1 font-semibold text-sweety-forest">No readings for this period yet</p>
            <p className="m-0 text-xs text-sweety-muted">Add a reading to start seeing your trends.</p>
          </div>
        </div>
      ) : (
        <div className="h-[280px] w-full sm:h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 4, left: -12 }}>
              <CartesianGrid stroke="#e2eee5" strokeDasharray="4 4" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: "#607568", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis
                unit=""
                width={48}
                tick={{ fill: "#607568", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                domain={["dataMin - 10", "dataMax + 10"]}
                label={{ value: "mg/dL", angle: -90, position: "insideLeft", fill: "#607568", fontSize: 10 }}
              />
              <Tooltip
                formatter={(value, name) => [`${value} mg/dL`, name]}
                labelFormatter={(label) => `Date: ${label}`}
                contentStyle={{ borderRadius: 12, borderColor: "#e2eee5", fontSize: 12 }}
              />
              <Legend verticalAlign="bottom" height={38} iconType="circle" wrapperStyle={{ fontSize: 10 }} />
              {timeSlots.map((slot) => (
                <Line
                  key={slot.key}
                  type="monotone"
                  dataKey={slot.key}
                  name={slot.label}
                  stroke={slot.color}
                  strokeWidth={2.5}
                  dot={{ r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 5 }}
                  connectNulls={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
