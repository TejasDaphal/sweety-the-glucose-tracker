const path = require("path");
const { spawnSync } = require("child_process");
const dotenv = require("dotenv");

const result = dotenv.config({
  path: path.resolve(__dirname, "../.env.test"),
  override: true,
});

if (result.error) {
  throw new Error("Could not load .env.test");
}

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing");
}

const databaseUrl = new URL(process.env.DATABASE_URL);
const databaseName = decodeURIComponent(databaseUrl.pathname.replace(/^\//, ""));

if (databaseName !== "sweety_test_db") {
  throw new Error(
    `Migration blocked. Expected sweety_test_db, found ${databaseName}`
  );
}

console.log("Deploying migrations to sweety_test_db only...");

const command = process.platform === "win32" ? "npx.cmd" : "npx";

const migration = spawnSync(
  command,
  ["prisma", "migrate", "deploy"],
  {
    stdio: "inherit",
    env: process.env,
    shell: process.platform === "win32",
  }
);

if (migration.error) {
  throw migration.error;
}

if (migration.status !== 0) {
  process.exit(migration.status || 1);
}
