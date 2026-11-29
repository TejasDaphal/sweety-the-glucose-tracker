const request = require("supertest");
const app = require("../src/app");
const prisma = require("../src/config/prisma");

const testUser = {
  name: "Jest Test User",
  email: "jest-test@example.com",
  password: "TestPassword123!",
};

async function signupUser() {
  return request(app)
    .post("/api/auth/signup")
    .send(testUser);
}

async function loginUser() {
  return request(app)
    .post("/api/auth/login")
    .send({
      email: testUser.email,
      password: testUser.password,
    });
}

describe("Authentication API", () => {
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
    // These deletions are restricted to the verified test database.
    await prisma.reading.deleteMany();
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("should register a new user", async () => {
    const response = await signupUser();

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);

    const user = await prisma.user.findUnique({
      where: { email: testUser.email },
    });

    expect(user).not.toBeNull();
    expect(user.password).not.toBe(testUser.password);
  });

  test("should reject duplicate email registration", async () => {
    await signupUser();

    const response = await signupUser();

    expect(response.status).toBe(409);
  });

  test("should login with valid credentials", async () => {
    await signupUser();

    const response = await loginUser();

    expect(response.status).toBe(200);

    const token =
      response.body.token ||
      response.body.data?.token;

    expect(token).toBeTruthy();
  });

  test("should reject incorrect password", async () => {
    await signupUser();

    const response = await request(app)
      .post("/api/auth/login")
      .send({
        email: testUser.email,
        password: "WrongPassword123!",
      });

    expect(response.status).toBe(401);
  });

  test("should reject profile access without authentication", async () => {
    const response = await request(app)
      .get("/api/auth/me");

    expect(response.status).toBe(401);
  });

  test("should return the authenticated user's profile", async () => {
    await signupUser();

    const loginResponse = await loginUser();

    const token =
      loginResponse.body.token ||
      loginResponse.body.data?.token;

    expect(token).toBeTruthy();

    const response = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(JSON.stringify(response.body)).toContain(testUser.email);
  });
});
