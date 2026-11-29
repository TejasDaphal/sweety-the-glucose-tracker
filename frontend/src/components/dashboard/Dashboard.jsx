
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

  // Fetch readings belonging to the logged-in user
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

  // Load readings when the dashboard mounts
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchReadings();
  }, [fetchReadings]);

  // Format database time slots
  const formatSlot = (slot) => {
    const labels = {
      MORNING: "Morning (Fasting)",
      AFTER_BREAKFAST: "After breakfast",
      AFTER_LUNCH: "After lunch",
      AFTER_DINNER: "After dinner",
    };

    return labels[slot] || slot;
  };

  // Format reading date
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString();
  };

  // Start editing a reading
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

  // Cancel editing
  const cancelEditing = () => {
    setEditingId(null);

    setEditForm({
      readingDate: "",
      timeSlot: "MORNING",
      glucoseValue: "",
    });
  };

  // Handle edit form changes
  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update a reading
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

  // Delete a reading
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
      {/* Dashboard Header */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "30px",
        }}
      >
        <div>
          <h1>Sweety - The Glucose Tracker</h1>
          <p>Welcome, {user?.name || "User"}!</p>
        </div>

        <button onClick={logout}>Logout</button>
      </header>

      {/* Dashboard Introduction */}
      <section>
        <h2>Your Dashboard</h2>
        <p>Track and manage your daily blood glucose readings.</p>
      </section>

      {/* Add Glucose Reading */}
      <AddReadingForm onReadingAdded={fetchReadings} />

      {/* Glucose Reports */}
      <Reports />

      {/* Recent Readings */}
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
                {readings.map((reading) => (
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
    </div>
  );
}

export default Dashboard;
