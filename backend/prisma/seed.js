
const bcrypt = require("bcrypt");
const prisma = require("../src/config/prisma");

function getDateString(daysAgo = 0) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

async function main() {
  const demoEmail = "demo@example.com";
  const demoPassword = "Password123!";

  const hashedPassword = await bcrypt.hash(demoPassword, 12);

  const demoUser = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {
      name: "Demo User",
      password: hashedPassword,
    },
    create: {
      name: "Demo User",
      email: demoEmail,
      password: hashedPassword,
    },
  });

  const today = getDateString(0);
  const yesterday = getDateString(1);

  const sampleReadings = [
    {
      date: today,
      slot: "MORNING",
      value: 105,
    },
    {
      date: today,
      slot: "AFTER_BREAKFAST",
      value: 142,
    },
    {
      date: today,
      slot: "AFTER_LUNCH",
      value: 128,
    },
    {
      date: today,
      slot: "AFTER_DINNER",
      value: 118,
    },
    {
      date: yesterday,
      slot: "MORNING",
      value: 110,
    },
    {
      date: yesterday,
      slot: "AFTER_LUNCH",
      value: 125,
    },
  ];

  for (const reading of sampleReadings) {
    const readingDate = new Date(`${reading.date}T00:00:00.000Z`);

    await prisma.reading.upsert({
      where: {
        userId_readingDate_timeSlot: {
          userId: demoUser.id,
          readingDate,
          timeSlot: reading.slot,
        },
      },
      update: {
        glucoseValue: reading.value,
      },
      create: {
        userId: demoUser.id,
        readingDate,
        timeSlot: reading.slot,
        glucoseValue: reading.value,
      },
    });
  }

  console.log("Demo user and glucose readings seeded successfully.");
  console.log(`Email: ${demoEmail}`);
  console.log(`Password: ${demoPassword}`);
  console.log(`Readings created or updated: ${sampleReadings.length}`);
}

main()
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
