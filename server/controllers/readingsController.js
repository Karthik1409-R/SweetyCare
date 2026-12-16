import { pool } from "../config/db.js";
import { getReportDateRange } from "../utils/reportDates.js";

const daysByPeriod = { week: 6, month: 29 };

function getPeriodDays(value, fallback = "week") {
  const period = value || fallback;
  if (!Object.hasOwn(daysByPeriod, period)) return null;
  return daysByPeriod[period];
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

  try {
    const result = period === "all"
      ? await pool.query(
          `SELECT id, reading_date::text AS reading_date, time_slot, value, created_at
           FROM readings
           WHERE user_id = $1
           ORDER BY reading_date ASC, created_at ASC`,
          [req.user.id],
        )
      : await pool.query(
          `SELECT id, reading_date::text AS reading_date, time_slot, value, created_at
           FROM readings
           WHERE user_id = $1 AND reading_date >= CURRENT_DATE - $2::int
           ORDER BY reading_date ASC, created_at ASC`,
          [req.user.id, daysByPeriod[period]],
        );

    return res.json({ success: true, readings: result.rows });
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
      `SELECT id, reading_date::text AS reading_date, time_slot, value, created_at
       FROM readings
       WHERE user_id = $1
       ORDER BY reading_date DESC, created_at DESC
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
       RETURNING id, reading_date::text AS reading_date, time_slot, value, created_at`,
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

export async function deleteReading(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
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
    return res.json({ success: true, message: "Reading deleted." });
  } catch (error) {
    return databaseError(res, error, "delete");
  }
}
