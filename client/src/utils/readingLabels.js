export const timeSlots = [
  { value: "morning_fasting", label: "Morning fasting" },
  { value: "after_breakfast", label: "After breakfast" },
  { value: "after_lunch", label: "After lunch" },
  { value: "after_dinner", label: "After dinner" },
];

export const timeSlotLabels = Object.fromEntries(
  timeSlots.map((slot) => [slot.value, slot.label]),
);

export function getLocalToday() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

export function formatReadingDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T12:00:00`));
}

export function validateReadingForm({ reading_date, time_slot, value }) {
  const dateText = typeof reading_date === "string" ? reading_date.trim() : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
    return { error: "Choose a valid reading date.", payload: null };
  }

  const parsedDate = new Date(`${dateText}T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.valueOf()) || parsedDate.toISOString().slice(0, 10) !== dateText) {
    return { error: "Choose a valid reading date.", payload: null };
  }

  if (dateText > getLocalToday()) {
    return { error: "Reading date cannot be in the future.", payload: null };
  }

  if (!Object.hasOwn(timeSlotLabels, time_slot)) {
    return { error: "Choose a valid time slot.", payload: null };
  }

  const rawValue = typeof value === "string" ? value.trim() : String(value ?? "");
  if (rawValue === "" || !/^-?\d+(\.\d+)?$/.test(rawValue)) {
    return { error: "Enter a whole number between 40 and 600 mg/dL.", payload: null };
  }

  const numericValue = Number(rawValue);
  if (!Number.isInteger(numericValue)) {
    return { error: "Glucose value must be a whole number between 40 and 600 mg/dL.", payload: null };
  }

  if (numericValue < 40 || numericValue > 600) {
    return { error: "Glucose value must be between 40 and 600 mg/dL.", payload: null };
  }

  return {
    error: null,
    payload: {
      reading_date: dateText,
      time_slot,
      value: numericValue,
    },
  };
}
