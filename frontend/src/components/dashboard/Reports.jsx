
import { useEffect, useState } from "react";
import api from "../../api/axios";
import GlucoseTrendChart from "./GlucoseTrendChart";
import "./Reports.css";

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  if (!dateString) return "—";

  const [year, month, day] = String(dateString)
    .slice(0, 10)
    .split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString();
}

function formatSlot(slot) {
  const labels = {
    MORNING: "Morning (Fasting)",
    AFTER_BREAKFAST: "After breakfast",
    AFTER_LUNCH: "After lunch",
    AFTER_DINNER: "After dinner",
  };

  return labels[slot] || slot;
}

function Reports({ allReadings = [] }) {
  const [reportType, setReportType] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [selectedMonth, setSelectedMonth] = useState(
    getToday().slice(0, 7)
  );

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchReport() {
      setLoading(true);
      setError("");
      setReport(null);

      try {
        let endpoint = "";
        let params = {};

        if (reportType === "daily") {
          endpoint = "/reports/daily";
          params = { date: selectedDate };
        } else if (reportType === "month-to-date") {
          endpoint = "/reports/month-to-date";
          params = { date: selectedDate };
        } else {
          endpoint = "/reports/monthly";
          params = { month: selectedMonth };
        }

        const response = await api.get(endpoint, { params });

        if (!cancelled) {
          setReport(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load the glucose report. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchReport();

    return () => {
      cancelled = true;
    };
  }, [reportType, selectedDate, selectedMonth]);

  const statistics = report?.statistics;
  const readings = report?.readings || [];

  const getReportTitle = () => {
    if (reportType === "daily") {
      return "Daily Report";
    }

    if (reportType === "month-to-date") {
      return "Month-to-Date Report";
    }

    return "Previous Month Report";
  };

  const getReportPeriod = () => {
    if (!report) return "";

    if (reportType === "daily") {
      return `Date: ${formatDate(report.date)}`;
    }

    return `${formatDate(report.startDate)} – ${formatDate(
      report.endDate
    )}`;
  };

  return (
    <section className="reports-section">
      <div className="reports-heading">
        <div>
          <h2>Glucose Reports</h2>
          <p>
            Understand your glucose readings through reports.
          </p>
        </div>
      </div>

      <div className="report-tabs">
        <button
          className={reportType === "daily" ? "active" : ""}
          onClick={() => setReportType("daily")}
        >
          Daily
        </button>

        <button
          className={
            reportType === "month-to-date" ? "active" : ""
          }
          onClick={() => setReportType("month-to-date")}
        >
          Month to Date
        </button>

        <button
          className={reportType === "monthly" ? "active" : ""}
          onClick={() => setReportType("monthly")}
        >
          Previous Month
        </button>
      </div>

      <div className="report-filter">
        {reportType === "monthly" ? (
          <div>
            <label htmlFor="reportMonth">
              Select reference month
            </label>

            <input
              id="reportMonth"
              type="month"
              value={selectedMonth}
              max={getToday().slice(0, 7)}
              onChange={(event) =>
                setSelectedMonth(event.target.value)
              }
            />

            <small>
              The report displays the complete month before your
              selection.
            </small>
          </div>
        ) : (
          <div>
            <label htmlFor="reportDate">
              Select date
            </label>

            <input
              id="reportDate"
              type="date"
              value={selectedDate}
              max={getToday()}
              onChange={(event) =>
                setSelectedDate(event.target.value)
              }
            />
          </div>
        )}
      </div>

      {loading && (
        <p className="report-status">
          Loading report...
        </p>
      )}

      {error && (
        <p className="report-error">
          {error}
        </p>
      )}

      {!loading && !error && report && (
        <>
          <div className="report-result-heading">
            <h3>{getReportTitle()}</h3>
            <p>{getReportPeriod()}</p>
          </div>

          <div className="statistics-grid">
            <div className="stat-card">
              <span>Highest Reading</span>
              <strong>
                {statistics?.highest ?? "—"}
              </strong>
              <small>mg/dL</small>
            </div>

            <div className="stat-card">
              <span>Lowest Reading</span>
              <strong>
                {statistics?.lowest ?? "—"}
              </strong>
              <small>mg/dL</small>
            </div>

            <div className="stat-card">
              <span>Average Reading</span>
              <strong>
                {statistics?.average ?? "—"}
              </strong>
              <small>mg/dL</small>
            </div>

            <div className="stat-card">
              <span>Total Readings</span>
              <strong>
                {statistics?.count ?? 0}
              </strong>
              <small>Readings</small>
            </div>
          </div>

          <GlucoseTrendChart
            readings={readings}
            allReadings={allReadings}
          />

          <div className="report-readings">
            <h3>Reading Details</h3>

            {readings.length === 0 ? (
              <p className="report-empty">
                {report.message ||
                  "No glucose readings found for this period."}
              </p>
            ) : (
              <div className="report-table-wrapper">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Time Slot</th>
                      <th>Glucose Value (mg/dL)</th>
                    </tr>
                  </thead>

                  <tbody>
                    {readings.map((reading) => (
                      <tr key={reading.id}>
                        <td>
                          {formatDate(reading.readingDate)}
                        </td>

                        <td>
                          {formatSlot(reading.timeSlot)}
                        </td>

                        <td>{reading.glucoseValue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default Reports;
