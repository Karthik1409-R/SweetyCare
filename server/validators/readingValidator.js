import { z } from "zod";

const readingDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid reading date.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }, "Choose a valid reading date.");

export const readingSchema = z.object({
  reading_date: readingDateSchema,
  time_slot: z.enum([
    "morning_fasting",
    "after_breakfast",
    "after_lunch",
    "after_dinner",
  ]),
  value: z.coerce.number().int().min(40).max(600),
});
