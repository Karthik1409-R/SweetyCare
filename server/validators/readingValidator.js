import { z } from "zod";

export const validTimeSlots = [
  "morning_fasting",
  "after_breakfast",
  "after_lunch",
  "after_dinner",
];

export const readingDateSchema = z
  .string({
    error: "Choose a valid reading date.",
  })
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid reading date.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }, "Choose a valid reading date.");

export const timeSlotSchema = z.enum(validTimeSlots, {
  error: "Choose a valid time slot.",
});

const glucoseValueSchema = z
  .any()
  .transform((raw, ctx) => {
    if (typeof raw !== "number" && typeof raw !== "string") {
      ctx.addIssue({
        code: "custom",
        message: "Enter a whole number between 40 and 600 mg/dL.",
      });
      return z.NEVER;
    }

    const text = typeof raw === "string" ? raw.trim() : String(raw);
    if (text === "" || !/^-?\d+(\.\d+)?$/.test(text)) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a whole number between 40 and 600 mg/dL.",
      });
      return z.NEVER;
    }

    const parsed = Number(text);
    if (!Number.isInteger(parsed)) {
      ctx.addIssue({
        code: "custom",
        message: "Glucose value must be a whole number between 40 and 600 mg/dL.",
      });
      return z.NEVER;
    }

    if (parsed < 40 || parsed > 600) {
      ctx.addIssue({
        code: "custom",
        message: "Glucose value must be between 40 and 600 mg/dL.",
      });
      return z.NEVER;
    }

    return parsed;
  });

export const readingSchema = z.object({
  reading_date: readingDateSchema,
  time_slot: timeSlotSchema,
  value: glucoseValueSchema,
});
