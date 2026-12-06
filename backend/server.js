
import "dotenv/config";

import app from "./src/app.js";

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Repository Intelligence API running on port ${PORT}`);
});

server.on("error", (error) => {
  console.error("Server startup error:", error);
  process.exit(1);
});
