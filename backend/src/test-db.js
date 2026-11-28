
const prisma = require("./config/prisma");

async function testDatabaseConnection() {
  try {
    await prisma.$connect();

    console.log("Successfully connected to PostgreSQL!");

    const userCount = await prisma.user.count();
    const readingCount = await prisma.reading.count();

    console.log("Users in database:", userCount);
    console.log("Readings in database:", readingCount);
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

testDatabaseConnection();
