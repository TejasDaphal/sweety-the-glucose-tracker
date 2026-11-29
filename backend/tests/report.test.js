const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../src/app");
const prisma = require("../src/config/prisma");

const TEST_DATE = "2026-10-15";

let userToken;
let secondUserToken;
let userId;
let secondUserId;

async function registerAndLogin(email, name) {
  const password = "TestPassword123!";

  const signupResponse = await request(app)
    .post("/api/auth/signup")
    .send({
      name,
      email,
      password,
    });

  expect(signupResponse.status).toBe(201);

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({
      email,
      password,
    });

  expect(loginResponse.status).toBe(200);

  const token =
    loginResponse.body.token || loginResponse.body.data?.token;

  expect(token).toBeTruthy();

  return token;
}

async function addTestReading(
  ownerId,
  date,
  timeSlot,
  glucoseValue
) {
  return prisma.reading.create({
    data: {
      userId: ownerId,
      readingDate: new Date(`${date}T00:00:00.000Z`),
      timeSlot,
      glucoseValue,
    },
  });
}

describe("Glucose Reports API", () => {
  beforeAll(async () => {
    const databaseUrl = new URL(process.env.DATABASE_URL);
    const databaseName = decodeURIComponent(
      databaseUrl.pathname.replace(/^\//, "")
    );

    if (databaseName !== "sweety_test_db") {
      throw new Error(
        `TESTS BLOCKED: Expected sweety_test_db, found ${databaseName}`
      );
    }

    await prisma.$connect();

    await prisma.reading.deleteMany();

    await prisma.user.deleteMany({
      where: {
        email: {
          in: [
            "report-user-one@example.com",
            "report-user-two@example.com",
          ],
        },
      },
    });

    userToken = await registerAndLogin(
      "report-user-one@example.com",
      "Report User One"
    );

    secondUserToken = await registerAndLogin(
      "report-user-two@example.com",
      "Report User Two"
    );

    userId = jwt.decode(userToken).userId;
    secondUserId = jwt.decode(secondUserToken).userId;
  });

  beforeEach(async () => {
    await prisma.reading.deleteMany({
      where: {
        userId: {
          in: [userId, secondUserId],
        },
      },
    });
  });

  afterAll(async () => {
    if (userId && secondUserId) {
      await prisma.reading.deleteMany({
        where: {
          userId: {
            in: [userId, secondUserId],
          },
        },
      });

      await prisma.user.deleteMany({
        where: {
          id: {
            in: [userId, secondUserId],
          },
        },
      });
    }

    await prisma.$disconnect();
  });

  // DAILY REPORT

  test("should generate a daily report with correct statistics", async () => {
    await addTestReading(userId, TEST_DATE, "MORNING", 100);
    await addTestReading(
      userId,
      TEST_DATE,
      "AFTER_BREAKFAST",
      150
    );

    const response = await request(app)
      .get(`/api/reports/daily?date=${TEST_DATE}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.reportType).toBe("daily");
    expect(response.body.date).toBe(TEST_DATE);

    expect(response.body.statistics).toEqual({
      highest: 150,
      lowest: 100,
      average: 125,
      count: 2,
    });

    expect(response.body.readings).toHaveLength(2);
  });

  test("should return a friendly message when daily report has no readings", async () => {
    const response = await request(app)
      .get(`/api/reports/daily?date=${TEST_DATE}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.statistics).toEqual({
      highest: null,
      lowest: null,
      average: null,
      count: 0,
    });

    expect(response.body.message).toBe(
      "No glucose readings found for this date."
    );

    expect(response.body.readings).toHaveLength(0);
  });

  test("should reject an invalid daily report date", async () => {
    const response = await request(app)
      .get("/api/reports/daily?date=2026-02-30")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Please provide a valid date in YYYY-MM-DD format."
    );
  });

  // MONTH-TO-DATE REPORT

  test("should generate a month-to-date report for the selected date", async () => {
    await addTestReading(userId, "2026-09-30", "MORNING", 80);
    await addTestReading(userId, "2026-10-01", "MORNING", 100);
    await addTestReading(
      userId,
      "2026-10-15",
      "AFTER_BREAKFAST",
      150
    );
    await addTestReading(userId, "2026-10-16", "MORNING", 200);
    await addTestReading(userId, "2026-11-01", "MORNING", 250);

    const response = await request(app)
      .get("/api/reports/month-to-date?date=2026-10-15")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.reportType).toBe("month-to-date");

    expect(response.body.startDate).toBe("2026-10-01");
    expect(response.body.endDate).toBe("2026-10-15");

    expect(response.body.statistics).toEqual({
      highest: 150,
      lowest: 100,
      average: 125,
      count: 2,
    });

    expect(response.body.readings).toHaveLength(2);
  });

  test("should reject an invalid month-to-date date", async () => {
    const response = await request(app)
      .get("/api/reports/month-to-date?date=invalid-date")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Please provide a valid date in YYYY-MM-DD format."
    );
  });

  // PREVIOUS MONTH REPORT

  test("should generate the complete previous month report", async () => {
    await addTestReading(userId, "2026-09-30", "MORNING", 80);
    await addTestReading(userId, "2026-10-01", "MORNING", 100);
    await addTestReading(
      userId,
      "2026-10-31",
      "AFTER_BREAKFAST",
      200
    );
    await addTestReading(userId, "2026-11-01", "MORNING", 300);

    const response = await request(app)
      .get("/api/reports/monthly?month=2026-11")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.reportType).toBe("monthly");

    expect(response.body.startDate).toBe("2026-10-01");
    expect(response.body.endDate).toBe("2026-10-31");

    expect(response.body.statistics).toEqual({
      highest: 200,
      lowest: 100,
      average: 150,
      count: 2,
    });

    expect(response.body.readings).toHaveLength(2);
  });

  test("should reject an invalid monthly report month", async () => {
    const response = await request(app)
      .get("/api/reports/monthly?month=2026-13")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Please provide a valid month in YYYY-MM format."
    );
  });

  // AUTHENTICATION AND USER DATA ISOLATION

  test("should reject report access without authentication", async () => {
    const response = await request(app)
      .get(`/api/reports/daily?date=${TEST_DATE}`);

    expect(response.status).toBe(401);
  });

  test("should return only the authenticated user's readings in reports", async () => {
    await addTestReading(userId, TEST_DATE, "MORNING", 120);

    await addTestReading(
      secondUserId,
      TEST_DATE,
      "MORNING",
      250
    );

    const response = await request(app)
      .get(`/api/reports/daily?date=${TEST_DATE}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);

    expect(response.body.statistics).toEqual({
      highest: 120,
      lowest: 120,
      average: 120,
      count: 1,
    });

    expect(response.body.readings).toHaveLength(1);
    expect(response.body.readings[0].userId).toBe(userId);
  });
});
