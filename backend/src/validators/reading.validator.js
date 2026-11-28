
const VALID_TIME_SLOTS = [
  "MORNING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
];

function validateReading(data) {
  const { readingDate, timeSlot, glucoseValue } = data;

  // Validate date
  if (!readingDate) {
    return "Date is required.";
  }

  // Date must be in YYYY-MM-DD format
  if (!/^\d{4}-\d{2}-\d{2}$/.test(readingDate)) {
    return "Please enter a valid date.";
  }

  const parsedDate = new Date(`${readingDate}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== readingDate
  ) {
    return "Please enter a valid date.";
  }

  // Compare with today's local calendar date
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const todayString = `${year}-${month}-${day}`;

  if (readingDate > todayString) {
    return "Date cannot be in the future.";
  }

  // Validate time slot
  if (!timeSlot || !VALID_TIME_SLOTS.includes(timeSlot)) {
    return "Please select a valid time slot.";
  }

  // Validate glucose value
  if (
    glucoseValue === undefined ||
    glucoseValue === null ||
    glucoseValue === ""
  ) {
    return "Please enter a glucose value.";
  }

  const value = Number(glucoseValue);

  if (!Number.isInteger(value) || value < 40 || value > 600) {
    return "Value must be between 40 and 600 mg/dl.";
  }

  return null;
}

module.exports = {
  validateReading,
  VALID_TIME_SLOTS,
};

