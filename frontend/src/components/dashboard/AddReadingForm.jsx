
import { useState } from "react";
import api from "../../api/axios";

function AddReadingForm({ onReadingAdded }) {
  const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const [readingDate, setReadingDate] = useState(getToday());
  const [timeSlot, setTimeSlot] = useState("MORNING");
  const [glucoseValue, setGlucoseValue] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (glucoseValue === "") {
      setError("Please enter a glucose value.");
      return;
    }

    const value = Number(glucoseValue);

    if (!Number.isInteger(value) || value < 40 || value > 600) {
      setError("Value must be between 40 and 600 mg/dl.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/readings", {
        readingDate,
        timeSlot,
        glucoseValue: value,
      });

      setSuccess(response.data.message);
      setGlucoseValue("");

      if (onReadingAdded) {
        onReadingAdded();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to add glucose reading. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <h2>Add Glucose Reading</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="readingDate">Reading Date</label>
          <input
            id="readingDate"
            type="date"
            value={readingDate}
            max={getToday()}
            onChange={(event) => setReadingDate(event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="timeSlot">Time Slot</label>
          <select
            id="timeSlot"
            value={timeSlot}
            onChange={(event) => setTimeSlot(event.target.value)}
            required
          >
            <option value="MORNING">Morning (Fasting)</option>
            <option value="AFTER_BREAKFAST">After breakfast</option>
            <option value="AFTER_LUNCH">After lunch</option>
            <option value="AFTER_DINNER">After dinner</option>
          </select>
        </div>

        <div>
          <label htmlFor="glucoseValue">
            Glucose Value (mg/dL)
          </label>
          <input
            id="glucoseValue"
            type="number"
            min="40"
            max="600"
            step="1"
            value={glucoseValue}
            onChange={(event) => setGlucoseValue(event.target.value)}
            placeholder="Enter value (40–600)"
            required
          />
        </div>

        {error && <p style={{ color: "red" }}>{error}</p>}
        {success && <p style={{ color: "green" }}>{success}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Add Reading"}
        </button>
      </form>
    </section>
  );
}

export default AddReadingForm;
