import assert from "node:assert/strict";
import test from "node:test";
import { getReportDateRange } from "../utils/reportDates.js";

test("daily report includes only the selected date", () => {
  assert.deepEqual(getReportDateRange("daily", "2026-10-15"), {
    selectedDate: "2026-10-15",
    startDate: "2026-10-15",
    endDate: "2026-10-15",
    endDateExclusive: "2026-10-16",
  });
});

test("month-to-date report starts on the first of the selected month", () => {
  assert.deepEqual(getReportDateRange("month-to-date", "2026-10-15"), {
    selectedDate: "2026-10-15",
    startDate: "2026-10-01",
    endDate: "2026-10-15",
    endDateExclusive: "2026-10-16",
  });
});

test("monthly report covers the previous calendar month", () => {
  assert.deepEqual(getReportDateRange("monthly", "2026-10-15"), {
    selectedDate: "2026-10-15",
    startDate: "2026-09-01",
    endDate: "2026-09-30",
    endDateExclusive: "2026-10-01",
  });
});

test("monthly report handles January and leap-year month lengths", () => {
  assert.equal(getReportDateRange("monthly", "2024-01-15").startDate, "2023-12-01");
  assert.equal(getReportDateRange("month-to-date", "2024-02-29").endDate, "2024-02-29");
  assert.deepEqual(getReportDateRange("monthly", "2024-03-15"), {
    selectedDate: "2024-03-15",
    startDate: "2024-02-01",
    endDate: "2024-02-29",
    endDateExclusive: "2024-03-01",
  });
});

test("invalid dates and report types are rejected", () => {
  assert.equal(getReportDateRange("daily", "2026-02-30"), null);
  assert.equal(getReportDateRange("weekly", "2026-10-15"), null);
  assert.equal(getReportDateRange("daily", "2026-1-15"), null);
});
