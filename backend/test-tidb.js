
import "dotenv/config";
import mysql from "mysql2/promise";

let connection;

try {
  connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,

    ssl: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
    },

    connectTimeout: 15000,
  });

  const [rows] = await connection.query(
    "SELECT VERSION() AS version, DATABASE() AS database_name"
  );

  console.log("TiDB connected successfully!");
  console.log(rows);
} catch (error) {
  console.error("Connection failed.");
  console.error("Code:", error.code);
  console.error("Message:", error.message);
} finally {
  if (connection) {
    await connection.end();
  }
}
