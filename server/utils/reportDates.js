const reportTypes = new Set(["daily", "month-to-date", "monthly"]);

function makeUtcDate(year, monthIndex, day) {
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(year, monthIndex, day);
  return date;
}

function formatUtcDate(date) {
  return date.toISOString().slice(0, 10);
}

function addUtcDays(date, days) {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

export function getReportDateRange(type, selectedDate) {
  if (!reportTypes.has(type) || typeof selectedDate !== "string") return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(selectedDate);
  if (!match) return null;

  const [, yearString, monthString, dayString] = match;
  const year = Number(yearString);
  const month = Number(monthString);
  const day = Number(dayString);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return null;

  const parsedDate = makeUtcDate(year, month - 1, day);
  if (
    parsedDate.getUTCFullYear() !== year ||
    parsedDate.getUTCMonth() !== month - 1 ||
    parsedDate.getUTCDate() !== day
  ) {
    return null;
  }

  const selectedMonthStart = makeUtcDate(year, month - 1, 1);
  let startDate;
  let endDateExclusive;

  if (type === "daily") {
    startDate = parsedDate;
    endDateExclusive = addUtcDays(parsedDate, 1);
  } else if (type === "month-to-date") {
    startDate = selectedMonthStart;
    endDateExclusive = addUtcDays(parsedDate, 1);
  } else {
    startDate = makeUtcDate(year, month - 2, 1);
    endDateExclusive = selectedMonthStart;
  }

  return {
    selectedDate,
    startDate: formatUtcDate(startDate),
    endDate: formatUtcDate(addUtcDays(endDateExclusive, -1)),
    endDateExclusive: formatUtcDate(endDateExclusive),
  };
}
