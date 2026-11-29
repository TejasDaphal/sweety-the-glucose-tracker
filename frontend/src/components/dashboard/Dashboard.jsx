
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../context/useAuth";
import api from "../../api/axios";
import AddReadingForm from "./AddReadingForm";
import Reports from "./Reports";

function Dashboard() {
  const { user, logout } = useAuth();

  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [editForm, setEditForm] = useState({
    readingDate: "",
    timeSlot: "MORNING",
    glucoseValue: "",
  });

  const [saving, setSaving] = useState(false);

  const fetchReadings = useCallback(async () => {
    try {
      const response = await api.get("/readings");

      setError("");
      setReadings(response.data.readings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to fetch glucose readings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchReadings();
  }, [fetchReadings]);

  const formatSlot = (slot) => {
    const labels = {
      MORNING: "Morning (Fasting)",
      AFTER_BREAKFAST: "After breakfast",
      AFTER_LUNCH: "After lunch",
      AFTER_DINNER: "After dinner",
    };

    return labels[slot] || slot;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  const startEditing = (reading) => {
    setError("");
    setSuccess("");
    setEditingId(reading.id);

    setEditForm({
      readingDate: String(reading.readingDate).slice(0, 10),
      timeSlot: reading.timeSlot,
      glucoseValue: String(reading.glucoseValue),
    });
  };

  const cancelEditing = () => {
    setEditingId(null);

    setEditForm({
      readingDate: "",
      timeSlot: "MORNING",
      glucoseValue: "",
    });
  };

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const value = Number(editForm.glucoseValue);

    if (
      editForm.glucoseValue === "" ||
      !Number.isInteger(value) ||
      value < 40 ||
      value > 600
    ) {
      setError("Value must be between 40 and 600 mg/dl.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(`/readings/${editingId}`, {
        readingDate: editForm.readingDate,
        timeSlot: editForm.timeSlot,
        glucoseValue: value,
      });

      setSuccess(
        response.data.message || "Reading updated successfully."
      );

      cancelEditing();
      await fetchReadings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update glucose reading."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this glucose reading?"
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccess("");

      const response = await api.delete(`/readings/${id}`);

      setSuccess(
        response.data.message || "Reading deleted successfully."
      );

      if (editingId === id) {
        cancelEditing();
      }

      await fetchReadings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete glucose reading."
      );
    }
  };

  return (
    <div style={{ padding: "30px", fontFamily: "Arial, sans-serif" }}>
      <header className="dashboard-header">
  <div className="dashboard-brand">
    <span className="dashboard-logo">
      <svg viewBox="0 0 24 24" width="25" height="25" fill="none">
        <path d="M12 2.5C9.5 7 5 11.1 5 15.2a7 7 0 0 0 14 0C19 11.1 14.5 7 12 2.5Z" fill="#173F70"/>
        <path d="M9 16a3 3 0 0 0 3 3" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    </span>
    <span>Sweety</span>
  </div>

  <h1 className="dashboard-title">The Glucose Tracker</h1>

  <div className="dashboard-user">
    <p>Welcome, {user?.name || "User"}!</p>
    <button onClick={logout}>Logout</button>
  </div>
</header>

      <div className="dashboard-top-layout">
  <section className="dashboard-intro-card">
    <h2>Your Dashboard</h2>
    <p>Track and manage your daily blood glucose readings.</p>
  </section>
  <div className="dashboard-reading-form">
    <AddReadingForm onReadingAdded={fetchReadings} />
  </div>
</div>

      <div className="dashboard-final-layout">
      <section style={{ marginTop: "30px" }}>
        <h2>Recent Readings</h2>

        {error && <p style={{ color: "red" }}>{error}</p>}
        {success && <p style={{ color: "green" }}>{success}</p>}

        {loading && <p>Loading readings...</p>}

        {!loading && readings.length === 0 && (
          <p>No glucose readings found. Add your first reading above.</p>
        )}

        {!loading && readings.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table
              border="1"
              cellPadding="10"
              cellSpacing="0"
              style={{
                width: "100%",
                borderCollapse: "collapse",
              }}
            >
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time Slot</th>
                  <th>Glucose Value (mg/dL)</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {readings.slice(0, 5).map((reading) => (
                  <tr key={reading.id}>
                    {editingId === reading.id ? (
                      <>
                        <td>
                          <input
                            type="date"
                            name="readingDate"
                            value={editForm.readingDate}
                            max={new Date().toLocaleDateString("en-CA")}
                            onChange={handleEditChange}
                            required
                          />
                        </td>

                        <td>
                          <select
                            name="timeSlot"
                            value={editForm.timeSlot}
                            onChange={handleEditChange}
                          >
                            <option value="MORNING">
                              Morning (Fasting)
                            </option>
                            <option value="AFTER_BREAKFAST">
                              After breakfast
                            </option>
                            <option value="AFTER_LUNCH">
                              After lunch
                            </option>
                            <option value="AFTER_DINNER">
                              After dinner
                            </option>
                          </select>
                        </td>

                        <td>
                          <input
                            type="number"
                            name="glucoseValue"
                            min="40"
                            max="600"
                            step="1"
                            value={editForm.glucoseValue}
                            onChange={handleEditChange}
                            required
                          />
                        </td>

                        <td>
                          <button
                            onClick={handleUpdate}
                            disabled={saving}
                          >
                            {saving ? "Saving..." : "Save"}
                          </button>

                          <button
                            onClick={cancelEditing}
                            disabled={saving}
                            style={{ marginLeft: "8px" }}
                          >
                            Cancel
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>{formatDate(reading.readingDate)}</td>
                        <td>{formatSlot(reading.timeSlot)}</td>
                        <td>{reading.glucoseValue}</td>

                        <td>
                          <button
                            onClick={() => startEditing(reading)}
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(reading.id)}
                            style={{ marginLeft: "8px" }}
                          >
                            Delete
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <Reports allReadings={readings} />
      </div>
    </div>
  );
}

export default Dashboard;
