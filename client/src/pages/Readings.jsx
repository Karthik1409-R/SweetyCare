import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import ReadingTable from "../components/ReadingTable.jsx";
import { readingsService } from "../services/readingsService.js";

export default function Readings() {
  const [period, setPeriod] = useState("all");
  const [readings, setReadings] = useState([]);
  const [loadedPeriod, setLoadedPeriod] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    let active = true;
    readingsService.list(period)
      .then((result) => {
        if (active) {
          setReadings(result);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.response?.data?.message || "Could not load readings.");
      })
      .finally(() => {
        if (active) setLoadedPeriod(period);
      });
    return () => {
      active = false;
    };
  }, [period]);

  const loading = loadedPeriod !== period;

  async function handleDelete(id) {
    setDeletingId(id);
    setError("");
    setNotice("");
    try {
      await readingsService.remove(id);
      setReadings((current) => current.filter((reading) => reading.id !== id));
      setNotice("Reading deleted.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not delete this reading.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-sweety-primary">Your health history</p>
          <h1 className="mb-2 font-display text-2xl font-extrabold text-sweety-forest">Glucose readings</h1>
          <p className="m-0 text-sm text-sweety-muted">Review and manage readings saved to your account.</p>
        </div>
        <Link className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-sweety-primary px-4 text-sm font-bold text-white transition hover:bg-sweety-deep sm:self-auto" to="/readings/add">
          <Plus size={18} /> Add reading
        </Link>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 text-sm font-bold text-sweety-forest">{readings.length} {readings.length === 1 ? "reading" : "readings"}</h2>
        <label className="flex items-center gap-2 text-xs font-semibold text-sweety-muted">
          Show
          <select
            className="h-10 rounded-xl border border-sweety-border bg-white px-3 text-xs font-semibold text-sweety-forest outline-none transition focus:border-sweety-primary focus:ring-4 focus:ring-sweety-primary/10"
            onChange={(event) => {
              setError("");
              setPeriod(event.target.value);
            }}
            value={period}
          >
            <option value="all">All time</option>
            <option value="week">Last 7 days</option>
            <option value="month">Last 30 days</option>
          </select>
        </label>
      </div>

      {error && <p className="m-0 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800" role="alert">{error}</p>}
      {notice && <p className="m-0 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}

      {loading ? (
        <div className="grid min-h-48 place-items-center rounded-2xl border border-sweety-border bg-white text-sm text-sweety-muted">Loading your readings…</div>
      ) : (
        <ReadingTable
          readings={readings}
          onDelete={handleDelete}
          deletingId={deletingId}
          emptyTitle="No readings in this period"
          emptyMessage="Add a reading or choose a wider time period."
        />
      )}
    </div>
  );
}
