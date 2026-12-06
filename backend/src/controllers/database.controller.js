
import { checkDatabaseConnection } from "../services/database.service.js";

export const getDatabaseStatus = async (req, res, next) => {
  try {
    const database = await checkDatabaseConnection();

    return res.status(200).json({
      success: true,
      message: "Database connected successfully",
      database: "TiDB",
      connected: database.connected,
    });
  } catch (error) {
    next(error);
  }
};
