const prisma = require("../config/prisma");
const { validateReading } = require("../validators/reading.validator");

const SLOT_LABELS = {
  MORNING: "Morning",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

// Generate grammatically correct duplicate-slot message
function getDuplicateMessage(timeSlot) {
  const label = SLOT_LABELS[timeSlot];
  const article = label && /^[aeiou]/i.test(label) ? "an" : "a";

  return `You already have ${article} ${label} reading for this date.`;
}

// Convert YYYY-MM-DD into a UTC date
function toDatabaseDate(dateString) {
  return new Date(`${dateString}T00:00:00.000Z`);
}

// Validate reading ID
function getReadingId(id) {
  const readingId = Number(id);

  if (!Number.isInteger(readingId) || readingId <= 0) {
    return null;
  }

  return readingId;
}

// CREATE READING
async function createReading(req, res) {
  try {
    const validationError = validateReading(req.body || {});

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { readingDate, timeSlot, glucoseValue } = req.body;
    const date = toDatabaseDate(readingDate);
    const value = Number(glucoseValue);
    const userId = req.user.id;

    // Check maximum four readings per day FIRST
    const dailyCount = await prisma.reading.count({
      where: {
        userId,
        readingDate: date,
      },
    });

    if (dailyCount >= 4) {
      return res.status(409).json({
        success: false,
        message: "You can add only 4 readings per day.",
      });
    }

    // Check duplicate time slot SECOND
    const existingReading = await prisma.reading.findFirst({
      where: {
        userId,
        readingDate: date,
        timeSlot,
      },
    });

    if (existingReading) {
      return res.status(409).json({
        success: false,
        message: getDuplicateMessage(timeSlot),
      });
    }

    // Create reading
    const reading = await prisma.reading.create({
      data: {
        userId,
        readingDate: date,
        timeSlot,
        glucoseValue: value,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Glucose reading added successfully.",
      reading,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A reading already exists for this time slot and date.",
      });
    }

    console.error("Create reading error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to add glucose reading.",
    });
  }
}

// GET ALL READINGS FOR LOGGED-IN USER
async function getReadings(req, res) {
  try {
    const readings = await prisma.reading.findMany({
      where: {
        userId: req.user.id,
      },
      orderBy: [
        { readingDate: "desc" },
        { createdAt: "desc" },
      ],
    });

    return res.status(200).json({
      success: true,
      count: readings.length,
      readings,
    });
  } catch (error) {
    console.error("Get readings error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch glucose readings.",
    });
  }
}

// UPDATE READING
async function updateReading(req, res) {
  try {
    const readingId = getReadingId(req.params.id);

    if (!readingId) {
      return res.status(400).json({
        success: false,
        message: "Invalid reading ID.",
      });
    }

    const validationError = validateReading(req.body || {});

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const { readingDate, timeSlot, glucoseValue } = req.body;
    const date = toDatabaseDate(readingDate);
    const value = Number(glucoseValue);
    const userId = req.user.id;

    // Ensure the reading belongs to the logged-in user
    const existingReading = await prisma.reading.findFirst({
      where: {
        id: readingId,
        userId,
      },
    });

    if (!existingReading) {
      return res.status(404).json({
        success: false,
        message: "Glucose reading not found.",
      });
    }

    // Check daily limit, excluding the current reading
    const dailyCount = await prisma.reading.count({
      where: {
        userId,
        readingDate: date,
        NOT: {
          id: readingId,
        },
      },
    });

    if (dailyCount >= 4) {
      return res.status(409).json({
        success: false,
        message: "You can add only 4 readings per day.",
      });
    }

    // Check whether another reading uses the same slot and date
    const duplicateReading = await prisma.reading.findFirst({
      where: {
        userId,
        readingDate: date,
        timeSlot,
        NOT: {
          id: readingId,
        },
      },
    });

    if (duplicateReading) {
      return res.status(409).json({
        success: false,
        message: getDuplicateMessage(timeSlot),
      });
    }

    // Update reading
    const updatedReading = await prisma.reading.update({
      where: {
        id: readingId,
      },
      data: {
        readingDate: date,
        timeSlot,
        glucoseValue: value,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Glucose reading updated successfully.",
      reading: updatedReading,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A reading already exists for this time slot and date.",
      });
    }

    console.error("Update reading error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update glucose reading.",
    });
  }
}

// DELETE READING
async function deleteReading(req, res) {
  try {
    const readingId = getReadingId(req.params.id);

    if (!readingId) {
      return res.status(400).json({
        success: false,
        message: "Invalid reading ID.",
      });
    }

    // Only the owner can delete their reading
    const existingReading = await prisma.reading.findFirst({
      where: {
        id: readingId,
        userId: req.user.id,
      },
    });

    if (!existingReading) {
      return res.status(404).json({
        success: false,
        message: "Glucose reading not found.",
      });
    }

    await prisma.reading.delete({
      where: {
        id: readingId,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Glucose reading deleted successfully.",
    });
  } catch (error) {
    console.error("Delete reading error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to delete glucose reading.",
    });
  }
}

module.exports = {
  createReading,
  getReadings,
  updateReading,
  deleteReading,
};
