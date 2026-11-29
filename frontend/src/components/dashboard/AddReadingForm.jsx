import { useState } from "react";
import api from "../../api/axios";
import "./AddReadingForm.css";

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

  const timeSlots = [
    {
      value: "MORNING",
      label: "Morning (Fasting)",
      icon: "🌅",
    },
    {
      value: "AFTER_BREAKFAST",
      label: "After breakfast",
      icon: "🍳",
    },
    {
      value: "AFTER_LUNCH",
      label: "After lunch",
      icon: "☀️",
    },
    {
      value: "AFTER_DINNER",
      label: "After dinner",
      icon: "🌙",
    },
  ];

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
    <section className="add-reading-section">
      <div className="add-reading-heading">
        <div>
          <h2>Add Glucose Reading</h2>
          <p>Record and monitor your daily glucose levels.</p>
        </div>

        <div className="reading-heading-icon" aria-hidden="true">
          💧
        </div>
      </div>

      <form className="add-reading-form" onSubmit={handleSubmit}>
        <div className="reading-field">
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

        <div className="reading-field">
          <span className="reading-field-label">Select Time Slot</span>

          <div className="reading-slot-grid">
            {timeSlots.map((slot) => (
              <button
                key={slot.value}
                type="button"
                className={`reading-slot-option ${
                  timeSlot === slot.value ? "selected" : ""
                }`}
                onClick={() => setTimeSlot(slot.value)}
                aria-pressed={timeSlot === slot.value}
              >
                <span className="slot-icon" aria-hidden="true">
                  {slot.icon}
                </span>

                <span className="slot-name">{slot.label}</span>

                {timeSlot === slot.value && (
                  <span className="slot-check" aria-hidden="true">
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="reading-field">
          <label htmlFor="glucoseValue">Glucose Value</label>

          <div className="glucose-input-wrapper">
            <input
              id="glucoseValue"
              type="number"
              min="40"
              max="600"
              step="1"
              value={glucoseValue}
              onChange={(event) => setGlucoseValue(event.target.value)}
              placeholder="Enter glucose value"
              required
            />

            <span className="glucose-unit">mg/dL</span>
          </div>

          <small>Enter a whole number between 40 and 600 mg/dL.</small>
        </div>

        {error && (
          <div className="reading-form-message reading-form-error" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div
            className="reading-form-message reading-form-success"
            role="status"
          >
            {success}
          </div>
        )}

        <button
          type="submit"
          className="add-reading-button"
          disabled={loading}
        >
          <span aria-hidden="true">＋</span>
          {loading ? "Saving Reading..." : "Add Reading"}
        </button>
      </form>
    </section>
  );
}

export default AddReadingForm;