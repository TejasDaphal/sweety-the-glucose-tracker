
import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./GlucoseTrendChart.css";

const slotLabels = {
  MORNING: "Morning (Fasting)",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

const slotOrder = {
  MORNING: 1,
  AFTER_BREAKFAST: 2,
  AFTER_LUNCH: 3,
  AFTER_DINNER: 4,
};

function formatDate(dateString) {
  const [year, month, day] = String(dateString)
    .slice(0, 10)
    .split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString();
}

function formatMonth(monthKey) {
  const [year, month] = monthKey.split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    1
  ).toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

function GlucoseTooltip({ active, payload, mode }) {
  if (!active || !payload?.length) {
    return null;
  }

  const point = payload[0].payload;

  return (
    <div className="glucose-chart-tooltip">
      <strong>
        {mode === "daily" ? point.date : point.month}
      </strong>

      {mode === "daily" ? (
        <p>{point.slot}</p>
      ) : (
        <p>{point.count} readings</p>
      )}

      <span>
        {mode === "monthly"
          ? `${point.average} mg/dL average`
          : `${point.glucoseValue} mg/dL`}
      </span>
    </div>
  );
}

function GlucoseTrendChart({
  readings = [],
  allReadings = [],
}) {
  const [chartMode, setChartMode] = useState("daily");

  const dailyData = useMemo(() => {
    return [...readings]
      .sort((a, b) => {
        const dateA = String(a.readingDate).slice(0, 10);
        const dateB = String(b.readingDate).slice(0, 10);

        const dateDifference = dateA.localeCompare(dateB);

        if (dateDifference !== 0) {
          return dateDifference;
        }

        return (
          (slotOrder[a.timeSlot] || 0) -
          (slotOrder[b.timeSlot] || 0)
        );
      })
      .map((reading) => {
        const date = String(reading.readingDate).slice(0, 10);

        return {
          id: reading.id,
          date: formatDate(date),
          slot: slotLabels[reading.timeSlot] || reading.timeSlot,
          label: `${formatDate(date)} - ${
            slotLabels[reading.timeSlot] || reading.timeSlot
          }`,
          glucoseValue: Number(reading.glucoseValue),
        };
      });
  }, [readings]);

  const monthlyData = useMemo(() => {
    const monthlyGroups = {};

    allReadings.forEach((reading) => {
      const date = String(reading.readingDate).slice(0, 10);
      const monthKey = date.slice(0, 7);
      const value = Number(reading.glucoseValue);

      if (!Number.isFinite(value)) {
        return;
      }

      if (!monthlyGroups[monthKey]) {
        monthlyGroups[monthKey] = {
          total: 0,
          count: 0,
        };
      }

      monthlyGroups[monthKey].total += value;
      monthlyGroups[monthKey].count += 1;
    });

    return Object.entries(monthlyGroups)
      .sort(([monthA], [monthB]) => monthA.localeCompare(monthB))
      .map(([monthKey, group]) => ({
        monthKey,
        month: formatMonth(monthKey),
        average: Number(
          (group.total / group.count).toFixed(1)
        ),
        count: group.count,
      }));
  }, [allReadings]);

  const activeData =
    chartMode === "daily" ? dailyData : monthlyData;

  const hasData = activeData.length > 0;

  return (
    <section className="glucose-chart-section">
      <div className="glucose-chart-heading">
        <div>
          <h3>Glucose Trend</h3>
          <p>
            Explore your glucose readings by day or by month.
          </p>
        </div>
      </div>

      <div className="glucose-chart-tabs">
        <button
          type="button"
          className={chartMode === "daily" ? "active" : ""}
          onClick={() => setChartMode("daily")}
        >
          Daily
        </button>

        <button
          type="button"
          className={chartMode === "monthly" ? "active" : ""}
          onClick={() => setChartMode("monthly")}
        >
          Month-wise
        </button>
      </div>

      {!hasData ? (
        <p className="glucose-chart-empty">
          {chartMode === "daily"
            ? "No readings available for this report period."
            : "No historical readings available for the monthly chart."}
        </p>
      ) : (
        <>
          <div
            className="glucose-chart-container"
            role="img"
            aria-label={
              chartMode === "daily"
                ? "Chart of individual glucose readings"
                : "Chart of monthly average glucose readings"
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={activeData}
                margin={{
                  top: 15,
                  right: 20,
                  left: 5,
                  bottom: 15,
                }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                />

                <XAxis
                  dataKey={
                    chartMode === "daily" ? "label" : "month"
                  }
                  interval="preserveStartEnd"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  angle={chartMode === "daily" ? -20 : 0}
                  textAnchor={
                    chartMode === "daily" ? "end" : "middle"
                  }
                  height={chartMode === "daily" ? 65 : 40}
                />

                <YAxis
                  domain={["auto", "auto"]}
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  label={{
                    value: "mg/dL",
                    angle: -90,
                    position: "insideLeft",
                    style: { fill: "#64748b" },
                  }}
                />

                <Tooltip
                  content={
                    <GlucoseTooltip mode={chartMode} />
                  }
                />

                <Line
                  type="monotone"
                  dataKey={
                    chartMode === "daily"
                      ? "glucoseValue"
                      : "average"
                  }
                  name={
                    chartMode === "daily"
                      ? "Glucose"
                      : "Monthly Average"
                  }
                  stroke="#15803d"
                  strokeWidth={3}
                  dot={{
                    r: 5,
                    fill: "#15803d",
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 7 }}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {chartMode === "monthly" && (
            <p className="glucose-chart-note">
              Each point represents the average of all recorded
              glucose readings in that calendar month.
            </p>
          )}

          {chartMode === "daily" && (
            <p className="glucose-chart-note">
              Each point represents an individual recorded reading.
            </p>
          )}
        </>
      )}
    </section>
  );
}

export default GlucoseTrendChart;
