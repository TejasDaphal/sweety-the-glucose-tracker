const path = require("path");
const dotenv = require("dotenv");

const result = dotenv.config({
  path: path.resolve(__dirname, "../.env.test"),
  override: true,
});

if (result.error) {
  throw new Error("Could not load backend/.env.test");
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing from .env.test");
}

const databaseUrl = new URL(process.env.DATABASE_URL);
const databaseName = decodeURIComponent(databaseUrl.pathname.replace(/^\//, ""));

if (databaseName !== "sweety_test_db") {
  throw new Error(
    `TESTS BLOCKED: Expected sweety_test_db, found ${databaseName}`
  );
}

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is missing from .env.test");
}

console.log("Test database safety check passed: sweety_test_db");
