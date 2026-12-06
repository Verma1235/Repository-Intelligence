
import prisma from "./src/config/prisma.js";

const testConnection = async () => {
  try {
    await prisma.$connect();

    const result = await prisma.$queryRaw`SELECT VERSION() AS version`;

    console.log("================================");
    console.log(" PRISMA + TIDB CONNECTION");
    console.log("================================");
    console.log("Connection successful!");
    console.log(result);
  } catch (error) {
    console.error("Prisma connection failed:");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

testConnection();
