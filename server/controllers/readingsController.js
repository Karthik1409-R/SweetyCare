import { pool } from "../config/db.js";
import { getReportDateRange } from "../utils/reportDates.js";
import { readingDateSchema, timeSlotSchema } from "../validators/readingValidator.js";

const daysByPeriod = { week: 6, month: 29 };

const newestFirstOrderClause = `ORDER BY reading_date DESC,
  CASE time_slot
    WHEN 'after_dinner' THEN 1
    WHEN 'after_lunch' THEN 2
    WHEN 'after_breakfast' THEN 3
    WHEN 'morning_fasting' THEN 4
    ELSE 5
  END ASC,
  created_at DESC,
  id DESC`;

function getPeriodDays(value, fallback = "week") {
  const period = value || fallback;
  if (!Object.hasOwn(daysByPeriod, period)) return null;
  return daysByPeriod[period];
}

function parseReadingId(rawId) {
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) return null;
  return id;
}

function parsePositiveIntParam(rawValue, defaultValue, min, max) {
  if (rawValue === undefined || rawValue === "") return defaultValue;
  const text = typeof rawValue === "string" ? rawValue.trim() : String(rawValue);
  if (!/^\d+$/.test(text)) return null;
  const parsed = Number.parseInt(text, 10);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) return null;
  return parsed;
}

function databaseError(res, error, action) {
  console.error(`Reading ${action} failed:`, error.message);
  return res.status(500).json({
    success: false,
    message: `Unable to ${action} readings right now.`,
  });
}

export async function getSummary(req, res) {
  const days = getPeriodDays(req.query.period, "month");
  if (days === null) {
    return res.status(400).json({
      success: false,
      message: "Period must be either week or month.",
    });
  }

  try {
    const result = await pool.query(
      `SELECT
         COUNT(*) FILTER (WHERE reading_date = CURRENT_DATE)::int AS today_count,
         ROUND(AVG(value)::numeric, 1) AS average,
         MAX(value)::int AS highest,
         MIN(value)::int AS lowest
       FROM readings
       WHERE user_id = $1 AND reading_date >= CURRENT_DATE - $2::int`,
      [req.user.id, days],
    );
    return res.json({ success: true, summary: result.rows[0] });
  } catch (error) {
    return databaseError(res, error, "load");
  }
}

export async function getReport(req, res) {
  const { type, date } = req.query;
  const range = getReportDateRange(type, date);
  if (!range) {
    return res.status(400).json({
      success: false,
      message: "Choose a valid report type and date.",
    });
  }

  try {
    const result = await pool.query(
      `SELECT
         CURRENT_DATE::text AS today,
         COALESCE(
           json_agg(
             json_build_object(
               'id', id,
               'reading_date', reading_date::text,
               'time_slot', time_slot,
               'value', value
             )
             ORDER BY reading_date ASC,
               CASE time_slot
                 WHEN 'morning_fasting' THEN 1
                 WHEN 'after_breakfast' THEN 2
                 WHEN 'after_lunch' THEN 3
                 WHEN 'after_dinner' THEN 4
                 ELSE 5
               END
           ),
           '[]'::json
         ) AS readings,
         COUNT(*)::int AS total_readings,
         MAX(value)::int AS highest,
         MIN(value)::int AS lowest,
         ROUND(AVG(value)::numeric, 1) AS average
       FROM readings
       WHERE user_id = $1
         AND reading_date >= $2::date
         AND reading_date < $3::date`,
      [req.user.id, range.startDate, range.endDateExclusive],
    );

    const row = result.rows[0];
    if (range.selectedDate > row.today) {
      return res.status(400).json({
        success: false,
        message: "Report date cannot be in the future.",
      });
    }

    return res.json({
      success: true,
      report: {
        type,
        ...range,
        readings: row.readings,
        statistics: {
          highest: row.highest === null ? null : Number(row.highest),
          lowest: row.lowest === null ? null : Number(row.lowest),
          average: row.average === null ? null : Number(row.average),
          total: row.total_readings,
        },
      },
    });
  } catch (error) {
    return databaseError(res, error, "load");
  }
}

