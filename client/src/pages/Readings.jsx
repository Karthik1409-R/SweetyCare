import { useEffect, useState } from "react";
import { FilterX, Plus, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import DeleteConfirmDialog from "../components/DeleteConfirmDialog.jsx";
import EditReadingModal from "../components/EditReadingModal.jsx";
import Pagination from "../components/Pagination.jsx";
import ReadingTable from "../components/ReadingTable.jsx";
import { readingsService } from "../services/readingsService.js";
import { getLocalToday, timeSlots } from "../utils/readingLabels.js";

const PAGE_SIZE = 8;

export default function Readings() {
  const location = useLocation();
  const [period, setPeriod] = useState("all");
  const [filterDate, setFilterDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("all");
  const [page, setPage] = useState(1);
  const [refreshCount, setRefreshCount] = useState(0);
  const [listState, setListState] = useState({
    key: "",
    readings: [],
    totalRecords: 0,
    totalPages: 0,
    currentPage: 1,
    error: "",
  });
  const [notice, setNotice] = useState(location.state?.notice || "");
  const [editingReading, setEditingReading] = useState(null);
  const [deletingReading, setDeletingReading] = useState(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const requestKey = `${period}:${filterDate}:${timeSlot}:${page}:${refreshCount}`;

  useEffect(() => {
    let active = true;
    readingsService
      .listPaginated({
        period,
        date: filterDate,
        time_slot: timeSlot,
        page,
        limit: PAGE_SIZE,
      })
      .then((result) => {
        if (!active) return;
        if (result.totalPages > 0 && page > result.totalPages) {
          setPage(result.totalPages);
          return;
        }
        setListState({
          key: requestKey,
          readings: result.readings,
          totalRecords: result.totalRecords,
          totalPages: result.totalPages,
          currentPage: result.currentPage,
          error: "",
        });
      })
      .catch((requestError) => {
        if (active) {
          setListState((current) => ({
            ...current,
            key: requestKey,
            readings: [],
            error: requestError.response?.data?.message || "Could not load readings.",
          }));
        }
      });
    return () => {
      active = false;
    };
  }, [period, filterDate, timeSlot, page, refreshCount, requestKey]);

  const loading = listState.key !== requestKey;
  const readings = listState.readings;
  const totalRecords = listState.totalRecords;
  const totalPages = listState.totalPages;
  const currentPage = listState.currentPage;
  const error = listState.key === requestKey ? listState.error : "";
  const hasActiveFilters = period !== "all" || filterDate !== "" || timeSlot !== "all";

  function clearFilters() {
    setPeriod("all");
    setFilterDate("");
    setTimeSlot("all");
    setPage(1);
  }

  async function handleSaveEdit(id, payload) {
    const result = await readingsService.update(id, payload);
    setEditingReading(null);
    setNotice(result.message || "Reading updated successfully.");
    setRefreshCount((count) => count + 1);
  }

  async function handleConfirmDelete() {
    if (!deletingReading?.id) return;
    setDeletePending(true);
    setDeleteError("");
    try {
      const result = await readingsService.remove(deletingReading.id);
      setDeletingReading(null);
      setNotice(result.message || "Reading deleted successfully.");
      setRefreshCount((count) => count + 1);
    } catch (requestError) {
      setDeleteError(
        requestError.response?.data?.message || "Could not delete this reading.",
      );
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-sweety-primary">
            Your health history
          </p>
          <h1 className="mb-2 font-display text-2xl font-extrabold text-sweety-forest">
            Glucose readings
          </h1>
          <p className="m-0 text-sm text-sweety-muted">
            Review, filter, edit, and manage readings saved to your account.
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-xl bg-sweety-accent px-4 text-sm font-bold text-white shadow-sm shadow-[#f28c28]/25 transition hover:bg-sweety-accent-deep sm:self-auto"
          state={{ from: "/readings" }}
          to="/readings/add"
        >
          <Plus size={18} /> Add reading
        </Link>
      </section>

      <section
        aria-label="Filter readings"
        className="rounded-2xl border border-sweety-border bg-white p-4 shadow-[0_4px_16px_rgba(15,92,69,0.04)] sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(150px,1fr)_minmax(165px,1fr)_minmax(175px,1fr)_auto] lg:items-end">
          <label className="flex flex-col gap-1.5 text-xs font-semibold text-sweety-muted" htmlFor="filter-period">
            Period
            <select
              className="h-10 rounded-xl border border-sweety-border bg-sweety-surface px-3 text-xs font-semibold text-sweety-forest outline-none transition focus:border-sweety-primary focus:bg-white focus:ring-4 focus:ring-sweety-primary/10"
              id="filter-period"
              onChange={(event) => {
                setPeriod(event.target.value);
                setPage(1);
              }}
              value={period}
            >
              <option value="all">All time</option>
              <option value="week">Last 7 days</option>
              <option value="month">Last 30 days</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-semibold text-sweety-muted" htmlFor="filter-date">
            Specific date
            <input
              className="h-10 rounded-xl border border-sweety-border bg-sweety-surface px-3 text-xs font-semibold text-sweety-forest outline-none transition focus:border-sweety-primary focus:bg-white focus:ring-4 focus:ring-sweety-primary/10"
              id="filter-date"
              max={getLocalToday()}
              onChange={(event) => {
                setFilterDate(event.target.value);
                setPage(1);
              }}
              type="date"
              value={filterDate}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-semibold text-sweety-muted" htmlFor="filter-slot">
            Time slot
            <select
              className="h-10 rounded-xl border border-sweety-border bg-sweety-surface px-3 text-xs font-semibold text-sweety-forest outline-none transition focus:border-sweety-primary focus:bg-white focus:ring-4 focus:ring-sweety-primary/10"
              id="filter-slot"
              onChange={(event) => {
                setTimeSlot(event.target.value);
                setPage(1);
              }}
              value={timeSlot}
            >
              <option value="all">All time slots</option>
              {timeSlots.map((slot) => (
                <option key={slot.value} value={slot.value}>
                  {slot.label}
                </option>
              ))}
            </select>
          </label>

          {hasActiveFilters && (
            <button
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-sweety-accent-border bg-sweety-accent-soft px-3.5 text-xs font-bold text-[#b8580e] transition hover:bg-[#ffe7cf]"
              onClick={clearFilters}
              type="button"
            >
              <FilterX size={15} /> Clear filters
            </button>
          )}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 text-sm font-bold text-sweety-forest">
          {loading
            ? "Loading readings…"
            : `${totalRecords} ${totalRecords === 1 ? "reading" : "readings"}`}
        </h2>
        <p className="m-0 text-xs text-sweety-muted">Sorted newest first</p>
      </div>

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sweety-accent-border bg-sweety-accent-soft px-4 py-3 text-sm text-[#9a4408]" role="alert">
          <span>{error}</span>
          <button
            className="font-semibold underline"
            onClick={() => setRefreshCount((count) => count + 1)}
            type="button"
          >
            Try again
          </button>
        </div>
      )}

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-sweety-border bg-sweety-mint/60 px-4 py-3 text-sm font-medium text-sweety-primary" role="status">
          <span>{notice}</span>
          <button
            aria-label="Dismiss message"
            className="grid size-7 place-items-center rounded-lg text-sweety-primary transition hover:bg-sweety-mint"
            onClick={() => setNotice("")}
            type="button"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid min-h-48 place-items-center rounded-2xl border border-sweety-border bg-white text-sm text-sweety-muted" role="status">
          Loading your readings…
        </div>
      ) : (
        <ReadingTable
          readings={readings}
          onEdit={(reading) => {
            setNotice("");
            setEditingReading(reading);
          }}
          onDelete={(reading) => {
            setDeleteError("");
            setDeletingReading(reading);
          }}
          deletingId={deletePending ? deletingReading?.id : null}
          emptyTitle={hasActiveFilters ? "No readings match these filters" : "No readings yet"}
          emptyMessage={
            hasActiveFilters
              ? "Try clearing or changing your date and time slot filters."
              : "Add your first glucose reading to start tracking your levels."
          }
          emptyAction={
            hasActiveFilters ? (
              <button
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-sweety-border bg-white px-3.5 text-xs font-bold text-sweety-primary transition hover:bg-sweety-soft"
                onClick={clearFilters}
                type="button"
              >
                <FilterX size={14} /> Clear filters
              </button>
            ) : (
              <Link
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-sweety-accent px-3.5 text-xs font-bold text-white transition hover:bg-sweety-accent-deep"
                state={{ from: "/readings" }}
                to="/readings/add"
              >
                <Plus size={14} /> Add reading
              </Link>
            )
          }
          footer={
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalRecords={totalRecords}
              pageSize={PAGE_SIZE}
              onPageChange={(nextPage) => setPage(nextPage)}
              disabled={loading}
              embedded
            />
          }
        />
      )}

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
