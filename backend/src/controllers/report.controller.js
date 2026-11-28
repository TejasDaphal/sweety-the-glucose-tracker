
const prisma = require("../config/prisma");

// Validate YYYY-MM-DD date
function isValidDate(dateString) {
  if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  const date = new Date(`${dateString}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === dateString
  );
}

// Format date as YYYY-MM-DD
function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

// Calculate report statistics
function calculateStatistics(readings) {
  if (readings.length === 0) {
    return {
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    };
  }

  const values = readings.map((reading) => reading.glucoseValue);

  const highest = Math.max(...values);
  const lowest = Math.min(...values);

  const average =
    Math.round(
      (values.reduce((sum, value) => sum + value, 0) / values.length) * 10
    ) / 10;

  return {
    highest,
    lowest,
    average,
    count: readings.length,
  };
}

// Fetch readings and build report
async function generateReport(userId, startDate, endDate) {
  const readings = await prisma.reading.findMany({
    where: {
      userId,
      readingDate: {
        gte: startDate,
        lte: endDate,
      },
    },
    orderBy: [
      { readingDate: "asc" },
      { createdAt: "asc" },
    ],
  });

  return {
    statistics: calculateStatistics(readings),
    readings,
  };
}

// DAILY REPORT
async function getDailyReport(req, res) {
  try {
    const { date } = req.query;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date in YYYY-MM-DD format.",
      });
    }

    const selectedDate = new Date(`${date}T00:00:00.000Z`);

    const report = await generateReport(
      req.user.id,
      selectedDate,
      selectedDate
    );

    return res.status(200).json({
      success: true,
      reportType: "daily",
      date,
      message:
        report.statistics.count === 0
          ? "No glucose readings found for this date."
          : "Daily report generated successfully.",
      ...report,
    });
  } catch (error) {
    console.error("Daily report error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate daily report.",
    });
  }
}

// MONTH-TO-DATE REPORT
async function getMonthToDateReport(req, res) {
  try {
    const { date } = req.query;

    if (!isValidDate(date)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date in YYYY-MM-DD format.",
      });
    }

    const selectedDate = new Date(`${date}T00:00:00.000Z`);

    const startDate = new Date(
      Date.UTC(
        selectedDate.getUTCFullYear(),
        selectedDate.getUTCMonth(),
        1
      )
    );

    const report = await generateReport(
      req.user.id,
      startDate,
      selectedDate
    );

    return res.status(200).json({
      success: true,
      reportType: "month-to-date",
      startDate: formatDate(startDate),
      endDate: date,
      message:
        report.statistics.count === 0
          ? "No glucose readings found for this period."
          : "Month-to-date report generated successfully.",
      ...report,
    });
  } catch (error) {
    console.error("Month-to-date report error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate month-to-date report.",
    });
  }
}

// PREVIOUS MONTH REPORT
async function getMonthlyReport(req, res) {
  try {
    const { month } = req.query;

    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid month in YYYY-MM format.",
      });
    }

    const [year, monthNumber] = month.split("-").map(Number);

    if (monthNumber < 1 || monthNumber > 12) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid month in YYYY-MM format.",
      });
    }

    const startDate = new Date(
      Date.UTC(year, monthNumber - 2, 1)
    );

    const endDate = new Date(
      Date.UTC(year, monthNumber - 1, 0)
    );

    const report = await generateReport(
      req.user.id,
      startDate,
      endDate
    );

    return res.status(200).json({
      success: true,
      reportType: "monthly",
      startDate: formatDate(startDate),
      endDate: formatDate(endDate),
      message:
        report.statistics.count === 0
          ? "No glucose readings found for this month."
          : "Monthly report generated successfully.",
      ...report,
    });
  } catch (error) {
    console.error("Monthly report error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to generate monthly report.",
    });
  }
}

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getMonthlyReport,
};
