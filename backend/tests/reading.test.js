const request = require("supertest");
const app = require("../src/app");
const prisma = require("../src/config/prisma");

const testDate = "2026-10-15";

const userOne = {
  name: "Reading Test User One",
  email: "reading-user-one@example.com",
  password: "TestPassword123!",
};

const userTwo = {
  name: "Reading Test User Two",
  email: "reading-user-two@example.com",
  password: "TestPassword123!",
};

const slots = [
  "MORNING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
];

async function createAuthenticatedUser(user) {
  const signupResponse = await request(app)
    .post("/api/auth/signup")
    .send(user);

  expect(signupResponse.status).toBe(201);

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({
      email: user.email,
      password: user.password,
    });

  expect(loginResponse.status).toBe(200);

  const token =
    loginResponse.body.token ||
    loginResponse.body.data?.token;

  expect(token).toBeTruthy();

  return token;
}

async function addReading(token, data = {}) {
  return request(app)
    .post("/api/readings")
    .set("Authorization", `Bearer ${token}`)
    .send({
      readingDate: testDate,
      timeSlot: "MORNING",
      glucoseValue: 120,
      ...data,
    });
}

describe("Glucose Reading API", () => {
  let tokenOne;
  let tokenTwo;

  beforeAll(async () => {
    const databaseUrl = new URL(process.env.DATABASE_URL);
    const databaseName = decodeURIComponent(
      databaseUrl.pathname.replace(/^\//, "")
    );

    if (databaseName !== "sweety_test_db") {
      throw new Error("Unsafe database detected. Tests stopped.");
    }

    await prisma.$connect();
  });

  beforeEach(async () => {
    // Cleanup is permitted only in the verified test database.
    await prisma.reading.deleteMany();
    await prisma.user.deleteMany();

    tokenOne = await createAuthenticatedUser(userOne);
    tokenTwo = await createAuthenticatedUser(userTwo);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("should create a glucose reading successfully", async () => {
    const response = await addReading(tokenOne);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.reading.glucoseValue).toBe(120);
    expect(response.body.reading.timeSlot).toBe("MORNING");
  });

  test("should reject a reading without glucose value", async () => {
    const response = await addReading(tokenOne, {
      glucoseValue: undefined,
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Please enter a glucose value."
    );
  });

  test("should reject glucose values below 40", async () => {
    const response = await addReading(tokenOne, {
      glucoseValue: 39,
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Value must be between 40 and 600 mg/dl."
    );
  });

  test("should reject glucose values above 600", async () => {
    const response = await addReading(tokenOne, {
      glucoseValue: 601,
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Value must be between 40 and 600 mg/dl."
    );
  });

  test("should reject future reading dates", async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");
    const futureDate = `${year}-${month}-${day}`;

    const response = await addReading(tokenOne, {
      readingDate: futureDate,
    });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      "Date cannot be in the future."
    );
  });

  test("should reject duplicate time slots on the same date", async () => {
    await addReading(tokenOne, {
      timeSlot: "AFTER_LUNCH",
    });

    const response = await addReading(tokenOne, {
      timeSlot: "AFTER_LUNCH",
      glucoseValue: 145,
    });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe(
      "You already have an After lunch reading for this date."
    );
  });

  test("should reject more than four readings per day", async () => {
    for (const slot of slots) {
      const response = await addReading(tokenOne, {
        timeSlot: slot,
      });

      expect(response.status).toBe(201);
    }

    // The controller checks the daily limit before duplicate slots.
    const response = await addReading(tokenOne, {
      timeSlot: "MORNING",
    });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe(
      "You can add only 4 readings per day."
    );
  });

  test("should return only readings belonging to the logged-in user", async () => {
    await addReading(tokenOne, {
      glucoseValue: 125,
    });

    await addReading(tokenTwo, {
      glucoseValue: 180,
    });

    const response = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${tokenOne}`);

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(1);
    expect(response.body.readings).toHaveLength(1);
    expect(response.body.readings[0].glucoseValue).toBe(125);
  });

  test("should return an empty list when the user has no readings", async () => {
    const response = await request(app)
      .get("/api/readings")
      .set("Authorization", `Bearer ${tokenOne}`);

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(0);
    expect(response.body.readings).toEqual([]);
  });

  test("should update an existing glucose reading", async () => {
    const createResponse = await addReading(tokenOne);

    const readingId = createResponse.body.reading.id;

    const response = await request(app)
      .put(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${tokenOne}`)
      .send({
        readingDate: testDate,
        timeSlot: "AFTER_BREAKFAST",
        glucoseValue: 150,
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.reading.glucoseValue).toBe(150);
    expect(response.body.reading.timeSlot).toBe(
      "AFTER_BREAKFAST"
    );
  });

  test("should reject updating to an already occupied time slot", async () => {
    const first = await addReading(tokenOne, {
      timeSlot: "MORNING",
    });

    await addReading(tokenOne, {
      timeSlot: "AFTER_LUNCH",
    });

    const response = await request(app)
      .put(`/api/readings/${first.body.reading.id}`)
      .set("Authorization", `Bearer ${tokenOne}`)
      .send({
        readingDate: testDate,
        timeSlot: "AFTER_LUNCH",
        glucoseValue: 155,
      });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe(
      "You already have an After lunch reading for this date."
    );
  });

  test("should delete an existing glucose reading", async () => {
    const createResponse = await addReading(tokenOne);
    const readingId = createResponse.body.reading.id;

    const response = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${tokenOne}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const deletedReading = await prisma.reading.findUnique({
      where: { id: readingId },
    });

    expect(deletedReading).toBeNull();
  });

  test("should prevent a user from updating another user's reading", async () => {
    const createResponse = await addReading(tokenOne);
    const readingId = createResponse.body.reading.id;

    const response = await request(app)
      .put(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${tokenTwo}`)
      .send({
        readingDate: testDate,
        timeSlot: "AFTER_BREAKFAST",
        glucoseValue: 160,
      });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe(
      "Glucose reading not found."
    );
  });

  test("should prevent a user from deleting another user's reading", async () => {
    const createResponse = await addReading(tokenOne);
    const readingId = createResponse.body.reading.id;

    const response = await request(app)
      .delete(`/api/readings/${readingId}`)
      .set("Authorization", `Bearer ${tokenTwo}`);

    expect(response.status).toBe(404);

    const reading = await prisma.reading.findUnique({
      where: { id: readingId },
    });

    expect(reading).not.toBeNull();
  });

  test("should reject invalid reading IDs", async () => {
    const response = await request(app)
      .put("/api/readings/invalid")
      .set("Authorization", `Bearer ${tokenOne}`)
      .send({
        readingDate: testDate,
        timeSlot: "MORNING",
        glucoseValue: 120,
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Invalid reading ID.");
  });
});