export async function listReadings(req, res) {
  const period = req.query.period || "all";
  if (period !== "all" && !Object.hasOwn(daysByPeriod, period)) {
    return res.status(400).json({
      success: false,
      message: "Period must be all, week, or month.",
    });
  }

  const rawDate = typeof req.query.date === "string" ? req.query.date.trim() : "";
  if (rawDate) {
    const parsedDate = readingDateSchema.safeParse(rawDate);
    if (!parsedDate.success) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid filter date.",
      });
    }
  }

  const rawTimeSlot = typeof req.query.time_slot === "string" ? req.query.time_slot.trim() : "";
  if (rawTimeSlot && rawTimeSlot !== "all") {
    const parsedSlot = timeSlotSchema.safeParse(rawTimeSlot);
    if (!parsedSlot.success) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid time slot filter.",
      });
    }
  }

  const hasMonth = req.query.month !== undefined && req.query.month !== "";
  const hasYear = req.query.year !== undefined && req.query.year !== "";
  let monthStartDate = "";
  let monthEndExclusive = "";
  if (hasMonth || hasYear) {
    const month = parsePositiveIntParam(req.query.month, null, 1, 12);
    const year = parsePositiveIntParam(req.query.year, null, 1900, 2100);
    if (month === null || year === null) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid month and year.",
      });
    }
    monthStartDate = `${year}-${String(month).padStart(2, "0")}-01`;
    const nextYear = month === 12 ? year + 1 : year;
    const nextMonth = month === 12 ? 1 : month + 1;
    monthEndExclusive = `${nextYear}-${String(nextMonth).padStart(2, "0")}-01`;
  }

  const conditions = ["user_id = $1"];
  const params = [req.user.id];

  if (period !== "all") {
    params.push(daysByPeriod[period]);
    conditions.push(`reading_date >= CURRENT_DATE - $${params.length}::int`);
  }

  if (monthStartDate && monthEndExclusive) {
    params.push(monthStartDate);
    conditions.push(`reading_date >= $${params.length}::date`);
    params.push(monthEndExclusive);
    conditions.push(`reading_date < $${params.length}::date`);
  }

  if (rawDate) {
    params.push(rawDate);
    conditions.push(`reading_date = $${params.length}::date`);
  }

  if (rawTimeSlot && rawTimeSlot !== "all") {
    params.push(rawTimeSlot);
    conditions.push(`time_slot = $${params.length}`);
  }

  const page = parsePositiveIntParam(req.query.page, 1, 1, 100_000);
  if (page === null) {
    return res.status(400).json({
      success: false,
      message: "Page must be a positive whole number.",
    });
  }

  const limit = parsePositiveIntParam(req.query.limit, 8, 1, 200);
  if (limit === null) {
    return res.status(400).json({
      success: false,
      message: "Limit must be a whole number between 1 and 200.",
    });
  }

  const offset = (page - 1) * limit;
  const whereClause = conditions.join(" AND ");
  const limitParam = `$${params.length + 1}::int`;
  const offsetParam = `$${params.length + 2}::int`;

  try {
    const [countResult, rowsResult] = await Promise.all([
      pool.query(
        `SELECT COUNT(*)::int AS total
         FROM readings
         WHERE ${whereClause}`,
        params,
      ),
      pool.query(
        `SELECT id, reading_date::text AS reading_date, time_slot, value, created_at, updated_at
         FROM readings
         WHERE ${whereClause}
         ${newestFirstOrderClause}
         LIMIT ${limitParam} OFFSET ${offsetParam}`,
        [...params, limit, offset],
      ),
    ]);

    const totalRecords = countResult.rows[0].total;
    const totalPages = totalRecords === 0 ? 0 : Math.ceil(totalRecords / limit);

    return res.json({
      success: true,
      readings: rowsResult.rows,
      totalRecords,
      totalPages,
      currentPage: page,
    });
  } catch (error) {
    return databaseError(res, error, "load");
  }
}

export async function getReadingById(req, res) {
  const id = parseReadingId(req.params.id);
  if (id === null) {
    return res.status(400).json({
      success: false,
      message: "Reading ID is invalid.",
    });
  }

  try {
    const result = await pool.query(
      `SELECT id, reading_date::text AS reading_date, time_slot, value, created_at, updated_at
       FROM readings
       WHERE id = $1 AND user_id = $2`,
      [id, req.user.id],
    );
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Reading not found.",
      });
    }
    return res.json({ success: true, reading: result.rows[0] });
  } catch (error) {
    return databaseError(res, error, "load");
  }
}

export async function getRecentReadings(req, res) {
  const parsedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isInteger(parsedLimit)
    ? Math.min(Math.max(parsedLimit, 1), 20)
    : 5;

  try {
    const result = await pool.query(
      `SELECT id, reading_date::text AS reading_date, time_slot, value, created_at, updated_at
       FROM readings
       WHERE user_id = $1
       ${newestFirstOrderClause}
       LIMIT $2`,
      [req.user.id, limit],
    );
    return res.json({ success: true, readings: result.rows });
  } catch (error) {
    return databaseError(res, error, "load");
  }
}

export async function createReading(req, res) {
  const { reading_date, time_slot, value } = req.validatedBody;

  try {
    const result = await pool.query(
      `INSERT INTO readings (user_id, reading_date, time_slot, value)
       VALUES ($1, $2, $3, $4)
       RETURNING id, reading_date::text AS reading_date, time_slot, value, created_at, updated_at`,
      [req.user.id, reading_date, time_slot, value],
    );
    return res.status(201).json({
      success: true,
      message: "Reading saved successfully.",
      reading: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A reading for this time slot and date already exists.",
      });
    }
    if (error.code === "23503") {
      return res.status(401).json({
        success: false,
        message: "Your session is no longer valid. Please sign in again.",
      });
    }
    return databaseError(res, error, "save");
  }
}

export async function updateReading(req, res) {
  const id = parseReadingId(req.params.id);
  if (id === null) {
    return res.status(400).json({
      success: false,
      message: "Reading ID is invalid.",
    });
  }

  const { reading_date, time_slot, value } = req.validatedBody;

  try {
    const result = await pool.query(
      `UPDATE readings
       SET reading_date = $1,
           time_slot = $2,
           value = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 AND user_id = $5
       RETURNING id, reading_date::text AS reading_date, time_slot, value, created_at, updated_at`,
      [reading_date, time_slot, value, id, req.user.id],
    );
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Reading not found.",
      });
    }

    return res.json({
      success: true,
      message: "Reading updated successfully.",
      reading: result.rows[0],
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "A reading for this time slot and date already exists.",
      });
    }
    return databaseError(res, error, "update");
  }
}

export async function deleteReading(req, res) {
  const id = parseReadingId(req.params.id);
  if (id === null) {
    return res.status(400).json({
      success: false,
      message: "Reading ID is invalid.",
    });
  }

  try {
    const result = await pool.query(
      "DELETE FROM readings WHERE id = $1 AND user_id = $2 RETURNING id",
      [id, req.user.id],
    );
    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Reading not found.",
      });
    }
    return res.json({ success: true, message: "Reading deleted successfully." });
  } catch (error) {
    return databaseError(res, error, "delete");
  }
}
