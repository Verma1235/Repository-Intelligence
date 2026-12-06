
import prisma from "../config/prisma.js";

export const checkDatabaseConnection = async () => {
  await prisma.$connect();

  const result = await prisma.$queryRaw`SELECT 1 AS connection`;

  return {
    connected: true,
    result,
  };
};
